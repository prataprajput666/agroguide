import { useEffect } from 'react';
import { X, Droplets, CloudRain, Calendar, Layers, MapPin, BookOpen } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';

export default function CropDetailModal({ crop, onClose, t }) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!crop) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-hero">
          <img src={assetUrl(crop.image)} alt={crop.name} />
          <div className="modal-hero-overlay">
            <span
              className="badge badge-green"
              style={{ width: 'fit-content', marginBottom: '8px' }}
            >
              {crop.category}
            </span>
            <h2 id="crop-modal-title" style={{ margin: 0, fontSize: '1.65rem' }}>
              {crop.name}
            </h2>
            <p style={{ margin: '3px 0 0', fontSize: '0.9rem', opacity: 0.9 }}>
              {crop.localName}
            </p>
          </div>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label={t.common.close}
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.96rem' }}>
            {crop.description}
          </p>

          <div className="modal-grid">
            <div className="detail-tile">
              <span>
                <Layers size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                {t.common.soil}
              </span>
              <strong>{crop.suitableSoils.join(', ')}</strong>
            </div>
            <div className="detail-tile">
              <span>
                <Calendar size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                {t.common.season}
              </span>
              <strong>{crop.suitableSeasons.join(', ')}</strong>
            </div>
            <div className="detail-tile">
              <span>
                <CloudRain size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                {t.common.rainfall}
              </span>
              <strong>
                {crop.rainfallPreferences.join(' / ')} ({crop.rainfallRangeMm.min}–
                {crop.rainfallRangeMm.max} mm)
              </strong>
            </div>
            <div className="detail-tile">
              <span>
                <Droplets size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                {t.common.water}
              </span>
              <strong>
                {crop.waterRequirement} — {crop.waterRequirementMm}
              </strong>
            </div>
            <div className="detail-tile">
              <span>{t.common.duration}</span>
              <strong>{crop.durationDays}</strong>
            </div>
            <div className="detail-tile">
              <span>
                <MapPin size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
                {t.common.karnatakaZones}
              </span>
              <strong>{crop.karnatakaZones}</strong>
            </div>
          </div>

          <div>
            <h3 style={{ margin: '0 0 8px', fontSize: '1rem' }}>
              {t.form.considerationsLabel}
            </h3>
            <ul className="reason-list">
              {crop.growingConsiderations.map((note, idx) => (
                <li key={idx}>{note}</li>
              ))}
            </ul>
          </div>

          <div
            style={{
              background: 'var(--earth-amber-bg)',
              border: '1px solid var(--earth-amber-border)',
              color: 'var(--earth-amber-text)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 12px',
              fontSize: '0.82rem',
              display: 'flex',
              gap: '8px',
              alignItems: 'flex-start',
            }}
          >
            <BookOpen size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <strong>{crop.dataLabel}</strong>
              <div>{crop.reference}</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              {t.common.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
