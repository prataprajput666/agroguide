/**
 * AgroGuide Rule-Based Crop Recommendation Engine
 *
 * Academic Demonstration Scoring Weights (Total: 100 points):
 * - Soil suitability:     35 points
 * - Season compatibility: 30 points
 * - Rainfall suitability: 15 points
 * - Water availability:   20 points
 *
 * Note: The displayed score is a rule-based suitability score for educational
 * exploration — NOT AI accuracy, yield probability, or guaranteed crop success.
 */

export const SCORING_WEIGHTS = {
  soil: 35,
  season: 30,
  rainfall: 15,
  water: 20,
};

export const SOIL_TYPES = [
  'Black',
  'Red',
  'Alluvial',
  'Sandy',
  'Clay',
  'Loamy',
  'Laterite',
];

export const SEASONS = ['Kharif', 'Rabi', 'Zaid'];

export const RAINFALL_LEVELS = ['Low', 'Moderate', 'High'];

export const WATER_LEVELS = ['Low', 'Moderate', 'High'];

/**
 * Demonstration seasonal rainfall category ranges (in mm).
 * Documented clearly as illustrative regional planning categories inspired by
 * broad Indian seasonal rainfall patterns (IMD season windows + Karnataka dry-to-coastal spread).
 */
export const RAINFALL_MM_GUIDELINES = {
  Kharif: {
    Low: { max: 499, label: '< 500 mm (Deficient / Dry-zone Kharif)' },
    Moderate: { min: 500, max: 900, label: '500–900 mm (Typical interior Kharif)' },
    High: { min: 901, label: '> 900 mm (Heavy monsoon / Malnad & coastal)' },
  },
  Rabi: {
    Low: { max: 200, label: '≤ 200 mm (Typical dry post-monsoon Rabi)' },
    Moderate: { min: 201, max: 400, label: '201–400 mm (Above-average NE monsoon)' },
    High: { min: 401, label: '> 400 mm (Wet / coastal post-monsoon)' },
  },
  Zaid: {
    Low: { max: 150, label: '≤ 150 mm (Typical dry summer window)' },
    Moderate: { min: 151, max: 350, label: '151–350 mm (Pre-monsoon showers)' },
    High: { min: 351, label: '> 350 mm (Unusually wet summer)' },
  },
};

export const WATER_RANK = {
  Low: 1,
  Moderate: 2,
  High: 3,
};

export const RAINFALL_RANK = {
  Low: 1,
  Moderate: 2,
  High: 3,
};

/**
 * Derive a demonstration rainfall category from seasonal rainfall in mm.
 */
export function categorizeRainfallMm(rainfallMm, season = 'Kharif') {
  const value = Number(rainfallMm);
  if (!Number.isFinite(value) || value < 0) return null;
  const guide = RAINFALL_MM_GUIDELINES[season] || RAINFALL_MM_GUIDELINES.Kharif;
  if (value <= guide.Low.max) return 'Low';
  if (value <= guide.Moderate.max) return 'Moderate';
  return 'High';
}

/**
 * Evaluate soil suitability (0 or 35 pts, or partial if unavailable—strict exclusion when incompatible).
 * First soil in crop.suitableSoils gets full 35 pts; other listed suitable soils also score strongly
 * (35 for primary/secondary top matches, 30 for later listed matches to reflect nuanced preference while staying transparent).
 */
function scoreSoil(crop, soilType) {
  const index = crop.suitableSoils.indexOf(soilType);
  if (index === -1) {
    return {
      compatible: false,
      score: 0,
      status: 'Incompatible',
      reason: `${soilType} soil is outside ${crop.name}'s listed suitable soils (${crop.suitableSoils.join(', ')}).`,
    };
  }
  const score = index <= 1 ? SCORING_WEIGHTS.soil : 30;
  return {
    compatible: true,
    score,
    status: index === 0 ? 'Optimal Match' : index === 1 ? 'Strong Match' : 'Suitable',
    reason:
      index === 0
        ? `${soilType} soil is a primary preferred soil type for ${crop.name}.`
        : `${soilType} soil is listed among ${crop.name}'s suitable soils (${crop.suitableSoils.join(', ')}).`,
  };
}

/**
 * Evaluate season compatibility (essential condition: must be in suitableSeasons).
 */
function scoreSeason(crop, season) {
  const index = crop.suitableSeasons.indexOf(season);
  if (index === -1) {
    return {
      compatible: false,
      score: 0,
      status: 'Incompatible',
      reason: `${crop.name} is not typically grown during the ${season} season (suitable: ${crop.suitableSeasons.join(', ')}).`,
    };
  }
  const score = index === 0 ? SCORING_WEIGHTS.season : 26;
  return {
    compatible: true,
    score,
    status: index === 0 ? 'Primary Season' : 'Supported Season',
    reason:
      index === 0
        ? `${season} is a primary growing season for ${crop.name}.`
        : `${crop.name} can also be cultivated in the ${season} season with suitable management.`,
  };
}

/**
 * Evaluate rainfall suitability (15 pts max).
 * Adjacent rainfall category earns partial points (9 pts) unless crop strongly dislikes excess/deficit.
 */
function scoreRainfall(crop, rainfallLevel, rainfallMm) {
  const index = crop.rainfallPreferences.indexOf(rainfallLevel);
  const mmNote =
    rainfallMm !== '' && rainfallMm !== null && rainfallMm !== undefined
      ? ` (~${Number(rainfallMm)} mm entered)`
      : '';

  if (index === 0) {
    return {
      compatible: true,
      score: SCORING_WEIGHTS.rainfall,
      status: 'Optimal Match',
      reason: `${rainfallLevel} rainfall${mmNote} aligns closely with ${crop.name}'s preferred rainfall pattern.`,
    };
  }
  if (index > 0) {
    return {
      compatible: true,
      score: 12,
      status: 'Suitable',
      reason: `${rainfallLevel} rainfall${mmNote} is within ${crop.name}'s acceptable rainfall preferences (${crop.rainfallPreferences.join(', ')}).`,
    };
  }

  // Not directly listed: allow 1-step adjacent rainfall as partial score with advisory,
  // unless it is extreme mismatch (e.g., Low vs High)
  const userRank = RAINFALL_RANK[rainfallLevel];
  const minDiff = Math.min(
    ...crop.rainfallPreferences.map((pref) => Math.abs(RAINFALL_RANK[pref] - userRank))
  );

  if (minDiff === 1) {
    return {
      compatible: true,
      score: 6,
      status: 'Manageable (Partial)',
      reason: `${rainfallLevel} rainfall${mmNote} differs slightly from ${crop.name}'s listed preferences (${crop.rainfallPreferences.join(', ')}); moisture management or drainage is advised.`,
    };
  }

  return {
    compatible: false,
    score: 0,
    status: 'Incompatible',
    reason: `${rainfallLevel} rainfall${mmNote} is far from ${crop.name}'s preferred range (${crop.rainfallPreferences.join(', ')}).`,
  };
}

/**
 * Evaluate water availability separately from rainfall (20 pts max).
 * STRICT RULE: Never recommend high-water-requirement crops when available water is inadequate (Low or Moderate).
 */
function scoreWater(crop, waterAvailability) {
  const needRank = WATER_RANK[crop.waterRequirement];
  const availRank = WATER_RANK[waterAvailability];

  // Essential safety exclusion: High water crops require High water availability
  if (crop.waterRequirement === 'High' && waterAvailability !== 'High') {
    return {
      compatible: false,
      score: 0,
      status: 'Inadequate Water',
      reason: `${crop.name} has a High irrigation/water requirement (${crop.waterRequirementMm}) and is excluded because available water is ${waterAvailability}.`,
    };
  }

  // Also exclude Moderate water crops when water availability is Low (water deficit risk)
  if (crop.waterRequirement === 'Moderate' && waterAvailability === 'Low') {
    return {
      compatible: false,
      score: 0,
      status: 'Inadequate Water',
      reason: `${crop.name} has a Moderate water requirement (${crop.waterRequirementMm}), which may face stress with Low available irrigation water.`,
    };
  }

  if (needRank === availRank) {
    return {
      compatible: true,
      score: SCORING_WEIGHTS.water,
      status: 'Optimal Match',
      reason: `${waterAvailability} irrigation water availability matches ${crop.name}'s ${crop.waterRequirement.toLowerCase()} water requirement.`,
    };
  }

  // Available water exceeds crop requirement (sustainable / low stress)
  if (availRank > needRank) {
    const score = availRank - needRank === 1 ? 18 : 16;
    return {
      compatible: true,
      score,
      status: 'Sufficient Water',
      reason: `${waterAvailability} water availability comfortably covers ${crop.name}'s ${crop.waterRequirement.toLowerCase()} water demand (avoid over-irrigation).`,
    };
  }

  return {
    compatible: false,
    score: 0,
    status: 'Incompatible',
    reason: `Available water (${waterAvailability}) is insufficient for ${crop.name}'s ${crop.waterRequirement.toLowerCase()} water requirement.`,
  };
}

/**
 * Main rule-based recommendation function.
 * Validates inputs, excludes crops violating essential conditions, scores remaining crops out of 100,
 * sorts descending by rule-based suitability score (tie-break alphabetically), and returns top 3.
 */
export function recommendCrops(crops, input) {
  const { soilType, season, rainfall, waterAvailability, rainfallMm = '' } = input || {};

  const errors = {};
  if (!soilType || !SOIL_TYPES.includes(soilType)) {
    errors.soilType = 'Please select a valid soil type.';
  }
  if (!season || !SEASONS.includes(season)) {
    errors.season = 'Please select a valid growing season.';
  }
  if (!rainfall || !RAINFALL_LEVELS.includes(rainfall)) {
    errors.rainfall = 'Please select a rainfall category.';
  }
  if (!waterAvailability || !WATER_LEVELS.includes(waterAvailability)) {
    errors.waterAvailability = 'Please select irrigation water availability.';
  }

  let rainfallMismatchWarning = null;
  if (rainfallMm !== '' && rainfallMm !== null && rainfallMm !== undefined) {
    const mm = Number(rainfallMm);
    if (!Number.isFinite(mm) || mm < 0 || mm > 5000) {
      errors.rainfallMm = 'Seasonal rainfall must be a number between 0 and 5000 mm.';
    } else if (season && rainfall) {
      const derived = categorizeRainfallMm(mm, season);
      if (derived && derived !== rainfall) {
        rainfallMismatchWarning = `Entered rainfall (${mm} mm) maps to "${derived}" under our demonstration ${season} guidelines, while you selected "${rainfall}". Your selected category was used for scoring.`;
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors, recommendations: [], eligibleCount: 0, excluded: [] };
  }

  const eligible = [];
  const excluded = [];

  for (const crop of crops) {
    const soilEval = scoreSoil(crop, soilType);
    const seasonEval = scoreSeason(crop, season);
    const rainfallEval = scoreRainfall(crop, rainfall, rainfallMm);
    const waterEval = scoreWater(crop, waterAvailability);

    const isEligible =
      soilEval.compatible &&
      seasonEval.compatible &&
      rainfallEval.compatible &&
      waterEval.compatible;

    if (!isEligible) {
      const exclusionReasons = [soilEval, seasonEval, rainfallEval, waterEval]
        .filter((e) => !e.compatible)
        .map((e) => e.reason);
      excluded.push({ crop, reasons: exclusionReasons });
      continue;
    }

    const totalScore =
      soilEval.score + seasonEval.score + rainfallEval.score + waterEval.score;

    const reasons = [
      soilEval.reason,
      seasonEval.reason,
      rainfallEval.reason,
      waterEval.reason,
    ];

    eligible.push({
      crop,
      totalScore,
      breakdown: {
        soil: soilEval,
        season: seasonEval,
        rainfall: rainfallEval,
        water: waterEval,
      },
      reasons,
    });
  }

  eligible.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    return a.crop.name.localeCompare(b.crop.name);
  });

  return {
    valid: true,
    errors: {},
    rainfallMismatchWarning,
    input: {
      soilType,
      season,
      rainfall,
      waterAvailability,
      rainfallMm: rainfallMm === '' ? null : Number(rainfallMm),
    },
    recommendations: eligible.slice(0, 3),
    allEligible: eligible,
    eligibleCount: eligible.length,
    excludedCount: excluded.length,
    excluded,
  };
}
