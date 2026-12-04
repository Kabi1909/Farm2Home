import HomeHero from '../../components/hero/HomeHero';

import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Search,
  MapPin,
  Leaf,
  ShieldCheck,
  Truck,
  Sprout,
  Heart,
  Star,
  Handshake,
  Calendar,
} from 'lucide-react';
import { useMarket } from '../../context/AppContext';
import { images, categories } from '../../data/catalog';
import { categoryArt } from '../../data/visuals';
import { money } from '../../utils/helpers';
import { Img, SectionHeading } from '../../components/common/UI';
import { ProductGrid, CategoryCard } from '../../components/product/ProductCard';
import FarmerCard from '../../components/farmer/FarmerCard';
import { ReviewCard } from '../../components/order/Reviews';

function pickDiverse(list, count) {
  const result = [];
  const seenCategories = new Set();
  const pickedIds = new Set();
  for (const item of list) {
    if (result.length >= count) break;
    if (!seenCategories.has(item.category)) {
      seenCategories.add(item.category);
      pickedIds.add(item.id);
      result.push(item);
    }
  }
  if (result.length < count) {
    for (const item of list) {
      if (result.length >= count) break;
      if (!pickedIds.has(item.id)) {
        pickedIds.add(item.id);
        result.push(item);
      }
    }
  }
  return result;
}

export default function Home() {
  const { products, farmers, reviews, prices } = useMarket();
  const visible = products.filter((p) => p.enabled && !p.draft);
  const fresh = pickDiverse(visible, 8);
  const freshIds = new Set(fresh.map((p) => p.id));
  const remaining = visible.filter((p) => !freshIds.has(p.id));
  const ranked = [...remaining].sort(
    (a, b) => (b.popularity || 0) - (a.popularity || 0) || (b.rating || 0) - (a.rating || 0),
  );
  const featured = pickDiverse(ranked.length >= 4 ? ranked : visible, 4);
  const upcoming = visible
    .filter((p) => p.availability === 'Upcoming Harvest')
    .sort((a, b) => (a.availableDate || '9999').localeCompare(b.availableDate || '9999'));
  const nextHarvest = upcoming[0] || featured[0] || visible[0] || null;
  return (
    <main className="reference-home">
      <HomeHero />
      <section className="reference-benefits">
        <div className="container">
          {[
            [Sprout, 'Direct from Farmers', 'No unnecessary intermediaries'],
            [ShieldCheck, 'Fresh & Quality Products', 'Naturally grown, carefully selected'],
            [Truck, 'Islandwide Delivery', 'From farm to your doorstep'],
            [Heart, 'Support Local Communities', 'Stronger farmers, healthier Sri Lanka'],
          ].map(([Icon, title, text]) => (
            <div key={title}>
              <span>
                <Icon size={31} />
              </span>
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="container reference-section">
        <SectionHeading
          title="Shop by Category"
          description="Explore a wide range of fresh and local products"
          to="/categories"
          label="View All Categories"
        />
        <div className="home-category-grid">
          {categories.map((name) => (
            <CategoryCard
              key={name}
              name={name}
              count={visible.filter((p) => p.category === name).length}
            />
          ))}
        </div>
      </section>
      <section className="container reference-section">
        <SectionHeading
          title="Fresh Today"
          description="Handpicked fresh products from our farmers"
          to="/products"
          label="View All Products"
        />
        <ProductGrid products={fresh} />
      </section>
      <section className="container reference-section">
        <SectionHeading
          title="Featured Products"
          description="Local favourites, thoughtfully grown and freshly picked."
          to="/products?sort=popular"
          label="Explore More"
        />
        <ProductGrid products={featured} />
      </section>
      <section className="container reference-section">
        <SectionHeading
          title="Meet Our Farmers"
          description="The people at the heart of Farm2Home LK"
          to="/farmers"
          label="View All Farmers"
        />
        <div className="farmer-grid">
          {!farmers.length && <p>No farmers have published a profile yet.</p>}
          {farmers.slice(0, 4).map((f) => (
            <FarmerCard key={f.id} farmer={f} />
          ))}
        </div>
      </section>
      <section className="container reference-cta cta-harvest">
        <div className="cta-copy">
          <span className="cta-eyebrow">
            <Calendar size={13} aria-hidden="true" />
            Seasonal Pre-Orders
            {upcoming.length > 0 && (
              <b>
                · {upcoming.length} upcoming {upcoming.length === 1 ? 'harvest' : 'harvests'}
              </b>
            )}
          </span>
          <h2>Fresh Harvest. Straight to Your Home.</h2>
          <p>
            Get the first pick of the season. Pre-order directly from Sri Lankan farms before
            harvest day.
          </p>
          <Link className="btn" to="/products?availability=Upcoming+Harvest">
            Explore Upcoming Harvests <ArrowRight size={16} />
          </Link>
        </div>
        {nextHarvest ? (
          <Link className="cta-preview-card" to={'/products/' + nextHarvest.id}>
            <Img
              src={nextHarvest.images?.[0] || categoryArt[nextHarvest.category]?.image}
              alt={nextHarvest.name}
              className="cta-preview-thumb"
            />
            <div className="cta-preview-copy">
              <span className="cta-preview-tag">
                {nextHarvest.availability === 'Upcoming Harvest'
                  ? 'Next seasonal harvest'
                  : 'Fresh pick spotlight'}
              </span>
              <strong>{nextHarvest.name}</strong>
              <small>
                {nextHarvest.availability === 'Upcoming Harvest' && nextHarvest.availableDate
                  ? `Ready ${nextHarvest.availableDate}`
                  : nextHarvest.district || nextHarvest.category}{' '}
                · {money(nextHarvest.price)}/{nextHarvest.unit}
              </small>
            </div>
            <span className="cta-preview-arrow" aria-hidden="true">
              <ArrowRight size={15} />
            </span>
          </Link>
        ) : (
          <div className="cta-preview-card static">
            <span className="cta-preview-icon" aria-hidden="true">
              <Sprout size={22} />
            </span>
            <div className="cta-preview-copy">
              <span className="cta-preview-tag">Harvest calendar</span>
              <strong>Fresh seasonal picks</strong>
              <small>Reserve upcoming harvests straight from growers</small>
            </div>
          </div>
        )}
      </section>
      <section className="container reference-section" id="how-it-works">
        <SectionHeading
          title="From Our Farms to Your Home"
          description="A simpler way to choose fresh and support local."
        />
        <div className="how-grid">
          {[
            [Search, 'Discover fresh produce', 'Explore products from Sri Lankan farms.'],
            [Handshake, 'Buy directly from farmers', 'Choose what you love at a fair price.'],
            [Truck, 'Enjoy farm-fresh goodness', 'Home delivery or convenient farm pickup.'],
          ].map(([Icon, title, text], i) => (
            <div key={title}>
              <span className="how-step-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="step-icon" aria-hidden="true">
                <Icon size={26} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="container reference-section">
        <SectionHeading
          title="Recent Marketplace Prices"
          description="Current asking prices from published marketplace listings."
        />
        <div className="reference-prices">
          {prices.slice(0, 4).map((price, index) => {
            const match = visible.find(
              (p) => p.name.toLowerCase() === String(price.productName || '').toLowerCase(),
            );
            const thumb = match?.images?.[0] || categoryArt[price.category]?.image;
            const CategoryIcon = categoryArt[price.category]?.icon || Leaf;
            return (
              <Link to={'/products?search=' + encodeURIComponent(price.productName)} key={index}>
                {thumb ? (
                  <Img src={thumb} alt={price.productName} />
                ) : (
                  <span className="price-thumb-icon" aria-hidden="true">
                    <CategoryIcon size={18} />
                  </span>
                )}
                <span className="price-card-copy">
                  <strong>{price.productName}</strong>
                  <b>
                    {money(price.averagePrice)} / {price.unit}
                  </b>
                  <small>
                    {price.district} · {price.sampleCount}{' '}
                    {price.sampleCount === 1 ? 'listing' : 'listings'}
                  </small>
                </span>
                <span className="price-card-action" aria-hidden="true">
                  <ArrowRight size={15} />
                </span>
              </Link>
            );
          })}
          {!prices.length && <p>Prices will appear when farmers publish their products.</p>}
        </div>
      </section>
      <section className="container reference-section">
        <SectionHeading title="Loved by Our Community" />
        <div className="testimonial-grid">
          {reviews.slice(0, 3).map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              productName={products.find((p) => p.id === review.productId)?.name}
              variant="testimonial"
            />
          ))}
          {!reviews.length && <p>Customer reviews will appear after completed orders.</p>}
        </div>
      </section>
      <section className="container reference-cta cta-farmers">
        <div className="cta-copy">
          <span className="cta-eyebrow dark">
            <Sprout size={13} aria-hidden="true" />
            For Sri Lankan Growers
          </span>
          <h2>Empowering Local Farmers, Together.</h2>
          <p>
            You grow the goodness. We connect your harvests directly with local households across
            the island.
          </p>
          <div className="cta-trust-pills">
            {farmers.length > 0 && (
              <span>
                <Sprout size={13} aria-hidden="true" />
                {farmers.length} active {farmers.length === 1 ? 'farmer' : 'farmers'}
              </span>
            )}
            <span>
              <MapPin size={13} aria-hidden="true" />
              All 25 Districts
            </span>
            <span>
              <ShieldCheck size={13} aria-hidden="true" />
              0% listing fees
            </span>
          </div>
        </div>
        <div className="cta-actions">
          <Link className="btn light" to="/register?role=farmer">
            Sell Your Harvest <ArrowRight size={16} />
          </Link>
          <Link className="cta-ghost-link" to="/about">
            Learn how it works
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
