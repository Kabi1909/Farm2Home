import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingBag,
  Heart,
  Sprout,
  TrendingUp,
  ArrowUpRight,
  Calendar,
  AlertTriangle,
  MapPin,
  Star,
  Store,
  Plus,
  CheckCircle2,
  Truck,
  Clock,
  ArrowRight,
  MessageSquareHeart,
} from 'lucide-react';
import { useAuth, useMarket, useCart, useWishlist } from '../context/AppContext';
import { PageHeading, SectionHeading, EmptyState, StockBadge, Img } from '../components/common/UI';
import { ProductGrid } from '../components/product/ProductCard';
import {
  RevenueChart,
  PriceTrendChart,
  ProductSalesChart,
  CategoryChart,
} from '../components/dashboard/Charts';
import { ReviewCard } from '../components/order/Reviews';
import { money } from '../utils/helpers';
function daysUntilExpiry(expiryDate) {
  if (!expiryDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(expiryDate + 'T00:00:00');
  if (Number.isNaN(target.getTime())) return null;
  return Math.ceil((target - today) / 86400000);
}
export function StatCard({ label, value, Icon = Package, note, tone = 'green', to }) {
  const Tag = to ? Link : 'div';
  return (
    <Tag
      className={'stat-card tone-' + tone + (to ? ' stat-card-link' : '')}
      {...(to ? { to } : {})}
    >
      <div>
        <span>{label}</span>
        <span className="stat-icon" aria-hidden="true">
          <Icon size={21} />
        </span>
      </div>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
      {to && (
        <span className="stat-card-arrow" aria-hidden="true">
          <ArrowUpRight size={15} />
        </span>
      )}
    </Tag>
  );
}
export default function Dashboard() {
  const { user } = useAuth();
  const { products, orders, reviews, recent } = useMarket();
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  useEffect(() => {
    setHeroImgFailed(false);
  }, [user.image]);
  const farmer = user.role === 'farmer';
  const own = orders.filter((o) => (farmer ? o.farmerId === user.id : o.customerId === user.id)),
    listings = products.filter((p) => p.farmerId === user.id);
  const completed = own.filter((o) => o.status === 'Completed');
  const available = products.filter((p) => p.enabled && !p.draft);
  const pendingCount = own.filter((o) => o.status === 'Pending').length;
  const lowStockCount = listings.filter((p) => p.quantity > 0 && p.quantity < 5).length;
  const upcomingCount = listings.filter((p) => p.availability === 'Upcoming Harvest').length;
  const activeListings = listings.filter((p) => p.enabled && !p.draft);
  const readyNowCount = activeListings.filter(
    (p) => (p.availability === 'Available' || p.availability === 'Low Stock') && p.quantity > 0,
  ).length;
  const harvestWatchItems = listings
    .map((p) => {
      const expiryDays = p.enabled && !p.draft ? daysUntilExpiry(p.expiryDate) : null;
      const isSoldOut = p.quantity === 0 || p.availability === 'Sold Out';
      const isLowStock = p.quantity > 0 && p.quantity < 5;
      const isExpiring = expiryDays !== null && expiryDays <= 3;
      const isUpcoming = p.availability === 'Upcoming Harvest';
      const priority = isSoldOut ? 0 : isExpiring ? 1 : isLowStock ? 2 : isUpcoming ? 3 : 9;
      return { product: p, expiryDays, isSoldOut, isLowStock, isExpiring, isUpcoming, priority };
    })
    .filter((item) => item.priority < 9)
    .sort((a, b) => a.priority - b.priority);
  const farmerReviews = reviews.filter((r) => r.farmerId === user.id);
  const ratingValue =
    Number(user.rating) ||
    (farmerReviews.length
      ? farmerReviews.reduce((s, r) => s + r.rating, 0) / farmerReviews.length
      : 0);
  const monthlyTotals = completed.reduce((acc, o) => {
    const m = o.date?.slice(0, 7);
    if (m) acc[m] = (acc[m] || 0) + o.subtotal;
    return acc;
  }, {});
  const peakMonth = Object.entries(monthlyTotals).sort((a, b) => b[1] - a[1])[0] || null;
  const totalUnitsSold = completed.reduce(
    (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
    0,
  );
  const categoryCount = new Set(
    completed.flatMap((o) =>
      o.items.map(
        (i) => i.category || products.find((p) => p.id === i.productId)?.category || 'Other',
      ),
    ),
  ).size;
  const firstName = (user.name || 'Farmer').trim().split(/\s+/)[0];
  const initials = (user.name || 'F')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const stats = farmer
    ? [
        [
          'Active products',
          activeListings.length,
          Sprout,
          'green',
          '/farmer/products',
          `${readyNowCount} ready now`,
        ],
        [
          'Upcoming harvests',
          upcomingCount,
          Calendar,
          'amber',
          '/farmer/products',
          upcomingCount > 0 ? 'Open for pre-order' : 'None scheduled',
        ],
        [
          'Pending orders',
          pendingCount,
          Package,
          'amber',
          '/farmer/orders',
          pendingCount > 0 ? 'Needs confirmation' : 'All caught up',
        ],
        [
          'Completed orders',
          completed.length,
          ShoppingBag,
          'green',
          '/farmer/orders',
          completed.length > 0 ? `${own.length} total orders` : 'No completed yet',
        ],
        [
          'Revenue',
          money(completed.reduce((s, o) => s + o.subtotal, 0)),
          TrendingUp,
          'green',
          '/farmer/analytics',
          `From ${completed.length} completed ${completed.length === 1 ? 'order' : 'orders'}`,
        ],
        [
          'Low stock',
          lowStockCount,
          AlertTriangle,
          'terracotta',
          '/farmer/products',
          lowStockCount > 0 ? 'Under 5 units left' : 'Stock levels healthy',
        ],
      ]
    : [
        [
          'Active orders',
          own.filter((o) => !['Completed', 'Cancelled'].includes(o.status)).length,
          Package,
          'amber',
          '/customer/orders',
        ],
        ['Completed orders', completed.length, ShoppingBag, 'green', '/customer/orders'],
        ['Your favourites', wishlist.length, Heart, 'terracotta', '/customer/wishlist'],
        [
          'Basket items',
          cart.reduce((s, i) => s + i.quantity, 0),
          Sprout,
          'green',
          '/customer/cart',
        ],
      ];
  return (
    <>
      {farmer ? (
        <section className="farm-hero-banner" aria-label="Farm overview banner">
          <div className="farm-hero-botanical" aria-hidden="true">
            <Sprout size={148} strokeWidth={1.1} />
          </div>
          <div className="farm-hero-top">
            <div className="farm-hero-identity">
              <div className="farm-hero-avatar">
                {user.image && !heroImgFailed ? (
                  <img
                    src={user.image}
                    alt={user.farm || user.name}
                    onError={() => setHeroImgFailed(true)}
                  />
                ) : (
                  <span className="farm-hero-avatar-initial" aria-hidden="true">
                    {initials}
                  </span>
                )}
              </div>
              <div className="farm-hero-copy">
                <span className="eyebrow">A GOOD DAY TO GROW</span>
                <h1>Hello, {firstName}.</h1>
                <div className="farm-hero-meta">
                  {user.farm && (
                    <span className="farm-hero-farm">
                      <Store size={13} aria-hidden="true" />
                      {user.farm}
                    </span>
                  )}
                  {user.district && (
                    <span className="farm-hero-location">
                      <MapPin size={13} aria-hidden="true" />
                      {user.district}
                    </span>
                  )}
                  {ratingValue > 0 ? (
                    <span className="farm-hero-rating">
                      <Star size={13} fill="currentColor" aria-hidden="true" />
                      {ratingValue.toFixed(1)}
                      {farmerReviews.length > 0 ? ` (${farmerReviews.length})` : ''}
                    </span>
                  ) : (
                    <span className="farm-hero-rating new-grower">
                      <Sprout size={13} aria-hidden="true" />
                      New grower
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div className="farm-hero-bottom">
            <div className="farm-hero-pills">
              {pendingCount > 0 && (
                <Link className="farm-hero-pill amber" to="/farmer/orders">
                  <Package size={13} aria-hidden="true" />
                  {pendingCount} pending {pendingCount === 1 ? 'order' : 'orders'}
                </Link>
              )}
              {lowStockCount > 0 && (
                <Link className="farm-hero-pill terracotta" to="/farmer/products">
                  <AlertTriangle size={13} aria-hidden="true" />
                  {lowStockCount} low-stock {lowStockCount === 1 ? 'item' : 'items'}
                </Link>
              )}
              {upcomingCount > 0 && (
                <Link className="farm-hero-pill green" to="/farmer/products">
                  <Calendar size={13} aria-hidden="true" />
                  {upcomingCount} upcoming {upcomingCount === 1 ? 'harvest' : 'harvests'}
                </Link>
              )}
              {pendingCount === 0 && lowStockCount === 0 && (
                <span className="farm-hero-pill calm">
                  <CheckCircle2 size={13} aria-hidden="true" />
                  All caught up today
                </span>
              )}
            </div>
            <div className="farm-hero-actions">
              <Link className="btn" to="/farmer/products/new">
                <Plus size={16} aria-hidden="true" />
                Add a harvest
              </Link>
              <Link className="btn secondary" to="/farmer/products">
                <Sprout size={15} aria-hidden="true" />
                Manage products
              </Link>
              <Link className="btn secondary" to={'/farmers/' + user.id}>
                View public farm
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      ) : (
        <PageHeading
          eyebrow="YOUR LITTLE CORNER OF FRESH"
          title={`Hello, ${firstName}.`}
          description="Good food and fresh possibilities are waiting."
          action={
            <Link className="btn" to="/products">
              Find something fresh
              <ArrowUpRight size={17} />
            </Link>
          }
        />
      )}
      {farmer && !user.farm && (
        <div className="notice">
          <Sprout />
          <div>
            <strong>Let’s introduce your farm.</strong>
            <p>Complete your profile so customers can get to know you.</p>
          </div>
          <Link className="btn small" to="/farmer/profile">
            Complete profile
          </Link>
        </div>
      )}
      <div className={'stats-grid ' + (farmer ? 'six' : '')}>
        {stats.map(([label, value, Icon, tone, to, note]) => (
          <StatCard
            key={label}
            label={label}
            value={value}
            Icon={Icon}
            tone={tone}
            to={to}
            note={note}
          />
        ))}
      </div>
      {farmer ? (
        <>
          <div className="operations-grid">
            <section className="panel ops-panel">
              <div className="ops-panel-head">
                <h2>Recent orders</h2>
                <Link className="text-link" to="/farmer/orders">
                  View orders
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
              {own.length ? (
                <div className="recent-orders ops-recent-orders">
                  {own.slice(0, 4).map((o) => (
                    <Link key={o.id} className="ops-order-row" to={'/farmer/orders/' + o.id}>
                      <Img src={o.items[0]?.image} alt={o.items[0]?.name} />
                      <div className="ops-order-main">
                        <div className="ops-order-title">
                          <strong>{o.displayName}</strong>
                          <span className="order-fulfillment-pill compact">
                            {o.fulfillment === 'pickup' ? (
                              <Store size={11} aria-hidden="true" />
                            ) : (
                              <Truck size={11} aria-hidden="true" />
                            )}
                            {o.fulfillment === 'pickup' ? 'Pickup' : 'Delivery'}
                          </span>
                        </div>
                        <small className="ops-order-meta">
                          <span>{o.customer}</span>
                          {o.date && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>{o.date}</span>
                            </>
                          )}
                        </small>
                      </div>
                      <div className="ops-order-aside">
                        <StockBadge status={o.status} />
                        <strong>{money(o.total)}</strong>
                      </div>
                      <ArrowUpRight size={17} aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="ops-empty">
                  <strong>A fresh start.</strong>
                  <p>New customer orders will appear here.</p>
                </div>
              )}
            </section>
            <section className="panel ops-panel">
              <div className="ops-panel-head">
                <h2>Harvest watch</h2>
                <Link className="text-link" to="/farmer/products">
                  Manage stock
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
              {harvestWatchItems.length ? (
                harvestWatchItems.map(
                  ({ product: p, expiryDays, isSoldOut, isLowStock, isExpiring, isUpcoming }) => (
                    <div key={p.id} className="harvest-watch">
                      <Img src={p.images?.[0]} alt={p.name} className="harvest-watch-thumb" />
                      <div className="harvest-watch-item">
                        <Link to={'/farmer/products/' + p.id + '/edit'}>{p.name}</Link>
                        <div className="harvest-watch-meta">
                          {isSoldOut ? (
                            <span className="hw-stock danger">
                              Sold out · 0 {p.unit || 'units'}
                            </span>
                          ) : isLowStock ? (
                            <span className="hw-stock warn">
                              {p.quantity} {p.unit || 'units'} left
                            </span>
                          ) : (
                            <span className="hw-stock">
                              {p.quantity} {p.unit || 'units'}
                              {p.availableDate && isUpcoming ? ` · ${p.availableDate}` : ''}
                            </span>
                          )}
                          {isExpiring && (
                            <span className="hw-expiry">
                              <Clock size={11} aria-hidden="true" />
                              {expiryDays < 0
                                ? 'Expired'
                                : expiryDays === 0
                                  ? 'Expires today'
                                  : `Expires in ${expiryDays}d`}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="harvest-watch-actions">
                        <StockBadge status={p.availability} />
                        <Link className="hw-action-pill" to={'/farmer/products/' + p.id + '/edit'}>
                          {isSoldOut || isLowStock ? 'Restock' : 'Edit'}
                        </Link>
                      </div>
                    </div>
                  ),
                )
              ) : (
                <div className="harvest-healthy-card">
                  <span className="harvest-healthy-icon" aria-hidden="true">
                    <CheckCircle2 size={24} />
                  </span>
                  <strong>All harvests are well-stocked</strong>
                  <p>No low-stock, sold-out, or expiring items need attention right now.</p>
                </div>
              )}
            </section>
          </div>
          <SectionHeading title="Farm analytics" to="/farmer/analytics" label="Full analytics" />
          <div className="chart-grid">
            <section className="panel">
              <div className="chart-panel-head">
                <div>
                  <h2>Monthly revenue</h2>
                  <p>Completed orders · excluding delivery</p>
                </div>
                {peakMonth && <span className="chart-summary-badge">Peak {peakMonth[0]}</span>}
              </div>
              <RevenueChart orders={completed} />
            </section>
            <section className="panel">
              <div className="chart-panel-head">
                <div>
                  <h2>Sales by category</h2>
                  <p>Completed revenue share across produce</p>
                </div>
                {categoryCount > 0 && (
                  <span className="chart-summary-badge">
                    {categoryCount} {categoryCount === 1 ? 'category' : 'categories'}
                  </span>
                )}
              </div>
              <CategoryChart products={products} orders={completed} />
            </section>
          </div>
          <section className="panel analytics-wide-panel">
            <div className="chart-panel-head">
              <div>
                <h2>Best-selling products</h2>
                <p>Top 5 harvests by units ordered</p>
              </div>
              {totalUnitsSold > 0 && (
                <span className="chart-summary-badge">{totalUnitsSold} units sold</span>
              )}
            </div>
            <ProductSalesChart orders={completed} />
          </section>
          <PriceTrendChart />
          <div className="reviews-section-head">
            <div className="reviews-section-title">
              <h2>Recent reviews</h2>
              {ratingValue > 0 ? (
                <span className="reviews-rating-summary">
                  <Star size={13} fill="currentColor" aria-hidden="true" />
                  <strong>{ratingValue.toFixed(1)}</strong>
                  <span>
                    · {farmerReviews.length} {farmerReviews.length === 1 ? 'review' : 'reviews'}
                  </span>
                </span>
              ) : (
                <span className="reviews-rating-summary muted">
                  <Star size={13} aria-hidden="true" />
                  No ratings yet
                </span>
              )}
            </div>
            <Link className="text-link" to="/farmer/reviews">
              View all
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {farmerReviews.length ? (
            <div className="review-grid">
              {farmerReviews.slice(0, 3).map((r) => (
                <ReviewCard
                  key={r.id}
                  review={r}
                  productName={products.find((p) => p.id === r.productId)?.name}
                />
              ))}
            </div>
          ) : (
            <div className="reviews-empty-card">
              <span className="reviews-empty-icon" aria-hidden="true">
                <MessageSquareHeart size={22} />
              </span>
              <div>
                <strong>Your first customer review is on the way.</strong>
                <p>
                  Once buyers complete an order and share feedback on your harvests, their ratings
                  and comments will appear here.
                </p>
              </div>
              <Link className="btn secondary small" to="/farmer/orders">
                View orders
              </Link>
            </div>
          )}
        </>
      ) : (
        <>
          <section className="section compact">
            <SectionHeading title="Recent orders" to="/customer/orders" label="View orders" />
            {own.length ? (
              <div className="panel recent-orders">
                {own.slice(0, 4).map((o) => (
                  <Link key={o.id} to={'/customer/orders/' + o.id}>
                    <Img src={o.items[0]?.image} alt={o.items[0]?.name} />
                    <div>
                      <strong>{o.displayName}</strong>
                      <small>{o.items.map((i) => i.name).join(', ')}</small>
                    </div>
                    <StockBadge status={o.status} />
                    <strong>{money(o.total)}</strong>
                    <ArrowUpRight size={17} />
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState
                title="A fresh start."
                description="Your first farm-fresh order is waiting to happen."
              />
            )}
          </section>
          <section className="section compact">
            <SectionHeading title="Picked for your table" to="/products" />
            <ProductGrid products={available.slice(0, 4)} />
          </section>
          {completed.length > 0 && (
            <section className="section compact">
              <SectionHeading title="Loved it? Bring it home again." />
              <ProductGrid
                products={available
                  .filter((p) => completed.some((o) => o.items.some((i) => i.productId === p.id)))
                  .slice(0, 4)}
              />
            </section>
          )}
          <section className="section compact">
            <SectionHeading
              title="A taste of the next season"
              to="/products?availability=Upcoming+Harvest"
            />
            <ProductGrid
              products={available.filter((p) => p.availability === 'Upcoming Harvest').slice(0, 4)}
            />
          </section>
          {recent.length > 0 && (
            <section className="section compact">
              <SectionHeading title="Recently viewed" />
              <ProductGrid
                products={recent
                  .map((id) => available.find((p) => p.id === id))
                  .filter(Boolean)
                  .slice(0, 4)}
              />
            </section>
          )}
        </>
      )}
    </>
  );
}
export function Analytics() {
  const { user } = useAuth();
  const { orders, products } = useMarket();
  const own = orders.filter((o) => o.farmerId === user.id),
    completed = own.filter((o) => o.status === 'Completed');
  const revenue = completed.reduce((s, o) => s + o.subtotal, 0);
  const totals = {};
  completed.forEach((o) =>
    o.items.forEach((i) => {
      totals[i.name] = (totals[i.name] || 0) + i.quantity;
    }),
  );
  const best = Object.entries(totals).sort((a, b) => b[1] - a[1])[0]?.[0] || 'No sales yet';
  const totalUnitsSold = Object.values(totals).reduce((s, n) => s + n, 0);
  const peakMonth =
    Object.entries(
      completed.reduce((acc, o) => {
        const m = o.date?.slice(0, 7);
        if (m) acc[m] = (acc[m] || 0) + o.subtotal;
        return acc;
      }, {}),
    ).sort((a, b) => b[1] - a[1])[0] || null;
  const categoryCount = new Set(
    completed.flatMap((o) =>
      o.items.map(
        (i) => i.category || products.find((p) => p.id === i.productId)?.category || 'Other',
      ),
    ),
  ).size;
  return (
    <>
      <PageHeading
        eyebrow="SEE HOW YOUR FARM IS GROWING"
        title="Your harvest, in numbers."
        description="Revenue reflects completed orders and excludes delivery fees."
      />
      <div className="stats-grid">
        {[
          ['Revenue', money(revenue), TrendingUp, 'green'],
          ['Completed orders', completed.length, ShoppingBag, 'green', '/farmer/orders'],
          ['Units sold', totalUnitsSold, Package, 'amber', '/farmer/products'],
          [
            'Average order',
            money(completed.length ? revenue / completed.length : 0),
            TrendingUp,
            'terracotta',
          ],
        ].map(([label, value, Icon, tone, to]) => (
          <StatCard key={label} label={label} value={value} Icon={Icon} tone={tone} to={to} />
        ))}
      </div>
      <div className="notice">
        Best seller: <strong>{best}</strong>
      </div>
      <div className="chart-grid">
        <section className="panel">
          <div className="chart-panel-head">
            <div>
              <h2>Revenue</h2>
              <p>Completed orders · excluding delivery</p>
            </div>
            {peakMonth && <span className="chart-summary-badge">Peak {peakMonth[0]}</span>}
          </div>
          <RevenueChart orders={completed} />
        </section>
        <section className="panel">
          <div className="chart-panel-head">
            <div>
              <h2>Orders received</h2>
              <p>Monthly order volume across statuses</p>
            </div>
            {own.length > 0 && <span className="chart-summary-badge">{own.length} total</span>}
          </div>
          <RevenueChart orders={own} kind="orders" />
        </section>
        <section className="panel">
          <div className="chart-panel-head">
            <div>
              <h2>Product sales</h2>
              <p>Top 5 harvests by units ordered</p>
            </div>
            {totalUnitsSold > 0 && (
              <span className="chart-summary-badge">{totalUnitsSold} units sold</span>
            )}
          </div>
          <ProductSalesChart orders={completed} />
        </section>
        <section className="panel">
          <div className="chart-panel-head">
            <div>
              <h2>Category performance</h2>
              <p>Completed revenue share across produce</p>
            </div>
            {categoryCount > 0 && (
              <span className="chart-summary-badge">
                {categoryCount} {categoryCount === 1 ? 'category' : 'categories'}
              </span>
            )}
          </div>
          <CategoryChart products={products} orders={completed} />
        </section>
      </div>
      <PriceTrendChart />
    </>
  );
}
