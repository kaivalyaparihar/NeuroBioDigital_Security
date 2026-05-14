//frontend\src\pages\DigitalPage.js

import React, { useState, useRef } from 'react';
import axios from 'axios';

const API = 'http://localhost:8000/analyze';

const ANALYZERS = [
  {
    id: 'audio', label: 'Audio', icon: '🎵', accent: '#e040fb',
    desc: 'Entropy-based voice spoofing and deepfake audio detection',
    accept: '.wav,.mp3,.ogg,.flac,.m4a,.aac',
    hint: 'Supports WAV, MP3, OGG, FLAC, M4A, AAC files',
  },
  {
    id: 'image', label: 'Image', icon: '🖼️', accent: '#00e5ff',
    desc: 'Pixel entropy and header consistency analysis for manipulation detection',
    accept: '.png,.jpg,.jpeg,.bmp,.gif,.webp',
    hint: 'Supports PNG, JPEG, BMP, GIF, WebP files',
  },
  {
    id: 'video', label: 'Video', icon: '🎬', accent: '#ff6e40',
    desc: 'Temporal frame entropy variance for deepfake video identification',
    accept: '.mp4,.avi,.mov,.mkv,.webm',
    hint: 'Supports MP4, AVI, MOV, MKV, WebM files',
  },
  {
    id: 'log', label: 'Log', icon: '📋', accent: '#69f0ae',
    desc: 'Heuristic correlation for brute-force, IP switching, privilege escalation',
    accept: '.json,.log,.txt',
    hint: 'JSON array of log objects with ip, event, status fields',
  },
];

const DigitalPage = () => {
  const [activeTab, setActiveTab] = useState('audio');
  const [results, setResults] = useState({});
  const [files, setFiles] = useState({});
  const [loading, setLoading] = useState({});
  const [fusedResult, setFusedResult] = useState(null);
  const [fusedLoading, setFusedLoading] = useState(false);
  const [dragOver, setDragOver] = useState({});
  const fileRefs = useRef({});

  const runSingleAnalysis = async (analyzerId, useFile = false) => {
    setLoading(prev => ({ ...prev, [analyzerId]: true }));
    try {
      const formData = new FormData();
      formData.append('analyzer', analyzerId);
      if (useFile && files[analyzerId]) {
        formData.append('file', files[analyzerId]);
      }
      const res = await axios.post(`${API}/digital/analyze-single`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResults(prev => ({ ...prev, [analyzerId]: res.data?.data || res.data }));
    } catch (err) {
      console.error(`${analyzerId} analysis error:`, err);
    } finally {
      setLoading(prev => ({ ...prev, [analyzerId]: false }));
    }
  };

  const runFusedAnalysis = async () => {
    setFusedLoading(true);
    try {
      const formData = new FormData();
      if (files.audio) formData.append('audio_file', files.audio);
      if (files.image) formData.append('image_file', files.image);
      if (files.video) formData.append('video_file', files.video);
      if (files.log) formData.append('log_file', files.log);

      const hasFiles = Object.values(files).some(f => f);
      let res;
      if (hasFiles) {
        res = await axios.post(`${API}/digital/upload`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
      } else {
        res = await axios.get(`${API}/digital`);
      }
      const d = res.data?.data || res.data;
      setFusedResult(d);
      // Also populate individual results
      if (d.sub_analyzers) {
        setResults(prev => ({ ...prev, ...d.sub_analyzers }));
      }
    } catch (err) {
      console.error('Fused digital analysis error:', err);
    } finally {
      setFusedLoading(false);
    }
  };

  const handleDrop = (analyzerId, e) => {
    e.preventDefault();
    setDragOver(prev => ({ ...prev, [analyzerId]: false }));
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) setFiles(prev => ({ ...prev, [analyzerId]: droppedFile }));
  };

  const analyzer = ANALYZERS.find(a => a.id === activeTab);
  const currentResult = results[activeTab];
  const currentLoading = loading[activeTab];
  const currentFile = files[activeTab];

  return (
    <>
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">💻 Digital Security Engine</div>
          <div className="page-subtitle">Multi-Modal Analysis — Audio, Image, Video, Log Sub-Analyzers</div>
        </div>
        <div className="page-header-right">
          <button className="btn btn-primary" onClick={runFusedAnalysis} disabled={fusedLoading}>
            {fusedLoading ? '⟳ Fusing...' : '🔗 Run Fused Analysis'}
          </button>
        </div>
      </div>

      <div className="page-body">
        {/* Fused Score Banner */}
        {fusedResult && (
          <div className="nbds-card" style={{
            marginBottom: 20,
            borderColor: fusedResult.anomaly_detected ? 'var(--accent-red)' : 'var(--accent-green)',
            background: fusedResult.anomaly_detected
              ? 'linear-gradient(135deg, rgba(255,23,68,0.06), transparent)'
              : 'linear-gradient(135deg, rgba(0,230,118,0.04), transparent)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  fontSize: 32, fontWeight: 700,
                  color: fusedResult.anomaly_detected ? 'var(--accent-red)' : 'var(--accent-green)',
                }}>
                  {fusedResult.threat_score}%
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 2 }}>Fused Digital Score</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                    Weighted fusion of all 4 sub-analyzers (Audio 20% · Image 20% · Video 25% · Log 35%)
                  </div>
                </div>
              </div>
              <span className={`status-badge ${fusedResult.anomaly_detected ? 'alert' : 'nominal'}`}>
                {fusedResult.attack_type || (fusedResult.anomaly_detected ? 'ALERT' : 'SECURE')}
              </span>
            </div>
            {fusedResult.sub_analyzers && (
              <div className="grid-4" style={{ marginTop: 16 }}>
                {ANALYZERS.map(a => {
                  const sub = fusedResult.sub_analyzers[a.id];
                  if (!sub) return null;
                  return (
                    <div key={a.id} style={{ textAlign: 'center', padding: 8, background: 'var(--bg-darkest)', borderRadius: 'var(--radius-sm)' }}>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 4 }}>{a.label}</div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: sub.score > 40 ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                        {sub.score}%
                      </div>
                      <div style={{ fontSize: 9, color: sub.data_source === 'Real' ? 'var(--accent-blue)' : 'var(--text-muted)' }}>
                        {sub.data_source}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tabs */}
        <div className="tabs">
          {ANALYZERS.map(a => (
            <div key={a.id} className={`tab ${activeTab === a.id ? 'active' : ''}`} onClick={() => setActiveTab(a.id)}>
              {a.icon} {a.label}
            </div>
          ))}
        </div>

        {/* Tab Content */}
        <div className="grid-sidebar">
          {/* Left: Upload */}
          <div>
            <div className="nbds-card" style={{ marginBottom: 16 }}>
              <div className="nbds-card-header">
                <div className="nbds-card-title">{analyzer.icon} Upload {analyzer.label} File</div>
              </div>
              <div
                className={`upload-zone ${dragOver[activeTab] ? 'drag-over' : ''}`}
                onClick={() => {
                  if (!fileRefs.current[activeTab]) {
                    fileRefs.current[activeTab] = document.createElement('input');
                    fileRefs.current[activeTab].type = 'file';
                    fileRefs.current[activeTab].accept = analyzer.accept;
                    fileRefs.current[activeTab].onchange = (e) => {
                      if (e.target.files[0]) setFiles(prev => ({ ...prev, [activeTab]: e.target.files[0] }));
                    };
                  }
                  fileRefs.current[activeTab].click();
                }}
                onDrop={(e) => handleDrop(activeTab, e)}
                onDragOver={(e) => { e.preventDefault(); setDragOver(prev => ({ ...prev, [activeTab]: true })); }}
                onDragLeave={() => setDragOver(prev => ({ ...prev, [activeTab]: false }))}
              >
                <div className="upload-zone-icon">{analyzer.icon}</div>
                <div className="upload-zone-text">Drop {analyzer.label.toLowerCase()} file here or click to browse</div>
                <div className="upload-zone-hint">{analyzer.hint}</div>
              </div>
              {currentFile && (
                <div className="upload-file-info">
                  <span>{analyzer.icon}</span>
                  <span>{currentFile.name} ({(currentFile.size / 1024).toFixed(1)} KB)</span>
                  <span className="remove-file" onClick={() => setFiles(prev => ({ ...prev, [activeTab]: null }))}>✕</span>
                </div>
              )}
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                {currentFile && (
                  <button className="btn btn-primary btn-sm" onClick={() => runSingleAnalysis(activeTab, true)} disabled={currentLoading}>
                    {currentLoading ? '⟳...' : `▶ Analyze ${analyzer.label}`}
                  </button>
                )}
                <button className="btn btn-outline btn-sm" onClick={() => runSingleAnalysis(activeTab, false)} disabled={currentLoading}>
                  {currentLoading ? '⟳...' : '⚡ Simulated'}
                </button>
              </div>
            </div>

            <div className="nbds-card">
              <div className="nbds-card-header">
                <div className="nbds-card-title">ℹ️ About {analyzer.label} Analyzer</div>
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                {analyzer.desc}
              </div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                Detection Method: Hybrid (60% ML + 40% Statistical)
              </div>
            </div>
          </div>

          {/* Right: Results */}
          <div>
            {currentLoading && (
              <div className="loading-container">
                <div className="spinner"></div>
                <div className="loading-text">Running {analyzer.label.toLowerCase()} analysis...</div>
              </div>
            )}

            {!currentResult && !currentLoading && (
              <div className="loading-container">
                <div style={{ fontSize: 48 }}>{analyzer.icon}</div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>No {analyzer.label} Analysis Yet</div>
                <div className="loading-text">Upload a file or run simulated analysis</div>
              </div>
            )}

            {currentResult && !currentLoading && (
              <>
                <div className="nbds-card" style={{ marginBottom: 16 }}>
                  <div className="nbds-card-header">
                    <div className="nbds-card-title">{analyzer.icon} {analyzer.label} Result</div>
                    <span className={`status-badge ${currentResult.anomaly_detected ? 'alert' : 'nominal'}`}>
                      {currentResult.anomaly_detected ? currentResult.attack_type || 'ALERT' : 'CLEAN'}
                    </span>
                  </div>
                  <div style={{ textAlign: 'center', margin: '16px 0' }}>
                    <div style={{ fontSize: 42, fontWeight: 700, color: currentResult.anomaly_detected ? 'var(--accent-red)' : 'var(--accent-green)' }}>
                      {currentResult.score}%
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Anomaly Score</div>
                    <div className="score-bar" style={{ marginTop: 10, height: 6 }}>
                      <div className="score-bar-fill" style={{
                        width: `${currentResult.score}%`,
                        background: currentResult.anomaly_detected ? 'var(--accent-red)' : 'var(--accent-green)',
                      }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Source: </span>
                      <span style={{ fontWeight: 600, color: currentResult.data_source === 'Real' ? 'var(--accent-blue)' : 'var(--text-secondary)' }}>{currentResult.data_source}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Confidence: </span>
                      <span style={{ fontWeight: 600, color: currentResult.confidence > 0.7 ? 'var(--accent-green)' : 'var(--accent-orange)' }}>
                        {(currentResult.confidence * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Breakdown */}
                {currentResult.anomaly_breakdown && (
                  <div className="nbds-card" style={{ marginBottom: 16 }}>
                    <div className="nbds-card-header">
                      <div className="nbds-card-title">🔬 Breakdown</div>
                    </div>
                    <div className="breakdown">
                      <div className="breakdown-item">
                        <div className="breakdown-label" style={{ color: '#2196f3' }}>ML: {currentResult.anomaly_breakdown.ml_score}</div>
                        <div className="breakdown-bar">
                          <div className="breakdown-bar-fill" style={{ width: `${currentResult.anomaly_breakdown.ml_score}%`, background: '#2196f3' }} />
                        </div>
                      </div>
                      <div className="breakdown-item">
                        <div className="breakdown-label" style={{ color: '#ff9100' }}>Stat: {currentResult.anomaly_breakdown.statistical_score}</div>
                        <div className="breakdown-bar">
                          <div className="breakdown-bar-fill" style={{ width: `${currentResult.anomaly_breakdown.statistical_score}%`, background: '#ff9100' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* XAI */}
                <div className="xai-box" style={{ marginBottom: 16 }}>
                  <div className="xai-label">AI Reasoning</div>
                  <div className="xai-text">"{currentResult.reason}"</div>
                </div>

                {/* Log-specific: Flagged Events */}
                {activeTab === 'log' && currentResult.details?.flagged_events?.length > 0 && (
                  <div className="nbds-card">
                    <div className="nbds-card-header">
                      <div className="nbds-card-title">🚨 Flagged Events</div>
                    </div>
                    {currentResult.details.flagged_events.slice(0, 6).map((evt, i) => (
                      <div key={i} className="result-row">
                        <span style={{ fontSize: 11, fontFamily: 'monospace', color: 'var(--accent-red)', minWidth: 120 }}>{evt.ip || '—'}</span>
                        <span style={{ fontSize: 11, color: 'var(--text-secondary)', flex: 1 }}>{evt.event || '—'}</span>
                        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{evt.status}</span>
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

export default DigitalPage;
