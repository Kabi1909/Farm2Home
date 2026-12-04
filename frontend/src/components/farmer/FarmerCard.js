import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight, Check, Truck, Store, Sprout } from 'lucide-react';
import { RatingStars } from '../common/UI';
import { useMarket } from '../../context/AppContext';
export default function FarmerCard({ farmer: f }) {
  const { products } = useMarket();
  const [imgFailed, setImgFailed] = useState(false);
  const listings = products.filter((p) => p.farmerId === f.id && p.enabled && !p.draft);
  const crops = [...new Set(listings.map((p) => p.category))].slice(0, 3);
  const fallbackCrops = f.crops
    ? f.crops
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean)
        .slice(0, 3)
    : ['Seasonal produce'];
  const cropList = crops.length ? crops : fallbackCrops;
  const displayName = f.farm || f.name || 'Local farm';
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'F';
  const hasImage = Boolean(f.image) && !imgFailed;
  const hasRating = Number(f.rating) > 0;
  const showFulfillment = Boolean(f.delivery || f.pickup);
  const badgeLabel = f.method === 'Organic' ? 'Organic grower' : 'Local grower';
  return (
    <article className="farmer-card">
      <Link className="farmer-cover" to={'/farmers/' + f.id}>
        {hasImage ? (
          <img
            src={f.image}
            alt={f.name || displayName}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <span className="farmer-cover-placeholder" aria-hidden="true">
            <span className="farmer-cover-initials">{initials}</span>
            <span className="farmer-cover-emblem">
              <Sprout size={14} />
              {f.district || 'Sri Lanka'}
            </span>
          </span>
        )}
        <span className="badge green">
          <Check size={10} />
          {badgeLabel}
        </span>
      </Link>
      <div className="farmer-card-body">
        <h3>{displayName}</h3>
        <span className="location">
          <MapPin size={11} />
          {f.district ? `${f.district}, Sri Lanka` : 'Sri Lanka'}
        </span>
        <div className="farmer-crops">
          {cropList.map((crop) => (
            <span key={crop}>{crop}</span>
          ))}
        </div>
        {showFulfillment && (
          <div className="farmer-fulfillment">
            {f.delivery && (
              <span className="farmer-meta-chip">
                <Truck size={11} />
                Delivery
              </span>
            )}
            {f.pickup && (
              <span className="farmer-meta-chip">
                <Store size={11} />
                Pickup
              </span>
            )}
          </div>
        )}
        <div className="farmer-card-footer">
          <div className="between">
            {hasRating ? (
              <RatingStars rating={f.rating} />
            ) : (
              <span className="farmer-new-grower">New grower</span>
            )}
            <span>
              {listings.length} {listings.length === 1 ? 'product' : 'products'}
            </span>
          </div>
          <Link className="btn secondary full small" to={'/farmers/' + f.id}>
            View Profile <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </article>
  );
}
