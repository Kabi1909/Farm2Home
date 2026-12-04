import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  MapPin,
  Send,
  Leaf,
  Clock,
  CheckCircle2,
  Sprout,
  ArrowRight,
  HelpCircle,
  ChevronDown,
} from 'lucide-react';
import FarmBanner from '../../components/common/FarmBanner';
import FarmMap from '../../components/map/FarmMap';
import { Field, Select } from '../../components/common/UI';
import { marketplaceApi } from '../../services/marketplaceApi.js';
import { useUI } from '../../context/AppContext';
const QUICK_TOPICS = [
  { label: 'Order support', value: 'Order support' },
  { label: 'Become a farmer', value: 'Farmer registration' },
  { label: 'Delivery & pickup', value: 'Delivery & pickup' },
  { label: 'Product question', value: 'Product question' },
];
const FAQS = [
  {
    id: 'delivery',
    question: 'How does delivery work?',
    answer:
      'Choose home delivery or farm pickup where offered. Delivery charges are shown at checkout. Each farmer confirms their own order.',
  },
  {
    question: 'What payment methods are supported?',
    answer:
      'Orders support Cash on Delivery for home deliveries and Pay on Pickup when collecting directly from the farm. Your payment method and total are shown clearly at checkout and on your order receipt.',
  },
  {
    question: 'How do I coordinate farm pickup?',
    answer:
      'Select Farm pickup at checkout where offered. Once the farmer confirms your order, pickup instructions and timing guidance appear on your order details page.',
  },
  {
    question: 'How do I become a farmer?',
    answer:
      'Register with the Farmer role, complete your farm profile and publish your first harvest.',
  },
  {
    question: 'Is an AI price suggestion required?',
    answer:
      'No. Farmers can always enter their own selling price and continue if the advisor is unavailable.',
  },
];
export default function Contact() {
  const { notify } = useUI();
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [subject, setSubject] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function submit(event) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setSubmitError('');
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));

    try {
      await marketplaceApi.contact.send(values);
      form.reset();
      setSubject('');
      setSubmitted(true);
      notify('Your message has been sent successfully.');
    } catch (error) {
      const validationMessage = error.fields?.map((field) => field.message).join(' ');
      setSubmitError(
        error.status === 400 && validationMessage
          ? validationMessage
          : 'Unable to send your message. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="contact-page">
      <FarmBanner
        title="Contact Us"
        subtitle="We’d love to hear from you!"
        description="Have a question, suggestion or need support? Our team is here to help you."
        variant="contact"
      />
      <div className="container contact-content">
        <div className="contact-grid">
          <section className="panel contact-form-panel">
            <h2>Send Us a Message</h2>
            <p>Fill in the form below and we’ll get back to you as soon as possible.</p>
            {submitted ? (
              <div className="contact-success-card" role="status">
                <span className="contact-success-icon" aria-hidden="true">
                  <CheckCircle2 size={28} />
                </span>
                <h3>Message sent!</h3>
                <p>
                  Thank you for reaching out. Our team has received your note and usually replies
                  within 24 hours.
                </p>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={() => {
                    setSubmitted(false);
                    setSubmitError('');
                  }}
                >
                  Send another message
                </button>
              </div>
            ) : (
              <>
                <div className="contact-topic-bar">
                  <span className="contact-topic-label">Quick topic:</span>
                  <div
                    className="contact-topic-chips"
                    role="group"
                    aria-label="Quick topic selection"
                  >
                    {QUICK_TOPICS.map((topic) => (
                      <button
                        key={topic.value}
                        type="button"
                        className={
                          'contact-topic-chip' + (subject === topic.value ? ' active' : '')
                        }
                        aria-pressed={subject === topic.value}
                        onClick={() => setSubject(topic.value)}
                      >
                        {topic.label}
                      </button>
                    ))}
                  </div>
                </div>
                <form onSubmit={submit}>
                  <fieldset style={{ border: 0, padding: 0 }}>
                    <div className="contact-form-row">
                      <Field
                        label="Full Name *"
                        name="name"
                        required
                        minLength={2}
                        placeholder="Enter your full name"
                      />
                      <Field
                        label="Email Address *"
                        type="email"
                        name="email"
                        required
                        placeholder="Enter your email address"
                      />
                    </div>
                    <Select
                      label="Subject *"
                      name="subject"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      options={[
                        { value: '', label: 'Select a subject' },
                        'Order support',
                        'Farmer registration',
                        'Product question',
                        'Delivery & pickup',
                        'Feedback',
                      ]}
                    />
                    <Field label="Message *">
                      <textarea
                        name="message"
                        required
                        minLength={10}
                        placeholder="Write your message here..."
                      />
                    </Field>
                    {submitError && (
                      <p className="error-text" role="alert">
                        {submitError}
                      </p>
                    )}
                    <button className="btn full" disabled={submitting}>
                      <Send size={16} />
                      {submitting ? 'Sending…' : 'Send Message'}
                    </button>
                  </fieldset>
                </form>
              </>
            )}
          </section>
          <aside className="contact-details panel">
            <div className="contact-details-head">
              <h2>Get in Touch</h2>
              <p>Send us a message anytime or use the quick support links below.</p>
              <span className="contact-response-badge">
                <Clock size={12} aria-hidden="true" />
                Usually replies within 24h
              </span>
            </div>
            <div className="contact-info-list">
              <div className="contact-info-card">
                <span className="contact-info-icon" aria-hidden="true">
                  <Mail size={20} />
                </span>
                <section>
                  <h3>Direct Support</h3>
                  <strong>Online Contact Form</strong>
                  <p>
                    Direct email and phone lines are being finalized. Use the message form for the
                    fastest reply.
                  </p>
                  <a className="text-link" href="#faq">
                    Browse FAQs
                    <ArrowRight size={14} aria-hidden="true" />
                  </a>
                </section>
              </div>
              <div className="contact-info-card">
                <span className="contact-info-icon" aria-hidden="true">
                  <HelpCircle size={20} />
                </span>
                <section>
                  <h3>Order &amp; Delivery Help</h3>
                  <strong>Answers before you write</strong>
                  <p>See how home delivery, farm pickup, and farmer order confirmations work.</p>
                  <a className="text-link" href="#delivery">
                    Delivery &amp; pickup guide
                    <ArrowRight size={14} aria-hidden="true" />
                  </a>
                </section>
              </div>
              <div className="contact-info-card">
                <span className="contact-info-icon" aria-hidden="true">
                  <MapPin size={20} />
                </span>
                <section>
                  <h3>Sri Lanka Grower Network</h3>
                  <strong>Farm2Home LK · All 25 districts</strong>
                  <p>Connect directly with local growers sharing fresh harvests near you.</p>
                  <Link className="text-link" to="/farmers">
                    Explore farmers
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </section>
              </div>
              <div className="contact-info-card">
                <span className="contact-info-icon" aria-hidden="true">
                  <Sprout size={20} />
                </span>
                <section>
                  <h3>Farmer Onboarding</h3>
                  <strong>Support local. Choose fresh.</strong>
                  <p>Growing fresh produce? Create a farmer account and list your first harvest.</p>
                  <Link className="text-link" to="/register">
                    Become a farmer
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </section>
              </div>
            </div>
          </aside>
        </div>
        <div className="contact-bottom">
          <section className="panel">
            <h2>Our Location</h2>
            <p>A map will be available when our office location is published.</p>
            <FarmMap
              name="Farm2Home LK"
              fallbackTitle="Islandwide Network · Sri Lanka"
              fallbackDescription="Connecting growers across all 25 Sri Lankan districts directly with local households. Office coordinates will appear here once published."
              actionTo="/farmers"
              actionLabel="Explore regional farmers"
            />
          </section>
          <div className="contact-quote">
            <div className="contact-quote-body">
              <span className="contact-quote-mark" aria-hidden="true">
                “
              </span>
              <h2>
                Together
                <br />
                for a healthier,
                <br />
                greener
                <br />
                Sri Lanka.
              </h2>
              <Link className="btn light contact-quote-cta" to="/farmers">
                Meet our farmers
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <Leaf className="contact-quote-leaf" size={96} strokeWidth={1.3} aria-hidden="true" />
          </div>
        </div>
        <section className="panel faq" id="faq">
          <div className="faq-head">
            <h2>A little help, when you need it</h2>
            <p>Quick answers on orders, delivery, payments, and selling on Farm2Home LK.</p>
          </div>
          <div className="faq-list">
            {FAQS.map((item) => (
              <details key={item.question} id={item.id}>
                <summary>
                  <span>{item.question}</span>
                  <span className="faq-chevron" aria-hidden="true">
                    <ChevronDown size={17} />
                  </span>
                </summary>
                <div className="faq-answer">
                  <p>{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
