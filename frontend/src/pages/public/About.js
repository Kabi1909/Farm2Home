import { Link } from 'react-router-dom';
import {
  Sprout,
  Handshake,
  Truck,
  ArrowRight,
  Leaf,
  ShieldCheck,
  ShoppingBag,
  Heart,
  Check,
  Package,
} from 'lucide-react';
import { Img, SectionHeading } from '../../components/common/UI';
import { useMarket } from '../../context/AppContext';
import { categories, images } from '../../data/catalog';

export default function About() {
  const { products, farmers } = useMarket();
  const activeProducts = products.filter((p) => p.enabled && !p.draft).length;

  return (
    <main className="container page about-page">
      <section className="about-hero">
        <div className="about-hero-copy">
          <span className="eyebrow">ROOTED IN SRI LANKA</span>
          <h1>Closer to the farm. Better for everyone.</h1>
          <p>
            We believe the best food comes with a connection—to the land, to the season, and to the
            people who grow it.
          </p>
          <div className="about-hero-actions">
            <Link className="btn" to="/products">
              Explore Fresh Produce <ArrowRight size={17} />
            </Link>
            <Link className="btn secondary" to="/farmers">
              Meet Our Farmers
            </Link>
          </div>
        </div>
        <div className="about-hero-media">
          <Img
            className="about-cover"
            src={images.farm}
            alt="Sunlight over a green agricultural landscape"
          />
          <span className="about-hero-badge">
            <Leaf size={15} /> 100% Direct from Local Farms
          </span>
        </div>
      </section>

      <section className="about-stats" aria-label="Marketplace highlights">
        {[
          [Sprout, farmers.length, 'Active Sri Lankan Farms'],
          [Package, activeProducts, 'Fresh Listings Available'],
          [ShoppingBag, categories.length, 'Produce Categories'],
          [ShieldCheck, '0% Middlemen', 'Direct-to-Farmer Pricing'],
        ].map(([Icon, value, label]) => (
          <div key={label} className="about-stat-card">
            <span className="about-stat-icon">
              <Icon size={20} />
            </span>
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </section>

      <section className="about-story-section">
        <div className="about-story">
          <span className="eyebrow">OUR STORY</span>
          <h2>Good food shouldn’t feel a world away.</h2>
          <p>
            Farm2Home LK brings Sri Lankan growers and households together in one welcoming
            marketplace. It’s a place where farmers can tell their story, set a fair price, and
            share their harvest directly with the people who enjoy it.
          </p>
          <p>
            For customers, that means more choice, a clearer picture of where food comes from, and a
            simple way to support local farming communities.
          </p>
        </div>

        <div className="about-values">
          <article className="about-value-card">
            <div className="about-value-head">
              <span className="about-stat-icon">
                <Sprout size={20} />
              </span>
              <h3>For Local Farmers</h3>
            </div>
            <ul>
              <li>
                <Check size={14} /> Set fair farm-gate and bulk prices directly
              </li>
              <li>
                <Check size={14} /> Use the built-in AI price advisor backed by local listings
              </li>
              <li>
                <Check size={14} /> Manage harvest schedules, delivery, and farm pickup in one place
              </li>
            </ul>
          </article>

          <article className="about-value-card">
            <div className="about-value-head">
              <span className="about-stat-icon">
                <Heart size={20} />
              </span>
              <h3>For Households</h3>
            </div>
            <ul>
              <li>
                <Check size={14} /> See harvest dates, growing methods, and farm locations clearly
              </li>
              <li>
                <Check size={14} /> Compare transparent prices across Sri Lankan districts
              </li>
              <li>
                <Check size={14} /> Choose home delivery or farm pickup and pay upon receipt
              </li>
            </ul>
          </article>
        </div>
      </section>

      <section id="how-it-works" className="section">
        <SectionHeading
          title="A fresher way forward"
          description="Three simple steps connecting Sri Lankan farms and households."
        />
        <div className="how-grid">
          {[
            [
              Sprout,
              'Discover your local growers',
              'Browse by produce, district, growing method, and harvest availability.',
            ],
            [
              Handshake,
              'Choose what’s right for you',
              'Compare transparent prices, save favourites, and order directly from farmers.',
            ],
            [
              Truck,
              'Enjoy it your way',
              'Choose home delivery or farm pickup, and pay when you receive your order.',
            ],
          ].map(([Icon, title, text], i) => (
            <div key={title}>
              <span className="about-step-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="about-step-icon">
                <Icon size={24} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-cta">
        <div>
          <h2>Ready for fresher, fairer local produce?</h2>
          <p>
            Browse today’s harvest from Sri Lankan farms or share your own crops directly with
            households.
          </p>
        </div>
        <div className="about-cta-actions">
          <Link className="btn" to="/products">
            Explore Fresh Produce <ArrowRight size={17} />
          </Link>
          <Link className="btn secondary" to="/register?role=farmer">
            Sell Your Harvest
          </Link>
        </div>
      </section>
    </main>
  );
}
