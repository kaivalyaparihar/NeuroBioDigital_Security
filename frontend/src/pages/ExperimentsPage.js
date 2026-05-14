//frontend\src\pages\ExperimentsPage.js

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const API = 'http://localhost:8000/experiments';

const ExperimentsPage = () => {
  const [scenarios, setScenarios] = useState([]);
  const [selected, setSelected] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [loadingScenarios, setLoadingScenarios] = useState(true);

  useEffect(() => {
    fetchScenarios();
  }, []);

  const fetchScenarios = async () => {
    try {
      const res = await axios.get(`${API}/scenarios`);
      setScenarios(res.data?.data || []);
    } catch (err) {
      console.error('Failed to fetch scenarios:', err);
    } finally {
      setLoadingScenarios(false);
    }
  };

  const toggleScenario = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const selectAll = () => {
    if (selected.length === scenarios.length) {
      setSelected([]);
    } else {
      setSelected(scenarios.map(s => s.id));
    }
  };

  const runSelected = async () => {
    if (selected.length === 0) return;
    setLoading(true);
    setResults(null);
    setCurrentStep(0);

    try {
      // Simulate step-by-step progress
      const stepInterval = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= selected.length - 1) {
            clearInterval(stepInterval);
            return prev;
          }
          return prev + 1;
        });
      }, 600);

      const res = await axios.post(`${API}/run-selected`, {
        scenario_ids: selected,
      });

      clearInterval(stepInterval);
      setCurrentStep(selected.length);
      setResults(res.data?.data || res.data);
    } catch (err) {
      console.error('Experiment run error:', err);
    } finally {
      setLoading(false);
    }
  };

  const exportData = (format) => {
    window.open(`${API}/export/${format}`, '_blank');
  };

  const scenarioResults = results?.scenarios || [];
  const metrics = results?.aggregate_metrics || {};

  const barChartData = {
    labels: scenarioResults.map(r => r.scenario_name.split(' ').slice(0, 3).join(' ')),
    datasets: [
      { label: 'Neuro', data: scenarioResults.map(r => r.neuro_score), backgroundColor: 'rgba(33,150,243,0.7)' },
      { label: 'Bio', data: scenarioResults.map(r => r.bio_score), backgroundColor: 'rgba(76,175,80,0.7)' },
      { label: 'Digital', data: scenarioResults.map(r => r.digital_score), backgroundColor: 'rgba(255,152,0,0.7)' },
      { label: 'Final', data: scenarioResults.map(r => r.final_threat_score), backgroundColor: 'rgba(255,23,68,0.7)' },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#8888a8', boxWidth: 10, font: { size: 10 } } } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#8888a8', font: { size: 9 }, maxRotation: 45 } },
      y: { grid: { color: 'rgba(255,255,255,0.03)' }, ticks: { color: '#8888a8', font: { size: 10 } } },
    },
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">🧪 Experimental Validation</div>
          <div className="page-subtitle">Select scenarios and run controlled attack simulations</div>
        </div>
        <div className="page-header-right">
          {results && (
            <>
              <button className="btn btn-outline btn-sm" onClick={() => exportData('json')}>📄 JSON</button>
              <button className="btn btn-outline btn-sm" onClick={() => exportData('csv')}>📊 CSV</button>
            </>
          )}
          <button className="btn btn-primary" onClick={runSelected} disabled={loading || selected.length === 0}>
            {loading ? `⟳ Running ${currentStep + 1}/${selected.length}...` : `▶ Run Selected (${selected.length})`}
          </button>
        </div>
      </div>

      <div className="page-body">
        {/* Scenario Picker */}
        <div className="nbds-card" style={{ marginBottom: 20 }}>
          <div className="nbds-card-header">
            <div className="nbds-card-title">📋 Attack Scenarios</div>
            <button className="btn btn-outline btn-sm" onClick={selectAll}>
              {selected.length === scenarios.length ? 'Deselect All' : 'Select All'}
            </button>
          </div>

          {loadingScenarios ? (
            <div className="loading-container" style={{ padding: 30 }}>
              <div className="spinner"></div>
              <div className="loading-text">Loading scenarios...</div>
            </div>
          ) : (
            <div className="grid-3" style={{ marginTop: 4 }}>
              {scenarios.map((s) => (
                <div
                  key={s.id}
                  className={`scenario-card ${selected.includes(s.id) ? 'selected' : ''}`}
                  onClick={() => toggleScenario(s.id)}
                >
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 4 }}>{s.id}</div>
                  <div className="scenario-card-name">{s.name}</div>
                  <div className="scenario-card-desc">{s.description}</div>
                  <div className="scenario-card-domains">
                    {s.active_domains.length === 0 ? (
                      <span className="domain-tag none">baseline</span>
                    ) : (
                      s.active_domains.map(d => (
                        <span key={d} className={`domain-tag ${d}`}>{d}</span>
                      ))
                    )}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 6 }}>
                    Expected: {s.expected_attack_type}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Progress Steps */}
        {loading && (
          <div className="nbds-card" style={{ marginBottom: 20 }}>
            <div className="nbds-card-header">
              <div className="nbds-card-title">⏳ Running Experiments</div>
            </div>
            <div className="progress-steps">
              {selected.map((id, idx) => {
                const scenario = scenarios.find(s => s.id === id);
                let status = 'pending';
                if (idx < currentStep) status = 'done';
                else if (idx === currentStep) status = 'running';

                return (
                  <div key={id} className={`progress-step ${status}`}>
                    <span className="progress-step-icon">
                      {status === 'done' ? '✓' : status === 'running' ? '⟳' : '○'}
                    </span>
                    <span>{scenario?.name || id}</span>
                    {status === 'running' && (
                      <span style={{ marginLeft: 'auto', fontSize: 10 }}>analyzing...</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Results */}
        {results && !loading && (
          <>
            {/* Metrics Row */}
            <div className="grid-4" style={{ marginBottom: 20 }}>
              {[
                { label: 'Accuracy', val: metrics.accuracy, good: v => v >= 0.9 },
                { label: 'Precision', val: metrics.precision, good: v => v >= 0.9 },
                { label: 'Recall', val: metrics.recall, good: v => v >= 0.9 },
                { label: 'False Positive Rate', val: metrics.false_positive_rate, good: v => v < 0.1 },
              ].map(m => (
                <div key={m.label} className="metric-card">
                  <div className="metric-value" style={{ color: m.good(m.val || 0) ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                    {((m.val || 0) * 100).toFixed(1)}%
                  </div>
                  <div className="metric-label">{m.label}</div>
                </div>
              ))}
            </div>

            <div className="grid-2" style={{ marginBottom: 20 }}>
              {/* Confusion Matrix */}
              {metrics.confusion_matrix && (
                <div className="nbds-card">
                  <div className="nbds-card-header">
                    <div className="nbds-card-title">🎯 Confusion Matrix</div>
                  </div>
                  <div className="confusion-grid" style={{ margin: '0 auto' }}>
                    {[
                      { label: 'TP', val: metrics.confusion_matrix.tp, color: 'var(--accent-green)' },
                      { label: 'FP', val: metrics.confusion_matrix.fp, color: 'var(--accent-red)' },
                      { label: 'FN', val: metrics.confusion_matrix.fn, color: 'var(--accent-orange)' },
                      { label: 'TN', val: metrics.confusion_matrix.tn, color: 'var(--accent-green)' },
                    ].map(c => (
                      <div key={c.label} className="confusion-cell">
                        <div className="confusion-cell-label">{c.label}</div>
                        <div className="confusion-cell-value" style={{ color: c.color }}>{c.val}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* NBDS vs SIEM */}
              <div className="nbds-card">
                <div className="nbds-card-header">
                  <div className="nbds-card-title">⚖️ NBDS vs Traditional SIEM</div>
                </div>
                <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
                  <div style={{ flex: 1, padding: 12, background: 'rgba(255,23,68,0.04)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--accent-red)' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>Traditional SIEM</div>
                    <div style={{ fontSize: 12, color: 'var(--accent-red)', lineHeight: 1.5 }}>
                      Digital-only detection. Blind to neuro/bio attack vectors. No cross-domain correlation.
                    </div>
                  </div>
                  <div style={{ flex: 1, padding: 12, background: 'rgba(0,230,118,0.04)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid var(--accent-green)' }}>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>NBDS Framework</div>
                    <div style={{ fontSize: 12, color: 'var(--accent-green)', lineHeight: 1.5 }}>
                      Full visibility across {scenarioResults.length} scenarios. Hybrid ML + statistical detection with cross-domain correlation.
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bar Chart */}
            <div className="nbds-card" style={{ marginBottom: 20 }}>
              <div className="nbds-card-header">
                <div className="nbds-card-title">📊 Threat Vector Distribution</div>
              </div>
              <div style={{ height: 260 }}>
                <Bar data={barChartData} options={chartOptions} />
              </div>
            </div>

            {/* Results Table */}
            <div className="nbds-card">
              <div className="nbds-card-header">
                <div className="nbds-card-title">📋 Scenario Results</div>
              </div>
              {scenarioResults.map(r => (
                <div key={r.scenario_id} className="result-row" style={{ flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{r.scenario_name}</div>
                    <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>{r.description}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>N</div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{r.neuro_score}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>B</div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{r.bio_score}</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>D</div>
                      <div style={{ fontSize: 13, fontWeight: 700 }}>{r.digital_score}</div>
                    </div>
                    <div style={{ textAlign: 'center', padding: '0 8px', borderLeft: '1px solid var(--border-color)' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>Final</div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: r.final_threat_score > 40 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                        {r.final_threat_score}
                      </div>
                    </div>
                  </div>
                  <span className={`status-badge ${r.classification_label?.includes('True') ? 'nominal' : 'alert'}`} style={{ fontSize: 10 }}>
                    {r.classification_label}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default ExperimentsPage;
