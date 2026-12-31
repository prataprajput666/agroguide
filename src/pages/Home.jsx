import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
  BarChart3,
  Save,
  Sprout,
  Droplets,
} from 'lucide-react';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { getWaterBadgeClass } from '../utils/badges';
import { assetUrl } from '../utils/assetUrl';

const POPULAR_IDS = ['ragi', 'jowar', 'tur-dal', 'rice', 'groundnut', 'cotton'];

export default function Home({ crops, onNavigate, onSelectCrop, t }) {
  const popularCrops = POPULAR_IDS.map((id) => crops.find((c) => c.id === id)).filter(Boolean);
  const stepIcons = [ClipboardList, ShieldCheck, BarChart3, Save];

  return (
    <div>
      {/* Hero Banner */}
      <section className="hero" aria-label="AgroGuide Introduction">
        <img
          src={assetUrl('/images/hero-farm.jpg')}
          alt="Terraced green farmland in Karnataka at sunrise with warm red soil paths"
          className="hero-bg"
        />
        <div className="hero-overlay" />
        <div className="hero-content">
          <span className="hero-eyebrow">
            <Sprout size={14} />
            {t.home.badge}
          </span>
          <h1>{t.home.heroTitle}</h1>
          <p>{t.home.heroDesc}</p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate('recommend')}
            >
              {t.home.startBtn}
              <ArrowRight size={18} />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => onNavigate('library')}
            >
              <BookOpen size={18} />
              {t.home.libraryBtn}
            </button>
          </div>
        </div>
      </section>

      {/* Academic Notice */}
      <div style={{ marginTop: '24px' }}>
        <DisclaimerBanner t={t} compact />
      </div>

      {/* How It Works */}
      <section className="section-block" aria-labelledby="how-heading">
        <div className="section-heading">
          <div>
            <h2 id="how-heading">{t.home.howTitle}</h2>
            <p>{t.home.howSubtitle}</p>
          </div>
        </div>

        <div className="grid-4">
          {t.home.steps.map((step, idx) => {
            const Icon = stepIcons[idx] || ClipboardList;
            return (
              <article key={step.title} className="card step-card">
                <div className="step-icon" aria-hidden="true">
                  <Icon size={22} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </article>
            );
          })}
        </div>

        <div className="weights-bar" aria-label="Scoring weights">
          <span className="weight-pill">
            {t.common.soil}: <strong>35 pts</strong>
          </span>
          <span className="weight-pill">
            {t.common.season}: <strong>30 pts</strong>
          </span>
          <span className="weight-pill">
            {t.common.rainfall}: <strong>15 pts</strong>
          </span>
          <span className="weight-pill">
            {t.common.water}: <strong>20 pts</strong>
          </span>
          <span className="weight-pill">
            Total: <strong>100 pts</strong>
          </span>
        </div>
      </section>

      {/* Popular Crops */}
      <section className="section-block" aria-labelledby="popular-heading">
        <div className="section-heading">
          <div>
            <h2 id="popular-heading">{t.home.popularTitle}</h2>
            <p>{t.home.popularSubtitle}</p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate('library')}
          >
            {t.home.viewAllCrops}
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="grid-3">
          {popularCrops.map((crop) => (
            <article key={crop.id} className="card card-hover crop-card">
              <div className="crop-card-media">
                <img src={assetUrl(crop.image)} alt={crop.name} loading="lazy" />
                <span className="crop-card-category">{crop.category}</span>
              </div>
              <div className="crop-card-body">
                <div>
                  <h3 className="crop-card-title">{crop.name}</h3>
                  <div className="crop-card-local">{crop.localName}</div>
                </div>
                <p className="crop-card-desc">{crop.description}</p>
                <div className="crop-meta-tags">
                  <span className={`badge ${getWaterBadgeClass(crop.waterRequirement)}`}>
                    <Droplets size={12} />
                    {crop.waterRequirement} {t.common.water}
                  </span>
                  {crop.suitableSeasons.map((season) => (
                    <span key={season} className="badge badge-neutral">
                      {season}
                    </span>
                  ))}
                </div>
                <div className="crop-card-footer">
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {crop.durationDays}
                  </span>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => onSelectCrop(crop)}
                  >
                    {t.library.viewDetails}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* About Project */}
      <section className="section-block" aria-labelledby="about-heading">
        <div className="card" style={{ padding: '28px' }}>
          <div className="about-split">
            <div>
              <h2
                id="about-heading"
                style={{ margin: '0 0 10px', fontSize: '1.5rem', letterSpacing: '-0.015em' }}
              >
                {t.home.aboutTitle}
              </h2>
              <p style={{ margin: 0, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
                {t.home.aboutDesc}
              </p>
              <ul className="check-list">
                {t.home.aboutPoints.map((point) => (
                  <li key={point}>
                    <CheckCircle2 size={18} />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onNavigate('recommend')}
                >
                  {t.home.startBtn}
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onNavigate('dashboard')}
                >
                  {t.nav.dashboard}
                </button>
              </div>
            </div>
            <div className="about-image-wrap">
              <img
                src={assetUrl('/images/about-karnataka.jpg')}
                alt="Diverse Indian crops growing in red-loamy Karnataka demonstration plots"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
