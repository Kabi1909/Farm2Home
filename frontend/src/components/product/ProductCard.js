import { useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Eye, ArrowRight, Leaf, Truck, Store, Calendar } from 'lucide-react';
import { useMarket, useWishlist, useAuth } from '../../context/AppContext';
import useFlyToCart from '../../hooks/useFlyToCart';
import { Img, PriceDisplay, RatingStars } from '../common/UI';
import { categoryArt } from '../../data/visuals';
import { money } from '../../utils/helpers';
export default function ProductCard({ product: p, hideCategory = false }) {
  const { farmers } = useMarket();
  const addWithFlight = useFlyToCart();
  const imageSource = useRef(null);
  const { wishlist, toggleWish } = useWishlist();
  const { user } = useAuth();
  const navigate = useNavigate();
  const farmer = farmers.find((f) => f.id === p.farmerId);
  const isSoldOut = p.quantity === 0 || p.availability === 'Sold Out';
  const isUpcoming = !isSoldOut && p.availability === 'Upcoming Harvest';
  const isLowStock = !isSoldOut && p.availability === 'Low Stock';
  const tagClass = isSoldOut ? 'sold-out' : isLowStock ? 'low-stock' : isUpcoming ? 'upcoming' : '';
  const tagLabel = isSoldOut
    ? 'Sold out'
    : isUpcoming
      ? 'Upcoming harvest'
      : isLowStock
        ? 'Low stock'
        : p.method === 'Organic'
          ? 'Organic'
          : 'Fresh';
  const farmName = farmer?.farm || 'Local family farm';
  const farmInitial = (farmer?.farm || farmer?.name || 'F').trim().charAt(0).toUpperCase();
  const hasBulkDeal = p.bulkPrice > 0 && p.bulkPrice < p.price;
  const showFulfillment = (isUpcoming && p.availableDate) || p.delivery || p.pickup;
  return (
    <article className={'product-card' + (isSoldOut ? ' is-sold-out' : '')}>
      <div className="product-image" ref={imageSource}>
        <Link to={'/products/' + p.id} tabIndex={-1} aria-hidden="true">
          <Img src={p.images[0]} alt={p.name} />
        </Link>
        <span className={'product-tag' + (tagClass ? ' ' + tagClass : '')}>{tagLabel}</span>
        <button
          className={'wish-btn ' + (wishlist.includes(p.id) ? 'selected' : '')}
          aria-label={(wishlist.includes(p.id) ? 'Remove from' : 'Add to') + ' wishlist: ' + p.name}
          onClick={() => (user?.role === 'farmer' ? navigate('/unauthorized') : toggleWish(p.id))}
        >
          <Heart size={22} fill={wishlist.includes(p.id) ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="product-body">
        <div className="product-main">
          <Link className="product-title-link" to={'/products/' + p.id}>
            <h3>{p.name}</h3>
          </Link>
          <Link className="product-farmer" to={'/farmers/' + p.farmerId}>
            {farmer?.image ? (
              <Img src={farmer.image} alt="" />
            ) : (
              <span className="product-farmer-initial" aria-hidden="true">
                {farmInitial}
              </span>
            )}
            <span className="product-farmer-info">
              <span className="product-farmer-name">{farmName}</span>
              <small>
                <MapPin size={10} />
                {p.district}
              </small>
            </span>
          </Link>
          <div className="product-meta-row">
            <div className="product-meta-tags">
              {!hideCategory && (
                <span className="product-category">
                  <Leaf size={11} />
                  {p.category}
                </span>
              )}
              {p.quality && <span className="product-quality">{p.quality}</span>}
              {hideCategory && p.method && <span className="product-quality">{p.method}</span>}
            </div>
            <RatingStars rating={p.rating} count={p.reviewCount} />
          </div>
          {showFulfillment && (
            <div className="product-fulfillment">
              {isUpcoming && p.availableDate && (
                <span className="product-meta-chip upcoming">
                  <Calendar size={11} />
                  Available {p.availableDate}
                </span>
              )}
              {p.delivery && (
                <span className="product-meta-chip">
                  <Truck size={11} />
                  Delivery
                </span>
              )}
              {p.pickup && (
                <span className="product-meta-chip">
                  <Store size={11} />
                  Pickup
                </span>
              )}
            </div>
          )}
        </div>
        <div className="product-purchase">
          <PriceDisplay price={p.price} unit={p.unit} />
          {hasBulkDeal && (
            <span className="product-bulk-pill">
              {p.bulkThreshold > 0
                ? `Bulk: ${money(p.bulkPrice)}/${p.unit} (${p.bulkThreshold}+ ${p.unit})`
                : `Bulk: ${money(p.bulkPrice)}/${p.unit}`}
            </span>
          )}
          <span className={'product-stock' + (isSoldOut ? ' sold-out' : '')}>
            {isSoldOut ? 'Out of stock' : `${p.quantity} ${p.unit} available`}
          </span>
          <div className="product-bottom">
            <Link
              to={'/products/' + p.id}
              aria-label={'View details for ' + p.name}
              title={'View ' + p.name}
              className="product-view"
            >
              <Eye size={15} />
            </Link>
            <button
              className="btn"
              disabled={isSoldOut}
              aria-label={isSoldOut ? p.name + ' is sold out' : 'Add ' + p.name + ' to cart'}
              onClick={() => addWithFlight(p, 1, imageSource.current?.querySelector('img'))}
            >
              {isSoldOut ? 'Sold Out' : isUpcoming ? 'Pre-order' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
export function ProductGrid({ products, hideCategory = false }) {
  if (!products.length) return <p className="notice">No products to show yet.</p>;
  return (
    <div className="product-grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} hideCategory={hideCategory} />
      ))}
    </div>
  );
}
export function CategoryCard({ name, image, count = 0 }) {
  const art = categoryArt[name];
  const Icon = art?.icon || Leaf;
  return (
    <Link className="category-card" to={'/products?category=' + encodeURIComponent(name)}>
      <div className="category-photo">
        <Img src={art?.image || image} alt={name} />
      </div>
      <div className="category-caption">
        <span className="category-symbol" aria-hidden="true">
          <Icon size={18} strokeWidth={2} />
        </span>
        <div className="category-caption-text">
          <h3>{name}</h3>
          <span>
            {count} {count === 1 ? 'Product' : 'Products'}
          </span>
        </div>
        <span className="category-arrow" aria-hidden="true">
          <ArrowRight size={14} />
        </span>
      </div>
    </Link>
  );
}
