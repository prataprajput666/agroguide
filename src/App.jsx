import { useEffect, useState, useCallback } from 'react';
import {
  Home as HomeIcon,
  Sparkles,
  BookOpen,
  LayoutDashboard,
  History as HistoryIcon,
  Sun,
  Moon,
  Menu,
  X,
  Globe,
  CheckCircle2,
} from 'lucide-react';
import cropsData from './data/crops.json';
import Home from './pages/Home';
import Recommendation from './pages/Recommendation';
import CropLibrary from './pages/CropLibrary';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import Logo from './components/Logo';
import CropDetailModal from './components/CropDetailModal';
import {
  HISTORY_STORAGE_KEY,
  THEME_STORAGE_KEY,
  LANG_STORAGE_KEY,
  loadHistory,
  saveHistory,
  createHistoryEntry,
  loadPreference,
  savePreference,
} from './utils/storage';
import { LANGUAGES, TRANSLATIONS } from './utils/i18n';

const VALID_PAGES = ['home', 'recommend', 'library', 'dashboard', 'history'];

function getPageFromHash() {
  const hash = window.location.hash.replace('#', '').trim().toLowerCase();
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState(getPageFromHash);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [toast, setToast] = useState(null);

  const [theme, setTheme] = useState(() =>
    loadPreference(THEME_STORAGE_KEY, 'light', ['light', 'dark'])
  );
  const [language, setLanguage] = useState(() =>
    loadPreference(LANG_STORAGE_KEY, 'en', ['en', 'kn', 'hi'])
  );

  const [historyState, setHistoryState] = useState(() => loadHistory());

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    savePreference(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
    savePreference(LANG_STORAGE_KEY, language);
  }, [language]);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  const handleNavigate = useCallback((page) => {
    const target = VALID_PAGES.includes(page) ? page : 'home';
    setActivePage(target);
    window.location.hash = target;
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRecordSaved = useCallback(
    (result) => {
      const entry = createHistoryEntry(result);
      setHistoryState((prev) => {
        const updated = [entry, ...prev.records];
        saveHistory(updated);
        return { records: updated, recovered: prev.recovered };
      });
      showToast('Recommendation saved to local history.');
    },
    [showToast]
  );

  const handleDeleteItem = useCallback(
    (id) => {
      setHistoryState((prev) => {
        const updated = prev.records.filter((r) => r.id !== id);
        saveHistory(updated);
        return { records: updated, recovered: prev.recovered };
      });
      showToast('History record deleted.');
    },
    [showToast]
  );

  const handleClearAll = useCallback(() => {
    saveHistory([]);
    setHistoryState({ records: [], recovered: false });
    try {
      window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify([]));
    } catch {
      // Ignore storage errors
    }
    showToast('All recommendation history cleared.');
  }, [showToast]);

  const navItems = [
    { id: 'home', label: t.nav.home, icon: HomeIcon },
    { id: 'recommend', label: t.nav.recommend, icon: Sparkles },
    { id: 'library', label: t.nav.library, icon: BookOpen },
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'history', label: t.nav.history, icon: HistoryIcon },
  ];

  const activeNavLabel = navItems.find((item) => item.id === activePage)?.label || t.brandName;

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Mobile Sidebar Backdrop */}
      <div
        className={`sidebar-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Sidebar Navigation */}
      <aside
        className={`sidebar ${mobileOpen ? 'open' : ''}`}
        aria-label="Primary Navigation"
      >
        <div className="sidebar-header">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              color: 'inherit',
              cursor: 'pointer',
              textAlign: 'left',
            }}
            aria-label="AgroGuide Home"
          >
            <Logo />
          </button>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setMobileOpen(false)}
            aria-label={t.controls.closeMenu}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              className={`nav-item ${activePage === id ? 'active' : ''}`}
              aria-current={activePage === id ? 'page' : undefined}
              onClick={() => handleNavigate(id)}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{label}</span>
              {id === 'history' && historyState.records.length > 0 && (
                <span
                  style={{
                    marginLeft: 'auto',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '2px 7px',
                    borderRadius: '999px',
                    background: 'rgba(164, 214, 134, 0.24)',
                    color: '#dff7cf',
                  }}
                >
                  {historyState.records.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-note">
            <strong style={{ color: '#e1f2d9', display: 'block', marginBottom: '3px' }}>
              Offline-Ready Prototype
            </strong>
            Runs locally with JSON crop data &amp; LocalStorage. Consult a local KVK or
            agricultural officer before real farming decisions.
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label={t.controls.menu}
              aria-expanded={mobileOpen}
            >
              <Menu size={20} />
            </button>
            <span className="topbar-title">{activeNavLabel}</span>
          </div>

          <div className="topbar-actions">
            <div className="lang-switcher">
              <Globe size={15} aria-hidden="true" />
              <label
                htmlFor="language-select"
                className="lang-label-hide"
                style={{ fontSize: '0.8rem', fontWeight: 500 }}
              >
                {t.controls.language}
              </label>
              <select
                id="language-select"
                className="lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                aria-label={t.controls.language}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn btn-icon"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? t.controls.darkMode : t.controls.lightMode}
              title={theme === 'light' ? t.controls.darkMode : t.controls.lightMode}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </header>

        <main id="main-content" className="page-content" tabIndex={-1}>
          {activePage === 'home' && (
            <Home
              crops={cropsData}
              onNavigate={handleNavigate}
              onSelectCrop={setSelectedCrop}
              t={t}
            />
          )}
          {activePage === 'recommend' && (
            <Recommendation
              crops={cropsData}
              onRecordSaved={handleRecordSaved}
              onSelectCrop={setSelectedCrop}
              t={t}
            />
          )}
          {activePage === 'library' && (
            <CropLibrary crops={cropsData} onSelectCrop={setSelectedCrop} t={t} />
          )}
          {activePage === 'dashboard' && (
            <Dashboard
              history={historyState.records}
              crops={cropsData}
              onNavigate={handleNavigate}
              t={t}
            />
          )}
          {activePage === 'history' && (
            <History
              history={historyState.records}
              storageRecovered={historyState.recovered}
              onDeleteItem={handleDeleteItem}
              onClearAll={handleClearAll}
              onNavigate={handleNavigate}
              onNotify={showToast}
              t={t}
            />
          )}
        </main>

        <footer className="app-footer">
          <div className="app-footer-inner">
            <span>
              <strong>AgroGuide</strong> — {t.tagline}
            </span>
            <span>
              Academic decision-support prototype · Local JSON dataset ({cropsData.length}{' '}
              crops) · No paid APIs
            </span>
          </div>
        </footer>
      </div>

      {/* Crop Details Modal */}
      {selectedCrop && (
        <CropDetailModal
          crop={selectedCrop}
          onClose={() => setSelectedCrop(null)}
          t={t}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} style={{ color: '#9fe0a9' }} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
