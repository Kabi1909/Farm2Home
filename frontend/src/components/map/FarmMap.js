import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
export default function FarmMap({
  lat,
  lng,
  name = 'Farm region',
  fallbackTitle = 'Approximate location not shared',
  fallbackDescription = 'Exact pickup details are shared once your order is confirmed.',
  actionTo,
  actionLabel,
}) {
  const ref = useRef();
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
  useEffect(() => {
    if (!hasCoords || !ref.current) return;
    const map = L.map(ref.current, { scrollWheelZoom: false }).setView([lat, lng], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    L.circle([lat, lng], { radius: 2500, color: '#2f6b3b', fillOpacity: 0.15 })
      .addTo(map)
      .bindTooltip(name);
    return () => map.remove();
  }, [hasCoords, lat, lng, name]);
  if (!hasCoords) {
    return (
      <div className="farm-map-fallback">
        <span className="farm-map-fallback-icon" aria-hidden="true">
          <MapPin size={22} />
        </span>
        <div>
          <strong>{fallbackTitle}</strong>
          <p>{fallbackDescription}</p>
          {actionTo && actionLabel && (
            <Link className="text-link" to={actionTo}>
              {actionLabel}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    );
  }
  return (
    <div>
      <div className="farm-map" ref={ref} role="img" aria-label={'Approximate region of ' + name} />
      <small className="muted">
        Approximate farm region only. Exact pickup details are shared with confirmed orders.
      </small>
    </div>
  );
}
