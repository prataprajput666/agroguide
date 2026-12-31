# AgroGuide – Smart Crop Recommendation System

> **"Smart Crop Decisions for a Better Harvest."**

**Live Site (Vercel Production):** https://agroguide-mocha.vercel.app  
**Live Mirror (GitHub Pages):** https://prataprajput666.github.io/agroguide/  
**Repository:** https://github.com/prataprajput666/agroguide

AgroGuide is an offline-ready, rule-based agricultural decision-support prototype built with React and Vite. It helps students, researchers, and curious users explore potentially suitable crops for Indian agricultural conditions — with special focus on Karnataka’s diverse agro-climatic zones — using transparent scoring weights, documented crop references, and zero paid APIs or external AI services.

> **Responsible Use Notice:** AgroGuide is an **academic decision-support prototype**. The displayed suitability score is a transparent rule-based score — **not** AI accuracy, yield probability, or a guarantee of crop success. Real-world crop selection depends on soil testing, local climate, pest pressure, market demand, and site-specific water conditions. Always consult a qualified agricultural officer or local Krishi Vigyan Kendra (KVK) before making farming decisions.

---

## 1. Problem Statement & Objectives

Choosing a suitable crop requires balancing soil characteristics, seasonal weather windows, rainfall patterns, and independent irrigation availability. Many smallholders and students lack a simple, transparent tool to explore how these factors interact.

**Objectives:**
- Provide a clean, accessible, responsive web interface for exploring crop suitability.
- Model 20 major Indian and Karnataka crops in a structured local JSON dataset.
- Evaluate crops with an explainable, rule-based scoring engine (100 points total).
- Enforce safety exclusions — never recommending high-water-requirement crops when irrigation water is inadequate.
- Keep all data, analytics, history, and exports 100% local in the browser.

---

## 2. Features

- **Landing Page (`Home`)**: AgroGuide branding, hero banner, project introduction, transparent explanation of the 35/30/15/20 scoring system, popular Karnataka crop cards, and About Project section.
- **Crop Recommendation Engine (`Recommendation`)**: Validated form covering 7 soil types, 3 seasons (`Kharif`, `Rabi`, `Zaid`), rainfall category plus optional rainfall in mm, and separate irrigation water availability. Displays top 3 eligible crops (handles `<3` and `0` matches cleanly), plain-language reasons, growing considerations, side-by-side score breakdown table, horizontal Recharts bar chart, and an expandable excluded-crops transparency panel.
- **Crop Information Library (`CropLibrary`)**: Instant search (by crop name, Kannada/local name, category, or Karnataka region) and filters by season, soil type, and water requirement. Opens a rich detail modal for every crop matching the underlying JSON dataset.
- **Analytics Dashboard (`Dashboard`)**: Live KPIs and Recharts visualizations computed solely from actual LocalStorage history — total recommendations, most frequently recommended crop, average top score, soil type distribution pie chart, recommended crop bar chart, and suitability score trend line chart. Includes clean empty states.
- **Recommendation History (`History`)**: Persists automatically in LocalStorage with safe recovery if storage data is corrupted. Supports individual deletion, clear-all with confirmation, and UTF-8 CSV export (Excel-friendly on Windows & macOS).
- **Theme & Language Support**: Full Light and Dark modes plus English (default), Kannada (ಕನ್ನಡ), and Hindi (हिन्दी) interface translations.
- **Accessibility & Reliability**: Keyboard-navigable forms and navigation, skip link, ARIA labels, error boundary to prevent blank screens, and mobile-responsive sidebar layout.

---

## 3. Technology Stack

- **Frontend:** React 19, Vite, HTML5, CSS3, JavaScript (ES modules)
- **Icons:** Lucide React (`lucide-react`)
- **Visual Analytics:** Recharts (`recharts`)
- **Data & Persistence:** Local JSON dataset (`src/data/crops.json`) + Browser `localStorage`
- **Strict Constraints Satisfied:** No paid APIs, no API keys, no external AI services, no mandatory backend, works offline after `npm install`, compatible with Windows and macOS.

---

## 4. Folder Structure

```text
agroguide/
├── public/
│   └── images/
│       ├── hero-farm.jpg
│       ├── about-karnataka.jpg
│       └── crops/                # 11 editorial photos + 9 bespoke botanical SVGs
├── src/
│   ├── components/
│   │   ├── CropDetailModal.jsx
│   │   ├── DisclaimerBanner.jsx
│   │   ├── ErrorBoundary.jsx
│   │   └── Logo.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Recommendation.jsx
│   │   ├── CropLibrary.jsx
│   │   ├── Dashboard.jsx
│   │   └── History.jsx
│   ├── data/
│   │   └── crops.json            # 20 structured crop entries
│   ├── utils/
│   │   ├── recommendation.js     # Rule-based scoring & exclusion engine
│   │   ├── storage.js            # Safe LocalStorage helpers
│   │   ├── csv.js                # UTF-8 CSV export helper
│   │   └── i18n.js               # English, Kannada & Hindi translations
│   ├── styles/
│   │   └── theme.css             # Light/dark theme & responsive layout
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

---

## 5. Recommendation Algorithm

Every crop in `crops.json` is evaluated against the user’s inputs using **demonstration scoring weights (100 points total)**:

| Parameter | Weight | Rule Summary |
| :--- | :---: | :--- |
| Soil suitability | **35 pts** | Primary/secondary listed soil: 35 pts; other listed suitable soils: 30 pts; unlisted: **excluded** |
| Season compatibility | **30 pts** | Primary listed season: 30 pts; secondary supported season: 26 pts; unlisted: **excluded** |
| Rainfall suitability | **15 pts** | Primary preference: 15 pts; secondary listed preference: 12 pts; adjacent category: 6 pts (advisory); opposite extreme: **excluded** |
| Water availability | **20 pts** | Exact match: 20 pts; abundant water: 16–18 pts; **High-water crop with Low/Moderate water, or Moderate-water crop with Low water: excluded** |

### Optional Seasonal Rainfall (mm) Demonstration Bands
The optional seasonal rainfall field maps to illustrative planning bands inspired by broad Indian seasonal rainfall patterns (not site-specific IMD forecasts):

- **Kharif (Jun–Oct):** Low `< 500 mm` · Moderate `500–900 mm` · High `> 900 mm`
- **Rabi (Oct–Mar):** Low `≤ 200 mm` · Moderate `201–400 mm` · High `> 400 mm`
- **Zaid (Mar–Jun):** Low `≤ 150 mm` · Moderate `151–350 mm` · High `> 350 mm`

Eligible crops are sorted descending by total rule-based suitability score (alphabetical tie-break), and the top **3** crops are displayed. When fewer than three qualify, only the qualifying crops are shown. When zero crops qualify, an informative message and excluded-crop summary explain why.

---

## 6. Dataset Structure & Sources

`src/data/crops.json` contains **20 crops**: Rice, Wheat, Maize, Cotton, Sugarcane, Jowar, Bajra, Ragi, Groundnut, Soybean, Tur Dal, Green Gram, Black Gram, Chickpea, Sunflower, Mustard, Potato, Tomato, Onion, and Watermelon.

Each record includes: `id`, `name`, `localName`, `category`, `image`, `suitableSoils`, `suitableSeasons`, `rainfallPreferences`, `rainfallRangeMm`, `waterRequirement`, `waterRequirementMm`, `durationDays`, `karnatakaZones`, `description`, `growingConsiderations`, `dataLabel`, and `reference`.

General suitability ranges are guided by public agricultural extension references (including ICAR institutes, TNAU Agritech Portal, UAS Bangalore / UAS Raichur general advisories, and Vikaspedia), clearly labeled as *reference-guided academic demonstration data*. No invented yield figures or profit guarantees are used.

---

## 7. Installation & Running Locally

### Prerequisites
- Node.js (v18+ recommended) and npm

### Steps
```bash
cd agroguide
npm install
npm run dev
```

Open the local URL printed by Vite (default):
```text
http://localhost:5173
```

### Production Build
```bash
npm run build
npm run preview
```

---

## 8. Testing Procedures

Core logic verification can cover:
1. Valid recommendation input and top-3 sorting.
2. Missing required fields validation.
3. All 7 soil types, 3 seasons (`Kharif`, `Rabi`, `Zaid`), 3 rainfall categories, and 3 water levels.
4. Water-safety exclusion (ensuring Rice and Sugarcane never appear under Low or Moderate water).
5. Zero-match scenario (e.g., `Laterite` soil + `Rabi` + `Low` rainfall + `Low` water).
6. Score arithmetic accuracy (`soil + season + rainfall + water === totalScore`).
7. Crop library search and multi-filter combinations.
8. LocalStorage persistence after refresh and safe recovery from corrupted JSON.
9. CSV export generation with proper header columns and escaping.
10. Responsive mobile/desktop layouts, keyboard navigation, and dark mode toggle.

---

## 9. Limitations

- Does not include real-time weather feeds, satellite soil moisture, soil pH/NPK lab values, pest outbreak alerts, or local market prices.
- Scoring weights and rainfall mm bands are illustrative academic demonstration rules, not statistically validated yield models.
- Covers 20 major crops rather than horticultural, plantation, or specialty varieties unique to Malnad/coastal belts.

---

## 10. Future Scope

- Integrate optional user-entered soil test metrics (pH, N, P, K, organic carbon).
- Expand dataset with district-level Karnataka agro-climatic zone profiles (10 zones) and intercropping suggestions.
- Add downloadable PDF summary reports for individual recommendation runs.
- Support Progressive Web App (PWA) installability for offline field-use on mobile devices.
