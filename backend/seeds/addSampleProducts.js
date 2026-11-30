import { createHash, randomUUID } from "node:crypto";
import mongoose from "mongoose";
import { fileTypeFromBuffer } from "file-type";
import { loadConfig } from "../config/env.js";
import { connectDB } from "../config/db.js";
import {
  assertLocalPortAvailable,
  localMongoUri,
  startLocalDatabase,
} from "../scripts/developmentSetup.js";
import User from "../models/User.js";
import FarmerProfile from "../models/FarmerProfile.js";
import Product from "../models/Product.js";
import UploadAsset from "../models/UploadAsset.js";
import { localImageUrl } from "../services/localImageService.js";
import { inventoryStatus } from "../services/inventoryService.js";
import { recordMarketPrices } from "../services/priceHistoryService.js";
import { categories } from "../utils/constants.js";
import { productCreate } from "../validation/schemas.js";
import { sampleProducts } from "./sampleProductsData.js";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const imageCache = new Map();

function formatUtcDate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(base, days) {
  return new Date(base.getTime() + days * 86400000);
}

function hashBuffer(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

async function fetchVerifiedImage(url, headers = {}) {
  if (!url) return null;
  if (imageCache.has(url)) return imageCache.get(url);
  try {
    const response = await fetch(url, {
      headers,
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) {
      imageCache.set(url, null);
      return null;
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    if (!buffer.length || buffer.length > MAX_IMAGE_BYTES) {
      imageCache.set(url, null);
      return null;
    }
    const type = await fileTypeFromBuffer(buffer);
    if (!type || !ALLOWED_MIME_TYPES.has(type.mime)) {
      imageCache.set(url, null);
      return null;
    }
    const asset = { buffer, mime: type.mime, hash: hashBuffer(buffer), url };
    imageCache.set(url, asset);
    return asset;
  } catch {
    imageCache.set(url, null);
    return null;
  }
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchWikimediaImage(query, usedHashes) {
  if (!query) return null;
  const headers = { "User-Agent": "Farm2HomeLK/1.0 (local dev seed)" };
  const searchUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    `${query} filetype:bitmap`,
  )}&gsrlimit=12&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=800&format=json`;
  try {
    await delay(500);
    let response;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      response = await fetch(searchUrl, {
        headers,
        signal: AbortSignal.timeout(12000),
      });
      if (response.status !== 429) break;
      await delay(2500 * (attempt + 1));
    }
    if (!response?.ok) return null;
    const payload = await response.json();
    const pages = Object.values(payload?.query?.pages || {}).sort(
      (a, b) => (a.index || 0) - (b.index || 0),
    );
    for (const page of pages) {
      const info = page?.imageinfo?.[0];
      if (!info) continue;
      if (!ALLOWED_MIME_TYPES.has(info.mime) && info.mime !== "image/jpeg") {
        continue;
      }
      if ((info.width || 0) < 300) continue;
      const candidateUrl = info.thumburl || info.url;
      await delay(200);
      const asset = await fetchVerifiedImage(candidateUrl, headers);
      if (asset && !usedHashes.has(asset.hash)) {
        return asset;
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function resolveImage(item, usedHashes) {
  if (item.wikimediaQuery) {
    const wikiAsset = await fetchWikimediaImage(
      item.wikimediaQuery,
      usedHashes,
    );
    if (wikiAsset) return wikiAsset;
  }
  const primary = await fetchVerifiedImage(item.imageUrl);
  if (primary && !usedHashes.has(primary.hash)) return primary;
  const fallback = await fetchVerifiedImage(item.fallbackImageUrl);
  if (fallback && !usedHashes.has(fallback.hash)) return fallback;
  return primary || fallback;
}

async function findActiveFarmers() {
  const users = await User.find({ role: "farmer", status: "active" })
    .sort({ createdAt: 1, _id: 1 })
    .lean();
  if (!users.length) {
    throw new Error(
      "No active farmer accounts found. Register at least one farmer before adding sample products.",
    );
  }
  const profiles = await FarmerProfile.find({
    user: { $in: users.map((u) => u._id) },
    farmName: { $ne: "" },
  }).lean();
  const profileByUser = new Map(profiles.map((p) => [String(p.user), p]));
  const matched = users
    .filter((u) => profileByUser.has(String(u._id)))
    .map((u) => ({ user: u, profile: profileByUser.get(String(u._id)) }));
  if (matched.length) return matched;

  const fallbackProfiles = await FarmerProfile.find({
    user: { $in: users.map((u) => u._id) },
  }).lean();
  const fallbackByUser = new Map(
    fallbackProfiles.map((p) => [String(p.user), p]),
  );
  return users
    .filter((u) => fallbackByUser.has(String(u._id)))
    .map((u) => ({ user: u, profile: fallbackByUser.get(String(u._id)) }));
}

function buildProductFields(item, profile, today, lowStockThreshold) {
  const isPreOrder = Boolean(item.isPreOrder);
  const harvestDate = addDays(today, isPreOrder ? 6 : -2);
  const availableDate = addDays(today, isPreOrder ? 7 : -1);
  const freshnessDate = addDays(
    availableDate,
    item.freshnessDays || (isPreOrder ? 21 : 14),
  );
  const district = profile.district || "Batticaloa";
  const expectedDistrict =
    item.farmerSlot % 2 === 0 ? "Batticaloa" : "Nuwara Eliya";
  const city =
    district === expectedDistrict && item.city
      ? item.city
      : profile.city || district;

  const candidate = {
    name: item.name,
    category: item.category,
    description: item.description,
    farmingMethod: item.farmingMethod,
    quality: item.quality,
    harvestDate: formatUtcDate(harvestDate),
    availableDate: formatUtcDate(availableDate),
    freshnessDate: formatUtcDate(freshnessDate),
    quantity: item.quantity,
    unit: item.unit,
    price: item.price,
    bulkPrice: item.bulkPrice,
    minimumBulkQuantity: item.minimumBulkQuantity,
    district,
    city,
    deliveryAvailable: profile.deliveryAvailable ?? true,
    pickupAvailable: profile.pickupAvailable ?? true,
    deliveryNotes: item.deliveryNotes || "",
    pickupInstructions: item.pickupInstructions || "",
    availabilityStatus: item.availabilityStatus || "Available",
    isPreOrder,
    isActive: true,
    images: [],
  };

  const validated = productCreate.parse(candidate);
  validated.isPreOrder = validated.availabilityStatus === "Upcoming Harvest";
  validated.availabilityStatus = inventoryStatus(
    validated.quantity,
    validated.isPreOrder,
    lowStockThreshold,
  );
  return validated;
}

export async function addSampleProducts(
  config,
  { refreshImages = false } = {},
) {
  if (!["development", "test"].includes(config.NODE_ENV)) {
    throw new Error(
      "Sample product seeding is limited to development and test.",
    );
  }
  const farmers = await findActiveFarmers();
  if (!farmers.length) {
    throw new Error("No active farmer profiles found.");
  }

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  let inserted = 0;
  let skipped = 0;
  let refreshed = 0;
  const usedHashes = new Set();

  // Process direct imageUrl items before wikimediaQuery items so Unsplash hashes are reserved first.
  const orderedItems = [
    ...sampleProducts.filter((item) => !item.wikimediaQuery),
    ...sampleProducts.filter((item) => item.wikimediaQuery),
  ];

  for (const item of orderedItems) {
    const existing = await Product.findOne({
      name: item.name,
      category: item.category,
      isDeleted: false,
    });
    if (existing) {
      if (refreshImages) {
        const publicId =
          existing.images?.[0]?.publicId ||
          `local/farm2home/${existing.farmer}/${randomUUID()}`;
        const existingAsset = await UploadAsset.findOne({
          publicId,
          owner: existing.farmer,
        })
          .select("+localData localMime")
          .lean();
        const existingHash = existingAsset?.localData
          ? hashBuffer(Buffer.from(existingAsset.localData.buffer))
          : null;
        if (
          item.wikimediaQuery &&
          existingHash &&
          !usedHashes.has(existingHash)
        ) {
          usedHashes.add(existingHash);
          skipped += 1;
          continue;
        }
        const imageData = await resolveImage(item, usedHashes);
        if (imageData) {
          usedHashes.add(imageData.hash);
          const url = localImageUrl(config, publicId);
          await UploadAsset.updateOne(
            { publicId, owner: existing.farmer },
            {
              $set: {
                owner: existing.farmer,
                url,
                publicId,
                product: existing._id,
                kind: "product",
                cleanupPending: false,
                uploadPending: false,
                localData: imageData.buffer,
                localMime: imageData.mime,
              },
            },
            { upsert: true },
          );
          if (!existing.images?.length) {
            existing.images = [{ url, publicId }];
            existing.coverImage = { url, publicId };
            await existing.save();
          }
          refreshed += 1;
        }
      } else {
        skipped += 1;
      }
      continue;
    }

    const { user, profile } = farmers[item.farmerSlot % farmers.length];
    const fields = buildProductFields(
      item,
      profile,
      today,
      config.LOW_STOCK_THRESHOLD,
    );
    const imageData = await resolveImage(item, usedHashes);
    if (imageData) usedHashes.add(imageData.hash);
    const productId = new mongoose.Types.ObjectId();
    const publicId = `local/farm2home/${user._id}/${randomUUID()}`;
    const url = imageData
      ? localImageUrl(config, publicId)
      : item.imageUrl || item.fallbackImageUrl;
    const imageRef = { url, publicId };

    await mongoose.connection.transaction(async (session) => {
      await UploadAsset.create(
        [
          {
            owner: user._id,
            url,
            publicId,
            product: productId,
            kind: "product",
            cleanupPending: false,
            uploadPending: false,
            ...(imageData && {
              localData: imageData.buffer,
              localMime: imageData.mime,
            }),
          },
        ],
        { session, ordered: true },
      );

      await Product.create(
        [
          {
            ...fields,
            _id: productId,
            farmer: user._id,
            images: [imageRef],
            coverImage: imageRef,
          },
        ],
        { session, ordered: true },
      );
    });

    inserted += 1;
  }

  await recordMarketPrices();

  const countsByCategory = {};
  for (const category of categories) {
    countsByCategory[category] = await Product.countDocuments({
      category,
      isActive: true,
      isDeleted: false,
    });
  }
  const totalActiveProducts = await Product.countDocuments({
    isActive: true,
    isDeleted: false,
  });

  return {
    inserted,
    skipped,
    refreshed,
    uniqueImageHashes: usedHashes.size,
    totalActiveProducts,
    countsByCategory,
  };
}

let database;
try {
  const config = loadConfig();
  if (config.DEV_LOCAL_DB && config.MONGO_URI === localMongoUri) {
    try {
      await assertLocalPortAvailable(27018);
      database = await startLocalDatabase();
    } catch (error) {
      if (error.code !== "EADDRINUSE") throw error;
    }
  }
  await connectDB(config.MONGO_URI);
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.init()),
  );
  const refreshImages = process.argv.includes("--refresh-images");
  const summary = await addSampleProducts(config, { refreshImages });
  console.log("Sample products summary:", JSON.stringify(summary, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect().catch(() => {});
  await database?.stop({ doCleanup: false }).catch(() => {});
}
