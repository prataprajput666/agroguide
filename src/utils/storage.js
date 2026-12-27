/**
 * Safe LocalStorage helpers for AgroGuide recommendation history, theme, and language.
 * Gracefully handles corrupted, invalid, or missing LocalStorage entries without crashing.
 */

export const HISTORY_STORAGE_KEY = 'agroguide_history_v1';
export const THEME_STORAGE_KEY = 'agroguide_theme_v1';
export const LANG_STORAGE_KEY = 'agroguide_lang_v1';

function isValidHistoryItem(item) {
  if (!item || typeof item !== 'object') return false;
  if (typeof item.id !== 'string' || !item.id) return false;
  if (typeof item.timestamp !== 'string' || Number.isNaN(Date.parse(item.timestamp))) return false;
  if (typeof item.soilType !== 'string' || typeof item.season !== 'string') return false;
  if (typeof item.rainfall !== 'string' || typeof item.waterAvailability !== 'string') return false;
  if (!Array.isArray(item.recommendations)) return false;

  return item.recommendations.every(
    (rec) =>
      rec &&
      typeof rec === 'object' &&
      typeof rec.cropId === 'string' &&
      typeof rec.cropName === 'string' &&
      typeof rec.score === 'number' &&
      Number.isFinite(rec.score)
  );
}

/**
 * Load history safely from LocalStorage.
 * Returns { records, recovered } where recovered is true if corrupted data was ignored/cleared.
 */
export function loadHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return { records: [], recovered: false };

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { records: [], recovered: true };
    }

    const valid = parsed.filter(isValidHistoryItem);
    const recovered = valid.length !== parsed.length;
    if (recovered) {
      saveHistory(valid);
    }
    return { records: valid, recovered };
  } catch {
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage removal errors (e.g., restricted environments)
    }
    return { records: [], recovered: true };
  }
}

export function saveHistory(records) {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}

export function createHistoryEntry(result) {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `rec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  return {
    id,
    timestamp: new Date().toISOString(),
    soilType: result.input.soilType,
    season: result.input.season,
    rainfall: result.input.rainfall,
    rainfallMm: result.input.rainfallMm,
    waterAvailability: result.input.waterAvailability,
    eligibleCount: result.eligibleCount,
    recommendations: result.recommendations.map((item) => ({
      cropId: item.crop.id,
      cropName: item.crop.name,
      score: item.totalScore,
    })),
  };
}

export function loadPreference(key, fallback, allowedValues) {
  try {
    const val = window.localStorage.getItem(key);
    if (!val) return fallback;
    if (allowedValues && !allowedValues.includes(val)) return fallback;
    return val;
  } catch {
    return fallback;
  }
}

export function savePreference(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage write errors
  }
}
