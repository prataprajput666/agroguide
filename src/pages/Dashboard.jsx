import { useMemo } from 'react';
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from 'recharts';

const PIE_COLORS = [
  '#256338',
  '#529447',
  '#8ab868',
  '#c69a5c',
  '#9c5b34',
  '#4f7d6e',
  '#7e8f58',
];

export default function Dashboard({ history, crops, onNavigate, t }) {
  const analytics = useMemo(() => {
    const total = history.length;
    if (total === 0) {
      return {
        total: 0,
        topCrop: '—',
        topCropCount: 0,
        avgTopScore: 0,
        soilData: [],
        cropData: [],
        scoreTrendData: [],
      };
    }

    const soilCounts = {};
    const cropCounts = {};
    let topScoreSum = 0;
    let topScoreCount = 0;

    for (const entry of history) {
      soilCounts[entry.soilType] = (soilCounts[entry.soilType] || 0) + 1;
      if (entry.recommendations.length > 0) {
        topScoreSum += entry.recommendations[0].score;
        topScoreCount += 1;
      }
      for (const rec of entry.recommendations) {
        cropCounts[rec.cropName] = (cropCounts[rec.cropName] || 0) + 1;
      }
    }

    const sortedCrops = Object.entries(cropCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const soilData = Object.entries(soilCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const scoreTrendData = history
      .slice(0, 10)
      .reverse()
      .map((entry, idx) => ({
        label: `#${idx + 1} (${entry.soilType.slice(0, 3)})`,
        score: entry.recommendations[0]?.score ?? 0,
        crop: entry.recommendations[0]?.cropName ?? 'None',
      }));

    return {
      total,
      topCrop: sortedCrops[0]?.name || '—',
      topCropCount: sortedCrops[0]?.count || 0,
      avgTopScore: topScoreCount > 0 ? Math.round(topScoreSum / topScoreCount) : 0,
      soilData,
      cropData: sortedCrops.slice(0, 8),
      scoreTrendData,
    };
  }, [history]);

  return (
    <div>
      <div className="page-header">
        <h1>{t.dashboard.pageTitle}</h1>
        <p>{t.dashboard.pageSubtitle}</p>
      </div>

      {/* KPI Strip */}
      <div className="grid-4" style={{ marginBottom: '24px' }}>
        <div className="card kpi-card">
          <div className="kpi-top">
            <span>{t.dashboard.totalRecs}</span>
            <div className="kpi-icon" aria-hidden="true">
              <Activity size={18} />
            </div>
          </div>
          <div className="kpi-value">{analytics.total}</div>
          <div className="kpi-sub">Saved in browser LocalStorage</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>{t.dashboard.topCrop}</span>
            <div className="kpi-icon" aria-hidden="true">
              <Award size={18} />
            </div>
          </div>
          <div className="kpi-value" style={{ fontSize: '1.45rem' }}>
            {analytics.topCrop}
          </div>
          <div className="kpi-sub">
            {analytics.topCropCount > 0
              ? `Appeared ${analytics.topCropCount} time${analytics.topCropCount > 1 ? 's' : ''}`
              : 'No history yet'}
          </div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>{t.dashboard.avgScore}</span>
            <div className="kpi-icon" aria-hidden="true">
              <TrendingUp size={18} />
            </div>
          </div>
          <div className="kpi-value">
            {analytics.total > 0 ? `${analytics.avgTopScore}/100` : '—'}
          </div>
          <div className="kpi-sub">Rule-based suitability average</div>
        </div>

        <div className="card kpi-card">
          <div className="kpi-top">
            <span>{t.dashboard.datasetSize}</span>
            <div className="kpi-icon" aria-hidden="true">
              <BookOpen size={18} />
            </div>
          </div>
          <div className="kpi-value">{crops.length}</div>
          <div className="kpi-sub">Offline JSON crop records</div>
        </div>
      </div>

      {/* Empty State or Live Analytics Charts */}
      {history.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <BarChart3 size={26} />
          </div>
          <h3>{t.dashboard.emptyTitle}</h3>
          <p>{t.dashboard.emptyDesc}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onNavigate('recommend')}
          >
            {t.dashboard.goRecommend}
            <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <>
          <div className="grid-2" style={{ marginBottom: '22px' }}>
            {/* Soil Type Distribution */}
            <div className="card chart-card">
              <h3>{t.dashboard.soilDistTitle}</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.soilData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={42}
                      paddingAngle={2}
                      label={({ name, percent }) =>
                        `${name} (${Math.round(percent * 100)}%)`
                      }
                    >
                      {analytics.soilData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recommended Crop Distribution */}
            <div className="card chart-card">
              <h3>{t.dashboard.cropDistTitle}</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.cropData}
                    margin={{ top: 8, right: 16, left: -12, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
                      interval={0}
                      angle={-22}
                      textAnchor="end"
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                    />
                    <Tooltip
                      contentStyle={{
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '8px',
                        color: 'var(--text-primary)',
                      }}
                    />
                    <Bar
                      dataKey="count"
                      name="Recommendations"
                      fill="#256338"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Suitability Score Trend */}
          <div className="card chart-card" style={{ marginBottom: '22px' }}>
            <h3>{t.dashboard.scoreChartTitle}</h3>
            <div className="chart-container" style={{ height: '240px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={analytics.scoreTrendData}
                  margin={{ top: 10, right: 20, left: -8, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                  />
                  <Tooltip
                    formatter={(val, _name, props) => [
                      `${val} / 100 (${props.payload.crop})`,
                      t.common.scoreLabel,
                    ]}
                    contentStyle={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      color: 'var(--text-primary)',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#529447"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#256338' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Activity Table */}
          <div className="card">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '14px',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1rem' }}>{t.dashboard.recentTitle}</h3>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('history')}
              >
                View Full History
                <ArrowRight size={14} />
              </button>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Date &amp; Time</th>
                    <th>Soil</th>
                    <th>Season</th>
                    <th>Rainfall</th>
                    <th>Water</th>
                    <th>Top Recommendation</th>
                  </tr>
                </thead>
                <tbody>
                  {history.slice(0, 5).map((entry) => (
                    <tr key={entry.id}>
                      <td>{new Date(entry.timestamp).toLocaleString('en-IN')}</td>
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
                        {entry.recommendations.length > 0 ? (
                          <span className="badge badge-green">
                            {entry.recommendations[0].cropName} (
                            {entry.recommendations[0].score}/100)
                          </span>
                        ) : (
                          <span className="badge badge-neutral">No match</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
