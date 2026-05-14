//frontend\src\pages\BioPage.js

import React, { useState, useRef } from 'react';
import axios from 'axios';

const API = 'http://localhost:8000/analyze';

const BioPage = () => {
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
        res = await axios.post(`${API}/bio/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await axios.get(`${API}/bio`);
      }
      setData(res.data?.data || res.data);
    } catch (err) {
      console.error('Bio analysis error:', err);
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

  const colorHex = data?.malicious_sequence_detected ? 'var(--accent-red)' : 'var(--accent-green)';

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">🧬 Bio-Threat Detection Engine</div>
          <div className="page-subtitle">Genomic Signature Analysis — Fuzzy Matching + Base-Frequency Deviation</div>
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
          {/* Left: Upload + Info */}
          <div>
            <div className="nbds-card" style={{ marginBottom: 16 }}>
              <div className="nbds-card-header">
                <div className="nbds-card-title">📁 FASTA Data Upload</div>
              </div>
              <div
                className={`upload-zone ${dragOver ? 'drag-over' : ''}`}
                onClick={() => fileRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
              >
                <div className="upload-zone-icon">🧬</div>
                <div className="upload-zone-text">Drop FASTA file here or click to browse</div>
                <div className="upload-zone-hint">Standard FASTA format with DNA sequences (A, T, C, G)</div>
                <input ref={fileRef} type="file" accept=".fasta,.fa,.fna,.txt" style={{ display: 'none' }} onChange={(e) => setFile(e.target.files[0])} />
              </div>
              {file && (
                <div className="upload-file-info">
                  <span>🧬</span>
                  <span>{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                  <span className="remove-file" onClick={() => setFile(null)}>✕</span>
                </div>
              )}
            </div>

            <div className="nbds-card">
              <div className="nbds-card-header">
                <div className="nbds-card-title">ℹ️ How It Works</div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                <p style={{ marginBottom: 8 }}>
                  <strong style={{ color: 'var(--accent-blue)' }}>Signature Matching (ML-like):</strong> Scans for known pathogenic DNA patterns (V_SYNTH_01 through P_MAL_05) with fuzzy mutation support.
                </p>
                <p style={{ marginBottom: 8 }}>
                  <strong style={{ color: 'var(--accent-orange)' }}>Base-Frequency Deviation:</strong> Analyzes A/T/C/G distribution — uniform deviation from expected 25% each indicates synthetic insertion.
                </p>
                <p>
                  <strong style={{ color: 'var(--text-primary)' }}>Hybrid Fusion:</strong> 60% Signature + 40% Statistical → catches both exact matches and subtle mutations.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Results */}
          <div>
            {loading && (
              <div className="loading-container">
                <div className="spinner"></div>
                <div className="loading-text">Scanning genomic sequences for threat signatures...</div>
              </div>
            )}

            {!data && !loading && (
              <div className="loading-container">
                <div style={{ fontSize: 48 }}>🧬</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>No Analysis Yet</div>
                <div className="loading-text">Upload a FASTA file or run simulated analysis</div>
              </div>
            )}

            {data && !loading && (
              <>
                {/* Status + Score */}
                <div className="nbds-card" style={{ marginBottom: 16 }}>
                  <div className="nbds-card-header">
                    <div className="nbds-card-title">Analysis Result</div>
                    <span className={`status-badge ${data.malicious_sequence_detected ? 'alert' : 'nominal'}`}>
                      {data.malicious_sequence_detected ? 'THREAT IDENTIFIED' : 'SECURE'}
                    </span>
                  </div>
                  <div style={{ textAlign: 'center', margin: '20px 0' }}>
                    <div style={{ fontSize: 48, fontWeight: 700, color: colorHex }}>{data.threat_score}%</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1 }}>Genomic Threat Probability</div>
                    <div className="score-bar" style={{ marginTop: 12, height: 8 }}>
                      <div className="score-bar-fill" style={{ width: `${data.threat_score}%`, background: colorHex }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
                    <div style={{ fontSize: 12 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Source: </span>
                      <span style={{ color: data.data_source === 'Real' ? 'var(--accent-blue)' : 'var(--text-secondary)', fontWeight: 600 }}>{data.data_source}</span>
                    </div>
                    <div style={{ fontSize: 12 }}>
                      <span style={{ color: 'var(--text-muted)' }}>Confidence: </span>
                      <span style={{ color: data.confidence > 0.7 ? 'var(--accent-green)' : 'var(--accent-orange)', fontWeight: 600 }}>{(data.confidence * 100).toFixed(1)}%</span>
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
                        <div className="breakdown-label" style={{ color: '#2196f3' }}>Signature Match: {data.anomaly_breakdown.ml_score}</div>
                        <div className="breakdown-bar">
                          <div className="breakdown-bar-fill" style={{ width: `${data.anomaly_breakdown.ml_score}%`, background: '#2196f3' }} />
                        </div>
                      </div>
                      <div className="breakdown-item">
                        <div className="breakdown-label" style={{ color: '#ff9100' }}>Statistical: {data.anomaly_breakdown.statistical_score}</div>
                        <div className="breakdown-bar">
                          <div className="breakdown-bar-fill" style={{ width: `${data.anomaly_breakdown.statistical_score}%`, background: '#ff9100' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* XAI */}
                <div className="xai-box" style={{ marginBottom: 16 }}>
                  <div className="xai-label">Explainable AI Insight</div>
                  <div className="xai-text">"{data.reason_for_detection}"</div>
                </div>

                {/* Matched Signatures */}
                <div className="nbds-card" style={{ marginBottom: 16 }}>
                  <div className="nbds-card-header">
                    <div className="nbds-card-title">🔍 Identified Threat Signatures</div>
                  </div>
                  {data.matched_patterns && data.matched_patterns.length > 0 ? (
                    data.matched_patterns.map((pattern, i) => (
                      <div key={i} className="result-row">
                        <span style={{ color: 'var(--accent-red)' }}>⚠</span>
                        <span style={{ fontSize: 13, fontWeight: 600, fontFamily: 'monospace', color: 'var(--accent-red)' }}>{pattern}</span>
                      </div>
                    ))
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8 }}>
                      <span style={{ color: 'var(--accent-green)' }}>✓</span>
                      <span style={{ fontSize: 12, color: 'var(--accent-green)' }}>No Pathogenic Markers Found</span>
                    </div>
                  )}
                </div>

                {/* Details */}
                {data.details && (
                  <div className="nbds-card">
                    <div className="nbds-card-header">
                      <div className="nbds-card-title">📐 Sequence Details</div>
                    </div>
                    {[
                      { label: 'Sequence Length', value: data.details.sequence_length },
                      { label: 'Signatures Matched', value: data.details.signature_match_count },
                      { label: 'Base Deviation', value: data.details.base_deviation },
                      { label: 'Status', value: data.details.status?.replace(/_/g, ' ') || '—' },
                    ].map(item => (
                      <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border-color)' }}>
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.label}</span>
                        <span style={{ fontSize: 12, fontWeight: 600 }}>{item.value}</span>
                      </div>
                    ))}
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

export default BioPage;
