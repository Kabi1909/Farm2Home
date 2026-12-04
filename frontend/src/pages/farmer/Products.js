import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Package,
  Power,
  MoreVertical,
  Ban,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { useMarket, useAuth, useUI } from '../../context/AppContext';
import {
  PageHeading,
  Img,
  StockBadge,
  EmptyState,
  ConfirmDialog,
  Modal,
  Field,
  Select,
} from '../../components/common/UI';
import { money } from '../../utils/helpers';
function daysUntilExpiry(expiryDate) {
  if (!expiryDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(expiryDate + 'T00:00:00');
  if (Number.isNaN(target.getTime())) return null;
  return Math.ceil((target - today) / 86400000);
}
export default function Products() {
  const { products, saveProduct, removeProduct, orders } = useMarket();
  const { user } = useAuth();
  const { notify } = useUI();
  const [search, setSearch] = useState(''),
    [filter, setFilter] = useState('All'),
    [remove, setRemove] = useState(null),
    [stock, setStock] = useState(null),
    [openMenuId, setOpenMenuId] = useState(null);
  useEffect(() => {
    if (!openMenuId) return;
    const close = () => setOpenMenuId(null);
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenMenuId(null);
    };
    document.addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenuId]);
  const own = products.filter((p) => p.farmerId === user.id);
  const filtered = own.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) &&
      (filter === 'All' || p.availability === filter),
  );
  const update = async (id, changes) => {
    try {
      await saveProduct({ ...products.find((p) => p.id === id), ...changes });
      notify('Product updated.');
    } catch (failure) {
      notify(failure.message, 'error');
    }
  };
  return (
    <>
      <PageHeading
        eyebrow="YOUR HARVEST, YOUR MARKET"
        title="My products"
        description="Keep your fresh picks looking their best."
        action={
          <Link to="/farmer/products/new" className="btn">
            <Plus size={17} />
            Add product
          </Link>
        }
      />
      <div className="directory-filters">
        <Field
          label="Search your produce"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Find a product…"
        />
        <Select
          label="Availability"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          options={['All', 'Available', 'Low Stock', 'Upcoming Harvest', 'Sold Out']}
        />
      </div>
      {filtered.length ? (
        <div className="management-list">
          {filtered.map((p) => {
            const isLowStock =
              p.enabled &&
              !p.draft &&
              p.quantity > 0 &&
              p.quantity < 5 &&
              p.availability !== 'Sold Out';
            const daysLeft = p.enabled && !p.draft ? daysUntilExpiry(p.expiryDate) : null;
            const expiryAlert =
              daysLeft === null || daysLeft > 3
                ? null
                : daysLeft < 0
                  ? { label: 'Expired', tone: 'danger' }
                  : daysLeft === 0
                    ? { label: 'Expires today', tone: 'danger' }
                    : { label: `Expiring in ${daysLeft}d`, tone: 'warning' };
            const menuOpen = openMenuId === p.id;
            return (
              <article
                className={'panel management-product' + (menuOpen ? ' menu-open' : '')}
                key={p.id}
              >
                <Img src={p.images[0]} alt={p.name} />
                <div>
                  <span className="eyebrow">{p.category}</span>
                  <h3>{p.name}</h3>
                  <span>
                    {money(p.price)} / {p.unit} · {p.quantity} {p.unit}
                  </span>
                  <p>
                    {p.views} views ·{' '}
                    {orders.filter((o) => o.items.some((i) => i.productId === p.id)).length} orders
                  </p>
                  <div className="management-badges">
                    <StockBadge
                      status={p.draft ? 'Draft' : !p.enabled ? 'Disabled' : p.availability}
                    />
                    {isLowStock && (
                      <span className="management-alert warning">
                        <AlertTriangle size={12} />
                        Low stock ({p.quantity} {p.unit} left)
                      </span>
                    )}
                    {expiryAlert && (
                      <span className={'management-alert ' + expiryAlert.tone}>
                        <Clock size={12} />
                        {expiryAlert.label}
                      </span>
                    )}
                  </div>
                </div>
                <div className="management-actions">
                  <Link className="btn small secondary" to={'/farmer/products/' + p.id + '/edit'}>
                    <Edit size={14} />
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="btn small secondary"
                    onClick={() => setStock({ id: p.id, quantity: p.quantity })}
                  >
                    <Package size={14} />
                    Stock
                  </button>
                  <div className="management-more">
                    <button
                      type="button"
                      className="icon-btn management-more-btn"
                      aria-label={'More actions for ' + p.name}
                      aria-expanded={menuOpen}
                      aria-haspopup="menu"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenuId(menuOpen ? null : p.id);
                      }}
                    >
                      <MoreVertical size={17} />
                    </button>
                    {menuOpen && (
                      <div
                        className="management-menu"
                        role="menu"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {!p.draft && p.enabled && (
                          <Link
                            role="menuitem"
                            to={'/products/' + p.id}
                            onClick={() => setOpenMenuId(null)}
                          >
                            <Eye size={15} />
                            View listing
                          </Link>
                        )}
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            update(p.id, { enabled: !p.enabled });
                          }}
                        >
                          <Power size={15} />
                          {p.enabled ? 'Disable listing' : 'Enable listing'}
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setOpenMenuId(null);
                            update(p.id, { quantity: 0, availability: 'Sold Out' });
                          }}
                        >
                          <Ban size={15} />
                          Mark sold out
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="danger"
                          onClick={() => {
                            setOpenMenuId(null);
                            setRemove(p);
                          }}
                        >
                          <Trash2 size={15} />
                          Delete product
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title={
            own.length ? 'No products match your search.' : 'You haven’t listed any products yet.'
          }
          to="/farmer/products/new"
          label="Add your first harvest"
        />
      )}
      {remove && (
        <ConfirmDialog
          title={'Delete ' + remove.name + '?'}
          description="This removes the listing from the marketplace. Existing order records will be kept."
          tone="danger"
          confirmLabel="Delete"
          onConfirm={async () => {
            try {
              await removeProduct(remove.id);
              notify('Product deleted.');
            } catch (failure) {
              notify(failure.message, 'error');
            }
          }}
          onClose={() => setRemove(null)}
        />
      )}{' '}
      {stock && (
        <Modal title="Update available stock" onClose={() => setStock(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              update(stock.id, {
                quantity: Number(stock.quantity),
                availability:
                  Number(stock.quantity) === 0
                    ? 'Sold Out'
                    : Number(stock.quantity) < 5
                      ? 'Low Stock'
                      : 'Available',
              });
              setStock(null);
            }}
          >
            <Field
              label="Available quantity"
              type="number"
              min="0"
              step="1"
              required
              value={stock.quantity}
              onChange={(e) => setStock({ ...stock, quantity: e.target.value })}
            />
            <button className="btn">Save stock</button>
          </form>
        </Modal>
      )}
    </>
  );
}
