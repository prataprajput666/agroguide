import { useState, useRef } from 'react';
import {
  Sparkles,
  RotateCcw,
  Droplets,
  CloudRain,
  Calendar,
  Layers,
  Info,
  AlertTriangle,
  CheckCircle2,
  SearchX,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import {
  SOIL_TYPES,
  SEASONS,
  RAINFALL_LEVELS,
  WATER_LEVELS,
  RAINFALL_MM_GUIDELINES,
  SCORING_WEIGHTS,
  categorizeRainfallMm,
  recommendCrops,
} from '../utils/recommendation';
import DisclaimerBanner from '../components/DisclaimerBanner';
import { getWaterBadgeClass } from '../utils/badges';
import { assetUrl } from '../utils/assetUrl';

const INITIAL_FORM = {
  soilType: '',
  season: '',
  rainfall: '',
  rainfallMm: '',
  waterAvailability: '',
};

const BAR_COLORS = ['#256338', '#4a8d48', '#79ad5c'];

export default function Recommendation({ crops, onRecordSaved, onSelectCrop, t }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const resultsRef = useRef(null);

  const activeSeasonGuide =
    RAINFALL_MM_GUIDELINES[form.season] || RAINFALL_MM_GUIDELINES.Kharif;

  const derivedMmCategory =
    form.rainfallMm !== '' ? categorizeRainfallMm(form.rainfallMm, form.season || 'Kharif') : null;

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleApplyMmCategory = () => {
    if (derivedMmCategory) {
      handleFieldChange('rainfall', derivedMmCategory);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const evaluation = recommendCrops(crops, form);
    if (!evaluation.valid) {
      setErrors(evaluation.errors);
      setResult(null);
      return;
    }

    setErrors({});
    setResult(evaluation);
    onRecordSaved(evaluation);

    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setResult(null);
  };

  const chartData =
    result?.recommendations.map((item, idx) => ({
      name: item.crop.name,
      score: item.totalScore,
      color: BAR_COLORS[idx] || '#529447',
    })) || [];

  return (
    <div>
      <div className="page-header">
        <h1>{t.form.pageTitle}</h1>
        <p>{t.form.pageSubtitle}</p>
      </div>

      <DisclaimerBanner t={t} compact />

      {/* Input Form */}
      <form className="card" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          {/* Soil Type */}
          <div className="form-field">
            <label htmlFor="soilType" className="form-label">
              <Layers size={16} aria-hidden="true" />
              {t.form.soilLabel} <span className="required-mark">*</span>
            </label>
            <select
              id="soilType"
              className={`form-control ${errors.soilType ? 'has-error' : ''}`}
              value={form.soilType}
              onChange={(e) => handleFieldChange('soilType', e.target.value)}
              aria-invalid={Boolean(errors.soilType)}
              aria-describedby={errors.soilType ? 'soilType-err' : undefined}
              required
            >
              <option value="">{t.form.soilPlaceholder}</option>
              {SOIL_TYPES.map((soil) => (
                <option key={soil} value={soil}>
                  {t.common.soils[soil] || `${soil} soil`}
                </option>
              ))}
            </select>
            {errors.soilType && (
              <span id="soilType-err" className="form-error" role="alert">
                {errors.soilType}
              </span>
            )}
          </div>

          {/* Season */}
          <div className="form-field">
            <span className="form-label" id="season-group-label">
              <Calendar size={16} aria-hidden="true" />
              {t.form.seasonLabel} <span className="required-mark">*</span>
            </span>
            <div
              className="segmented-group"
              role="radiogroup"
              aria-labelledby="season-group-label"
            >
              {SEASONS.map((season) => (
                <div className="segmented-option" key={season}>
                  <input
                    type="radio"
                    id={`season-${season}`}
                    name="season"
                    value={season}
                    checked={form.season === season}
                    onChange={(e) => handleFieldChange('season', e.target.value)}
                  />
                  <label htmlFor={`season-${season}`}>{season}</label>
                </div>
              ))}
            </div>
            <span className="form-hint">
              Kharif (Jun–Oct monsoon) · Rabi (Oct–Mar winter) · Zaid (Mar–Jun summer)
            </span>
            {errors.season && (
              <span className="form-error" role="alert">
                {errors.season}
              </span>
            )}
          </div>

          {/* Rainfall Category */}
          <div className="form-field">
            <span className="form-label" id="rainfall-group-label">
              <CloudRain size={16} aria-hidden="true" />
              {t.form.rainfallLabel} <span className="required-mark">*</span>
            </span>
            <div
              className="segmented-group"
              role="radiogroup"
              aria-labelledby="rainfall-group-label"
            >
              {RAINFALL_LEVELS.map((level) => (
                <div className="segmented-option" key={level}>
                  <input
                    type="radio"
                    id={`rainfall-${level}`}
                    name="rainfall"
                    value={level}
                    checked={form.rainfall === level}
                    onChange={(e) => handleFieldChange('rainfall', e.target.value)}
                  />
                  <label htmlFor={`rainfall-${level}`}>
                    {t.common.levels[level] || level}
                  </label>
                </div>
              ))}
            </div>
            <span className="form-hint">
              Demonstration {form.season || 'Kharif'} bands:{' '}
              Low ({activeSeasonGuide.Low.label.split(' (')[0]}), Moderate (
              {activeSeasonGuide.Moderate.label.split(' (')[0]}), High (
              {activeSeasonGuide.High.label.split(' (')[0]}).
            </span>
            {errors.rainfall && (
              <span className="form-error" role="alert">
                {errors.rainfall}
              </span>
            )}
          </div>

          {/* Optional Rainfall mm */}
          <div className="form-field">
            <label htmlFor="rainfallMm" className="form-label">
              <CloudRain size={16} aria-hidden="true" />
              {t.form.rainfallMmLabel}
            </label>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <input
                id="rainfallMm"
                type="number"
                min="0"
                max="5000"
                step="10"
                placeholder={t.form.rainfallMmPlaceholder}
                className={`form-control ${errors.rainfallMm ? 'has-error' : ''}`}
                value={form.rainfallMm}
                onChange={(e) => handleFieldChange('rainfallMm', e.target.value)}
                aria-invalid={Boolean(errors.rainfallMm)}
              />
              {derivedMmCategory && form.rainfall !== derivedMmCategory && (
                <button
                  type="button"
                  className="btn btn-soft btn-sm"
                  onClick={handleApplyMmCategory}
                >
                  Use {derivedMmCategory}
                </button>
              )}
            </div>
            <span className="form-hint">
              Illustrative categories inspired by Indian seasonal rainfall spread (not official
              site-specific IMD forecasts).
              {derivedMmCategory
                ? ` Maps to "${derivedMmCategory}" for ${form.season || 'Kharif'}.`
                : ''}
            </span>
            {errors.rainfallMm && (
              <span className="form-error" role="alert">
                {errors.rainfallMm}
              </span>
            )}
          </div>

          {/* Water Availability (separate from rainfall!) */}
          <div className="form-field full-span">
            <span className="form-label" id="water-group-label">
              <Droplets size={16} aria-hidden="true" />
              {t.form.waterLabel} <span className="required-mark">*</span>
            </span>
            <div
              className="segmented-group"
              role="radiogroup"
              aria-labelledby="water-group-label"
            >
              {WATER_LEVELS.map((level) => (
                <div className="segmented-option" key={level}>
                  <input
                    type="radio"
                    id={`water-${level}`}
                    name="waterAvailability"
                    value={level}
                    checked={form.waterAvailability === level}
                    onChange={(e) =>
                      handleFieldChange('waterAvailability', e.target.value)
                    }
                  />
                  <label htmlFor={`water-${level}`}>
                    {t.common.levels[level] || level}
                  </label>
                </div>
              ))}
            </div>
            <span
              className="form-hint"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Info size={14} style={{ flexShrink: 0 }} />
              {t.form.waterNote}
            </span>
            {errors.waterAvailability && (
              <span className="form-error" role="alert">
                {errors.waterAvailability}
              </span>
            )}
          </div>
        </div>

        <div className="weights-bar" aria-label="Scoring breakdown weights">
          <span className="weight-pill">
            {t.common.soil}: <strong>{SCORING_WEIGHTS.soil} pts</strong>
          </span>
          <span className="weight-pill">
            {t.common.season}: <strong>{SCORING_WEIGHTS.season} pts</strong>
          </span>
          <span className="weight-pill">
            {t.common.rainfall}: <strong>{SCORING_WEIGHTS.rainfall} pts</strong>
          </span>
          <span className="weight-pill">
            {t.common.water}: <strong>{SCORING_WEIGHTS.water} pts</strong>
          </span>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary btn-lg">
            <Sparkles size={18} />
            {t.form.submitBtn}
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleReset}>
            <RotateCcw size={16} />
            {t.form.resetBtn}
          </button>
        </div>
      </form>

      {/* Results Section */}
      {result && (
        <section
          ref={resultsRef}
          className="section-block"
          aria-labelledby="results-heading"
        >
          <div className="section-heading">
            <div>
              <h2 id="results-heading">{t.form.resultsTitle}</h2>
              <p>
                {result.input.soilType} soil · {result.input.season} ·{' '}
                {result.input.rainfall} rainfall
                {result.input.rainfallMm !== null ? ` (${result.input.rainfallMm} mm)` : ''}{' '}
                · {result.input.waterAvailability} irrigation water —{' '}
                <strong>{result.eligibleCount}</strong> eligible of {crops.length} crops (
                {result.excludedCount} excluded).
              </p>
            </div>
          </div>

          {result.rainfallMismatchWarning && (
            <div className="disclaimer-banner" role="status">
              <AlertTriangle size={18} />
              <div>
                <strong>Rainfall Note</strong>
                <span>{result.rainfallMismatchWarning}</span>
              </div>
            </div>
          )}

          {result.recommendations.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">
                <SearchX size={26} />
              </div>
              <h3>{t.form.noResultsTitle}</h3>
              <p>{t.form.noResultsDesc}</p>
              <button type="button" className="btn btn-secondary" onClick={handleReset}>
                <RotateCcw size={16} />
                {t.form.resetBtn}
              </button>
            </div>
          ) : (
            <>
              {result.recommendations.length < 3 && (
                <div className="disclaimer-banner" role="status">
                  <Info size={18} />
                  <div>
                    <span>
                      Only <strong>{result.recommendations.length}</strong> crop
                      {result.recommendations.length > 1 ? 's' : ''} qualified under all
                      essential suitability and water-safety checks for these conditions.
                    </span>
                  </div>
                </div>
              )}

              {/* Top Recommended Cards */}
              <div
                className={
                  result.recommendations.length === 1
                    ? 'grid-2'
                    : result.recommendations.length === 2
                    ? 'grid-2'
                    : 'grid-3'
                }
              >
                {result.recommendations.map((item, idx) => (
                  <article key={item.crop.id} className="card card-hover crop-card">
                    <div className="crop-card-media">
                      <img src={assetUrl(item.crop.image)} alt={item.crop.name} />
                      <span className="crop-card-category">{item.crop.category}</span>
                      <span className="crop-card-rank">Rank #{idx + 1}</span>
                    </div>
                    <div className="crop-card-body">
                      <div>
                        <h3 className="crop-card-title">{item.crop.name}</h3>
                        <div className="crop-card-local">{item.crop.localName}</div>
                      </div>

                      <div className="score-box">
                        <div className="score-header">
                          <span className="score-label">{t.common.scoreLabel}</span>
                          <span className="score-value">{item.totalScore} / 100</span>
                        </div>
                        <div
                          className="progress-track"
                          role="progressbar"
                          aria-valuenow={item.totalScore}
                          aria-valuemin={0}
                          aria-valuemax={100}
                        >
                          <div
                            className="progress-fill"
                            style={{ width: `${item.totalScore}%` }}
                          />
                        </div>
                      </div>

                      <div className="crop-meta-tags">
                        <span className="badge badge-green">
                          {t.common.soil}: {item.breakdown.soil.status}
                        </span>
                        <span className="badge badge-neutral">
                          {t.common.season}: {item.breakdown.season.status}
                        </span>
                        <span className="badge badge-neutral">
                          {t.common.rainfall}: {item.breakdown.rainfall.status}
                        </span>
                        <span
                          className={`badge ${getWaterBadgeClass(
                            item.crop.waterRequirement
                          )}`}
                        >
                          {t.common.water}: {item.crop.waterRequirement}
                        </span>
                      </div>

                      <div>
                        <strong
                          style={{
                            fontSize: '0.82rem',
                            display: 'block',
                            marginBottom: '6px',
                          }}
                        >
                          {t.form.reasonsLabel}
                        </strong>
                        <ul className="reason-list">
                          {item.reasons.map((r, rIdx) => (
                            <li key={rIdx}>
                              <CheckCircle2
                                size={13}
                                style={{
                                  color: 'var(--brand-primary)',
                                  verticalAlign: 'middle',
                                  marginRight: '4px',
                                }}
                              />
                              {r}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <strong
                          style={{
                            fontSize: '0.82rem',
                            display: 'block',
                            marginBottom: '6px',
                          }}
                        >
                          {t.form.considerationsLabel}
                        </strong>
                        <ul className="reason-list">
                          {item.crop.growingConsiderations.slice(0, 2).map((note, nIdx) => (
                            <li key={nIdx}>{note}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="crop-card-footer">
                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                          {item.crop.durationDays}
                        </span>
                        <button
                          type="button"
                          className="btn btn-soft btn-sm"
                          onClick={() => onSelectCrop(item.crop)}
                        >
                          {t.library.viewDetails}
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              {/* Chart & Comparison Table */}
              <div className="grid-2 section-block" style={{ marginTop: '28px' }}>
                <div className="card chart-card">
                  <h3>{t.form.chartTitle}</h3>
                  <div className="chart-container" style={{ height: '240px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartData}
                        layout="vertical"
                        margin={{ top: 8, right: 24, left: 16, bottom: 8 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="var(--border-color)"
                          horizontal={false}
                        />
                        <XAxis
                          type="number"
                          domain={[0, 100]}
                          tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={95}
                          tick={{ fill: 'var(--text-primary)', fontSize: 13, fontWeight: 600 }}
                        />
                        <Tooltip
                          formatter={(value) => [`${value} / 100`, t.common.scoreLabel]}
                          contentStyle={{
                            background: 'var(--bg-surface)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '8px',
                            color: 'var(--text-primary)',
                          }}
                        />
                        <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={32}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="card">
                  <h3 style={{ margin: '0 0 14px', fontSize: '1rem' }}>
                    {t.form.comparisonTitle}
                  </h3>
                  <div className="table-wrap">
                    <table className="data-table" style={{ minWidth: '420px' }}>
                      <thead>
                        <tr>
                          <th>Crop</th>
                          <th>Soil (/35)</th>
                          <th>Season (/30)</th>
                          <th>Rain (/15)</th>
                          <th>Water (/20)</th>
                          <th>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.recommendations.map((item) => (
                          <tr key={item.crop.id}>
                            <td>
                              <strong>{item.crop.name}</strong>
                            </td>
                            <td>{item.breakdown.soil.score}</td>
                            <td>{item.breakdown.season.score}</td>
                            <td>{item.breakdown.rainfall.score}</td>
                            <td>{item.breakdown.water.score}</td>
                            <td>
                              <span className="badge badge-green">
                                {item.totalScore}/100
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p
                    style={{
                      margin: '12px 0 0',
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    Note: Scores are rule-based demonstration suitability scores, not AI
                    accuracy or yield predictions.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Excluded Crops Transparency Panel */}
          {result.excluded.length > 0 && (
            <details className="card excluded-summary">
              <summary>
                View {result.excluded.length} excluded crop
                {result.excluded.length > 1 ? 's' : ''} and essential rule checks
              </summary>
              <div className="table-wrap" style={{ marginTop: '12px' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Crop</th>
                      <th>Water Need</th>
                      <th>Primary Exclusion Reason(s)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.excluded.map(({ crop, reasons }) => (
                      <tr key={crop.id}>
                        <td>
                          <strong>{crop.name}</strong>
                        </td>
                        <td>
                          <span className={`badge ${getWaterBadgeClass(crop.waterRequirement)}`}>
                            {crop.waterRequirement}
                          </span>
                        </td>
                        <td>{reasons.join(' ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </section>
      )}
    </div>
  );
}
