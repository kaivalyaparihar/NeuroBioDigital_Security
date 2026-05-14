//frontend\src\pages\DashboardPage.js

import React, { useState } from 'react';
import axios from 'axios';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const API = 'http://localhost:8000/analyze';

const getRiskColor = (risk) => {
  switch (risk) {
    case 'CRITICAL': return 'var(--accent-red)';
    case 'HIGH': return 'var(--accent-orange)';
    case 'MEDIUM': return 'var(--accent-yellow)';
    case 'LOW': return 'var(--accent-green)';
    default: return 'var(--text-muted)';
  }
};

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const runScan = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get(`${API}/intelligence`);
      setData(res.data?.data || res.data);
    } catch (err) {
      setError('Failed to connect to NBDS backend. Ensure it is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const riskColor = data ? getRiskColor(data.risk_level) : 'var(--text-muted)';
  const history = data?.history || [];

  const chartData = {
    labels: history.map((_, i) => i + 1),
    datasets: [{
      label: 'Threat Index',
      data: history.map(h => h.final_score),
      fill: true,
      backgroundColor: 'rgba(61, 90, 254, 0.08)',
      borderColor: 'var(--accent-blue)',
      borderWidth: 2,
      pointRadius: 2,
      tension: 0.4,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { display: false },
      y: { min: 0, max: 100, ticks: { color: '#55556a', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.03)' } }
    },
  };

  return (
    <>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">Dashboard</div>
          <div className="page-subtitle">Cross-Domain Threat Intelligence Overview</div>
        </div>
        <div className="page-header-right">
          <button className="btn btn-primary" onClick={runScan} disabled={loading}>
            {loading ? '⟳ Scanning...' : '▶ Run Full Scan'}
          </button>
        </div>
      </div>

      <div className="page-body">
        {error && (
          <div className="nbds-card" style={{ borderColor: 'var(--accent-red)', marginBottom: 20 }}>
            <div style={{ color: 'var(--accent-red)', fontSize: 13 }}>⚠ {error}</div>
          </div>
        )}

        {!data && !loading && (
          <div className="loading-container">
            <div style={{ fontSize: 48, marginBottom: 8 }}>🛡️</div>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>Ready to Scan</div>
            <div className="loading-text">Click "Run Full Scan" to correlate threats across all three domains</div>
          </div>
        )}

        {loading && (
          <div className="loading-container">
            <div className="spinner"></div>
            <div className="loading-text">Correlating Neuro, Bio & Digital telemetry...</div>
          </div>
        )}

        {data && !loading && (
          <>
            {/* Attack Banner */}
            {data.attack_type && data.attack_type !== 'None' && (
              <div className="nbds-card" style={{
                borderColor: riskColor,
                background: `linear-gradient(135deg, ${riskColor}10, transparent)`,
                marginBottom: 20,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 20 }}>⚠️</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: riskColor }}>{data.attack_type}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Attack Classification Detected</div>
                  </div>
                </div>
                <span className={`status-badge ${data.risk_level?.toLowerCase()}`}>{data.risk_level}</span>
              </div>
            )}

            {/* Top Row: Gauge + Metrics */}
            <div className="grid-dashboard" style={{ marginBottom: 20 }}>
              {/* Left: Threat Intelligence */}
              <div>
                {/* Metric Cards */}
                <div className="grid-4" style={{ marginBottom: 20 }}>
                  <div className="metric-card">
                    <div className="metric-value" style={{ color: riskColor }}>{data.final_threat_score}%</div>
                    <div className="metric-label">Threat Index</div>
                  </div>
                  <div className="metric-card">
                    <div className="metric-value" style={{ color: 'var(--accent-blue)' }}>{data.correlation_score}%</div>
                    <div className="metric-label">Correlation</div>
                  </div>
                  <div className="metric-card">
                    <div className="metric-value" style={{ color: (data.confidence_score || 0) > 0.7 ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                      {((data.confidence_score || 0) * 100).toFixed(0)}%
                    </div>
                    <div className="metric-label">Confidence</div>
                  </div>
                  <div className="metric-card">
                    <div className="metric-value" style={{ color: 'var(--text-secondary)' }}>
                      {data.trend === 'INCREASING' ? '📈' : data.trend === 'DECREASING' ? '📉' : '➡️'}
                    </div>
                    <div className="metric-label">{data.trend || 'STABLE'}</div>
                  </div>
                </div>

                {/* XAI Reasoning */}
                <div className="xai-box" style={{ marginBottom: 16 }}>
                  <div className="xai-label">Correlation Reasoning (XAI)</div>
                  <div className="xai-text">{data.correlation_reason}</div>
                </div>

                {/* Recommended Action */}
                {data.recommended_action && (
                  <div className="xai-box" style={{ borderLeftColor: data.risk_level === 'CRITICAL' ? 'var(--accent-red)' : 'var(--accent-orange)', marginBottom: 16 }}>
                    <div className="xai-label" style={{ color: data.risk_level === 'CRITICAL' ? 'var(--accent-red)' : 'var(--accent-orange)' }}>Recommended Action</div>
                    <div className="xai-text">{data.recommended_action}</div>
                  </div>
                )}

                {/* Confidence Justification */}
                {data.confidence_justification && (
                  <div className="nbds-card" style={{ padding: 14 }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Confidence Justification</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{data.confidence_justification}</div>
                  </div>
                )}
              </div>

              {/* Right: Domain Summary + Chart */}
              <div>
                {/* Domain Scores */}
                <div className="nbds-card" style={{ marginBottom: 16 }}>
                  <div className="nbds-card-header">
                    <div className="nbds-card-title">🎯 Domain Scores</div>
                  </div>
                  {[
                    { label: 'Neuro-Telemetry', score: data.summary?.neuro?.score || 0, color: '#2196f3', src: data.summary?.neuro?.data_source },
                    { label: 'Bio-Genomic', score: data.summary?.bio?.score || 0, color: '#4caf50', src: data.summary?.bio?.data_source },
                    { label: 'Digital', score: data.summary?.digital?.score || 0, color: '#ff9800', src: data.summary?.digital?.data_source },
                  ].map(d => (
                    <div key={d.label} style={{ marginBottom: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 700, color: d.score > 40 ? 'var(--accent-red)' : 'var(--accent-green)' }}>{d.score}%</span>
                      </div>
                      <div className="score-bar">
                        <div className="score-bar-fill" style={{ width: `${d.score}%`, background: d.color }} />
                      </div>
                      {d.src && <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 2 }}>Source: {d.src}</div>}
                    </div>
                  ))}
                </div>

                {/* Threat Trend Chart */}
                {history.length > 0 && (
                  <div className="nbds-card">
                    <div className="nbds-card-header">
                      <div className="nbds-card-title">📊 Threat Trajectory</div>
                    </div>
                    <div style={{ height: 140 }}>
                      <Line data={chartData} options={chartOptions} />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Domain Detail Rows */}
            <div className="nbds-card" style={{ marginBottom: 20 }}>
              <div className="nbds-card-header">
                <div className="nbds-card-title">📋 Unified Security Telemetry</div>
              </div>
              {['neuro', 'bio', 'digital'].map(domain => {
                const d = data.summary?.[domain];
                if (!d) return null;
                const labels = { neuro: 'Neuro-Telemetry Engine', bio: 'Bio-Genomic Engine', digital: 'Digital Security Engine' };
                return (
                  <div key={domain} className="result-row">
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: d.score > 40 ? 'var(--accent-red)' : 'var(--accent-green)',
                      flexShrink: 0
                    }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{labels[domain]}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{d.reason}</div>
                      {d.anomaly_breakdown && (
                        <div style={{ display: 'flex', gap: 12, marginTop: 4 }}>
                          <span style={{ fontSize: 10, color: '#2196f3' }}>ML: {d.anomaly_breakdown.ml_score}</span>
                          <span style={{ fontSize: 10, color: '#ff9100' }}>Stat: {d.anomaly_breakdown.statistical_score}</span>
                        </div>
                      )}
                    </div>
                    <span className={`status-badge ${d.score > 40 ? 'alert' : 'nominal'}`}>
                      {d.score > 40 ? 'ALERT' : 'NOMINAL'}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* History Timeline */}
            {history.length > 0 && (
              <div className="nbds-card">
                <div className="nbds-card-header">
                  <div className="nbds-card-title">🕐 Event Timeline</div>
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{history.length} events</span>
                </div>
                <div style={{ maxHeight: 200, overflowY: 'auto' }}>
                  {[...history].reverse().slice(0, 10).map((entry, idx) => (
                    <div key={idx} className="result-row" style={{ borderLeftColor: getRiskColor(entry.risk_level), borderLeftWidth: 3 }}>
                      <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 80 }}>
                        {entry.timestamp ? new Date(entry.timestamp).toLocaleTimeString() : '—'}
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 700, color: getRiskColor(entry.risk_level), minWidth: 36 }}>
                        {entry.final_score}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-secondary)', flex: 1 }}>
                        {entry.attack_type || 'N/A'}
                      </span>
                      <span className={`status-badge ${entry.risk_level?.toLowerCase()}`} style={{ fontSize: 10 }}>
                        {entry.risk_level}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default DashboardPage;
