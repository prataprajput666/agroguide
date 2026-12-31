import { useMemo, useState } from 'react';
import { Search, RotateCcw, Droplets, SearchX } from 'lucide-react';
import { SOIL_TYPES, SEASONS, WATER_LEVELS } from '../utils/recommendation';
import { getWaterBadgeClass } from '../utils/badges';
import { assetUrl } from '../utils/assetUrl';

export default function CropLibrary({ crops, onSelectCrop, t }) {
  const [query, setQuery] = useState('');
  const [seasonFilter, setSeasonFilter] = useState('');
  const [soilFilter, setSoilFilter] = useState('');
  const [waterFilter, setWaterFilter] = useState('');

  const filteredCrops = useMemo(() => {
    const q = query.trim().toLowerCase();
    return crops.filter((crop) => {
      const matchesQuery =
        !q ||
        crop.name.toLowerCase().includes(q) ||
        crop.localName.toLowerCase().includes(q) ||
        crop.category.toLowerCase().includes(q) ||
        crop.karnatakaZones.toLowerCase().includes(q);
      const matchesSeason = !seasonFilter || crop.suitableSeasons.includes(seasonFilter);
      const matchesSoil = !soilFilter || crop.suitableSoils.includes(soilFilter);
      const matchesWater = !waterFilter || crop.waterRequirement === waterFilter;
      return matchesQuery && matchesSeason && matchesSoil && matchesWater;
    });
  }, [crops, query, seasonFilter, soilFilter, waterFilter]);

  const hasFilters = Boolean(query || seasonFilter || soilFilter || waterFilter);

  const resetFilters = () => {
    setQuery('');
    setSeasonFilter('');
    setSoilFilter('');
    setWaterFilter('');
  };

  return (
    <div>
      <div className="page-header">
        <h1>{t.library.pageTitle}</h1>
        <p>{t.library.pageSubtitle}</p>
      </div>

      {/* Search & Filters */}
      <div className="card" style={{ marginBottom: '22px' }}>
        <div className="filter-bar" style={{ marginBottom: 0 }}>
          <div className="form-field">
            <label htmlFor="crop-search" className="form-label">
              Search
            </label>
            <div className="search-input-wrap">
              <Search size={16} aria-hidden="true" />
              <input
                id="crop-search"
                type="search"
                className="form-control"
                placeholder={t.library.searchPlaceholder}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="filter-season" className="form-label">
              {t.common.season}
            </label>
            <select
              id="filter-season"
              className="form-control"
              value={seasonFilter}
              onChange={(e) => setSeasonFilter(e.target.value)}
            >
              <option value="">{t.library.allSeasons}</option>
              {SEASONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="filter-soil" className="form-label">
              {t.common.soil}
            </label>
            <select
              id="filter-soil"
              className="form-control"
              value={soilFilter}
              onChange={(e) => setSoilFilter(e.target.value)}
            >
              <option value="">{t.library.allSoils}</option>
              {SOIL_TYPES.map((s) => (
                <option key={s} value={s}>
                  {t.common.soils[s] || `${s} soil`}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="filter-water" className="form-label">
              {t.common.water}
            </label>
            <select
              id="filter-water"
              className="form-control"
              value={waterFilter}
              onChange={(e) => setWaterFilter(e.target.value)}
            >
              <option value="">{t.library.allWater}</option>
              {WATER_LEVELS.map((w) => (
                <option key={w} value={w}>
                  {t.common.levels[w] || w}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={resetFilters}
            disabled={!hasFilters}
            style={{ opacity: hasFilters ? 1 : 0.55 }}
          >
            <RotateCcw size={15} />
            {t.library.resetFilters}
          </button>
        </div>

        <div
          style={{
            marginTop: '12px',
            fontSize: '0.84rem',
            color: 'var(--text-muted)',
          }}
        >
          {t.library.showing} <strong>{filteredCrops.length}</strong> {t.library.of}{' '}
          <strong>{crops.length}</strong> {t.library.crops}
        </div>
      </div>

      {/* Results Grid */}
      {filteredCrops.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <SearchX size={26} />
          </div>
          <h3>{t.library.emptyTitle}</h3>
          <p>{t.library.emptyDesc}</p>
          <button type="button" className="btn btn-secondary" onClick={resetFilters}>
            <RotateCcw size={16} />
            {t.library.resetFilters}
          </button>
        </div>
      ) : (
        <div className="grid-3">
          {filteredCrops.map((crop) => (
            <article key={crop.id} className="card card-hover crop-card">
              <div className="crop-card-media">
                <img src={assetUrl(crop.image)} alt={crop.name} loading="lazy" />
                <span className="crop-card-category">{crop.category}</span>
              </div>
              <div className="crop-card-body">
                <div>
                  <h2 className="crop-card-title">{crop.name}</h2>
                  <div className="crop-card-local">{crop.localName}</div>
                </div>
                <p className="crop-card-desc">{crop.description}</p>
                <div className="crop-meta-tags">
                  <span className={`badge ${getWaterBadgeClass(crop.waterRequirement)}`}>
                    <Droplets size={12} />
                    {crop.waterRequirement}
                  </span>
                  {crop.suitableSeasons.map((season) => (
                    <span key={season} className="badge badge-neutral">
                      {season}
                    </span>
                  ))}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <strong>{t.common.soil}:</strong> {crop.suitableSoils.join(', ')}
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
      )}
    </div>
  );
}
