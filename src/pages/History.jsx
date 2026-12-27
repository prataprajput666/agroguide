import { useState } from 'react';
import {
  Download,
  Trash2,
  History as HistoryIcon,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import { downloadHistoryCsv } from '../utils/csv';

export default function History({
  history,
  storageRecovered,
  onDeleteItem,
  onClearAll,
  onNavigate,
  onNotify,
  t,
}) {
  const [confirmClear, setConfirmClear] = useState(false);

  const handleExport = () => {
    if (history.length === 0) return;
    downloadHistoryCsv(history);
    onNotify(`Exported ${history.length} record${history.length > 1 ? 's' : ''} to CSV.`);
  };

  const handleConfirmClear = () => {
    onClearAll();
    setConfirmClear(false);
  };

  return (
    <div>
      <div className="page-header">
        <h1>{t.history.pageTitle}</h1>
        <p>{t.history.pageSubtitle}</p>
      </div>

      {storageRecovered && (
        <div className="disclaimer-banner" role="status">
          <AlertTriangle size={18} />
          <div>
            <strong>LocalStorage Recovery Notice</strong>
            <span>
              Corrupted or unrecognized history entries were safely skipped so AgroGuide
              could continue running without errors.
            </span>
          </div>
        </div>
      )}

      {/* Action Toolbar */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '18px',
        }}
      >
        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <strong>{history.length}</strong> saved record{history.length === 1 ? '' : 's'}
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleExport}
            disabled={history.length === 0}
            style={{ opacity: history.length === 0 ? 0.55 : 1 }}
          >
            <Download size={16} />
            {t.history.exportCsv}
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setConfirmClear(true)}
            disabled={history.length === 0}
            style={{ opacity: history.length === 0 ? 0.55 : 1 }}
          >
            <Trash2 size={16} />
            {t.history.clearAll}
          </button>
        </div>
      </div>

      {/* Confirmation Bar */}
      {confirmClear && (
        <div className="confirm-bar" role="alertdialog" aria-label={t.history.confirmClear}>
          <span>{t.history.confirmClear}</span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirmClear(false)}
            >
              {t.history.cancel}
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleConfirmClear}
            >
              {t.history.confirm}
            </button>
          </div>
        </div>
      )}

      {/* History List or Empty State */}
      {history.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <HistoryIcon size={26} />
          </div>
          <h3>{t.history.emptyTitle}</h3>
          <p>{t.history.emptyDesc}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('recommend')}
          >
            {t.home.startBtn}
            <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Soil Type</th>
                  <th>Season</th>
                  <th>Rainfall</th>
                  <th>Water</th>
                  <th>Recommended Crops &amp; Scores</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry) => (
                  <tr key={entry.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {new Date(entry.timestamp).toLocaleString('en-IN')}
                    </td>
                    <td>{entry.soilType}</td>
                    <td>{entry.season}</td>
                    <td>
                      {entry.rainfall}
                      {entry.rainfallMm !== null && entry.rainfallMm !== undefined
                        ? ` (${entry.rainfallMm} mm)`
                        : ''}
                    </td>
                    <td>{entry.waterAvailability}</td>
                    <td>
                      {entry.recommendations.length === 0 ? (
                        <span className="badge badge-neutral">No suitable crop</span>
                      ) : (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {entry.recommendations.map((rec) => (
                            <span key={rec.cropId} className="badge badge-green">
                              {rec.cropName}: {rec.score}/100
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onDeleteItem(entry.id)}
                        aria-label={`Delete recommendation from ${new Date(
                          entry.timestamp
                        ).toLocaleString('en-IN')}`}
                      >
                        <Trash2 size={14} />
                        {t.history.delete}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
