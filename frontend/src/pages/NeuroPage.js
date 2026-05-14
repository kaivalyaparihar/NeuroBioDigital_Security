//frontend\src\pages\NeuroPage.js

import React, { useState, useRef } from 'react';
import axios from 'axios';

const API = 'http://localhost:8000/analyze';

const NeuroPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  const runAnalysis = async (useFile = false) => {
    setLoading(true);
    try {
      let res;
      if (useFile && file) {
        const formData = new FormData();
        formData.append('file', file);
        res = await axios.post(`${API}/neuro/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await axios.get(`${API}/neuro`);
      }
      setData(res.data?.data || res.data);
    } catch (err) {
      console.error('Neuro analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) setFile(droppedFile);
  };

  const handleDragOver = (e) => { e.preventDefault(); setDragOver(true); };
  const handleDragLeave = () => setDragOver(false);

  const colorHex = data?.anomaly_detected ? 'var(--accent-red)' : 'var(--accent-green)';

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">🧠 Neuro-Telemetry Engine</div>
          <div className="page-subtitle">EEG Spectral Analysis — Isolation Forest + Z-Score Hybrid Detection</div>
        </div>
        <div className="page-header-right">
          {file && (
            <button className="btn btn-primary" onClick={() => runAnalysis(true)} disabled={loading}>
              {loading ? '⟳ Analyzing...' : '▶ Analyze Uploaded File'}
            </button>
          )}
          <button className="btn btn-outline" onClick={() => runAnalysis(false)} disabled={loading}>
            {loading ? '⟳...' : '⚡ Run Simulated'}
          </button>
        </div>
      </div>

      <div className="page-body">
        <div className="grid-sidebar">
          {/* Left: Upload + Controls */}
          <div>
            {/* Upload Zone */}
            <div className="nbds-card" style={{ marginBottom: 16 }}>
              <div className="nbds-card-header">
                <div className="nbds-card-title">📁 EEG Data Upload</div>
              </div>
              <div
                className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
                onClick={() => fileRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                <div className="upload-zone-icon">📊</div>
                <div className="upload-zone-text">
                  Drop EEG CSV file here or click to browse
                </div>
                <div className="upload-zone-hint">
                  Requires columns: alpha, beta, gamma
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv"
                  style={{ display: 'none' }}
                  onChange={(e) => setFile(e.target.files[0])}
                />
              </div>
              {file && (
                <div className="upload-file-info">
                  <span>📄</span>
                  <span>{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                  <span className="remove-file" onClick={() => setFile(null)}>✕</span>
                </div>
              )}
            </div>

            {/* How It Works */}
            <div className="nbds-card">
              <div className="nbds-card-header">
                <div className="nbds-card-title">ℹ️ How It Works</div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                <p style={{ marginBottom: 8 }}>
                  <strong style={{ color: 'var(--accent-blue)' }}>Isolation Forest (ML):</strong> Unsupervised anomaly detection on EEG spectral features. Detects outliers in Alpha, Beta, Gamma bands.
                </p>
                <p style={{ marginBottom: 8 }}>
                  <strong style={{ color: 'var(--accent-orange)' }}>Z-Score (Statistical):</strong> Measures standard deviation from mean to flag high-frequency spikes indicative of signal injection.
                </p>
                <p>
                  <strong style={{ color: 'var(--text-primary)' }}>Hybrid Fusion:</strong> 60% ML + 40% Statistical → reduces false positives while maintaining sensitivity.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Results */}
          <div>
            {loading && (
              <div className="loading-container">
                <div className="spinner"></div>
                <div className="loading-text">Running hybrid anomaly detection...</div>
              </div>
            )}

            {!data && !loading && (
              <div className="loading-container">
                <div style={{ fontSize: 48 }}>🧠</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>No Analysis Yet</div>
                <div className="loading-text">Upload an EEG CSV or run simulated analysis</div>
              </div>
            )}

            {data && !loading && (
              <>
                {/* Status + Score */}
                <div className="nbds-card" style={{ marginBottom: 16 }}>
                  <div className="nbds-card-header">
                    <div className="nbds-card-title">Analysis Result</div>
                    <span className={`status-badge ${data.anomaly_detected ? 'alert' : 'nominal'}`}>
                      {data.anomaly_detected ? 'ANOMALY DETECTED' : 'NOMINAL'}
                    </span>
                  </div>

                  <div style={{ textAlign: 'center', margin: '20px 0' }}>
                    <div style={{ fontSize: 48, fontWeight: 700, color: colorHex }}>{data.threat_score}%</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Domain Threat Probability</div>
                    <div className="score-bar" style={{ marginTop: 12, height: 8 }}>
                      <div className="score-bar-fill" style={{ width: `${data.threat_score}%`, background: colorHex }} />
                    </div>
                  </div>

                  {/* Data Source + Confidence */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
                    <div style={{ fontSize: 12 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Data Source: </span>
                      <span style={{ color: data.data_source === 'Real' ? 'var(--accent-blue)' : 'var(--text-secondary)', fontWeight: 600 }}>{data.data_source}</span>
                    </div>
                    <div style={{ fontSize: 12 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Confidence: </span>
                      <span style={{ color: data.confidence > 0.7 ? 'var(--accent-green)' : 'var(--accent-orange)', fontWeight: 600 }}>
                        {(data.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Hybrid Breakdown */}
                {data.anomaly_breakdown && (
                  <div className="nbds-card" style={{ marginBottom: 16 }}>
                    <div className="nbds-card-header">
                      <div className="nbds-card-title">🔬 Hybrid Detection Breakdown</div>
                    </div>
                    <div className="breakdown">
                      <div className="breakdown-item">
                        <div className="breakdown-label" style={{ color: '#2196f3' }}>
                          ML (Isolation Forest): {data.anomaly_breakdown.ml_score}
                        </div>
                        <div className="breakdown-bar">
                          <div className="breakdown-bar-fill" style={{ width: `${data.anomaly_breakdown.ml_score}%`, background: '#2196f3' }} />
                        </div>
                      </div>
                      <div className="breakdown-item">
                        <div className="breakdown-label" style={{ color: '#ff9100' }}>
                          Z-Score (Statistical): {data.anomaly_breakdown.statistical_score}
                        </div>
                        <div className="breakdown-bar">
                          <div className="breakdown-bar-fill" style={{ width: `${data.anomaly_breakdown.statistical_score}%`, background: '#ff9100' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* XAI Reasoning */}
                <div className="xai-box" style={{ marginBottom: 16 }}>
                  <div className="xai-label">Explainable AI Insight</div>
                  <div className="xai-text">"{data.reason_for_detection}"</div>
                </div>

                {/* Details */}
                {data.details && (
                  <div className="nbds-card">
                    <div className="nbds-card-header">
                      <div className="nbds-card-title">📐 Signal Details</div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      {[
                        { label: 'Peak Gamma', value: `${data.details.max_gamma || 0} Hz` },
                        { label: 'Peak Beta', value: `${data.details.max_beta || 0} Hz` },
                        { label: 'Anomaly Density', value: data.details.anomaly_density || 0 },
                        { label: 'Status', value: data.details.status?.replace(/_/g, ' ') || '—' },
                      ].map(item => (
                        <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}>
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.label}</span>
                          <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)' }}>{item.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default NeuroPage;
