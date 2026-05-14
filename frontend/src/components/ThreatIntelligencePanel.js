//frontend\src\components\ThreatIntelligencePanel.js

import React from 'react';
import { Card, CardContent, Typography, Box, Chip, Divider, List, ListItem, ListItemText, ListItemIcon, Button, LinearProgress } from '@mui/material';
import { Hub as CorrelationIcon, TrendingUp as IncreaseIcon, TrendingDown as DecreaseIcon, TrendingFlat as StableIcon, Assignment as LogIcon, Download as DownloadIcon, Shield as ShieldIcon, Speed as SpeedIcon } from '@mui/icons-material';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const ThreatIntelligencePanel = ({ data }) => {
  if (!data) return null;
  const { final_threat_score, correlation_score, risk_level, correlation_reason, trend, summary, history,
    attack_type, confidence_score, confidence_justification, recommended_action, processing_time_per_domain } = data;

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'CRITICAL': return '#ff1744';
      case 'HIGH': return '#ff9100';
      case 'MEDIUM': return '#ffea00';
      case 'LOW': return '#00e676';
      default: return 'gray';
    }
  };

  const getTrendIcon = (t) => {
    if (t === 'INCREASING') return <IncreaseIcon sx={{ color: '#ff1744' }} />;
    if (t === 'DECREASING') return <DecreaseIcon sx={{ color: '#00e676' }} />;
    return <StableIcon sx={{ color: 'gray' }} />;
  };

  const chartData = {
    labels: history ? history.map((_, i) => i + 1) : [],
    datasets: [{
      label: 'Threat Index',
      data: history ? history.map(h => h.final_score) : [],
      fill: true,
      backgroundColor: 'rgba(33, 150, 243, 0.1)',
      borderColor: '#2196f3',
      borderWidth: 2,
      pointRadius: 2,
      tension: 0.4,
    }],
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false, backgroundColor: '#1a1a1a', bodyColor: '#fff', borderColor: '#333', borderWidth: 1 } },
    scales: { x: { display: false }, y: { min: 0, max: 100, ticks: { color: 'gray', stepSize: 25 }, grid: { color: 'rgba(255,255,255,0.05)' } } },
  };

  const downloadReport = () => {
    const report = {
      generated_at: new Date().toISOString(),
      system: "NeuroBioDigital Shield (NBDS) v2.1",
      final_threat_score, risk_level, attack_type, confidence_score, confidence_justification,
      correlation_reason, recommended_action, trend,
      domain_summary: summary,
      processing_time_per_domain,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `nbds_threat_report_${Date.now()}.json`; a.click();
    URL.revokeObjectURL(url);
  };

  const isCritical = risk_level === 'CRITICAL';

  const DomainRow = ({ label, domainData }) => (
    <ListItem sx={{ borderBottom: '1px solid #333' }}>
      <ListItemIcon sx={{ minWidth: 30 }}>
        <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: domainData.score > 40 ? '#ff1744' : '#4caf50' }} />
      </ListItemIcon>
      <ListItemText
        primary={<Box display="flex" alignItems="center" justifyContent="space-between">
          <Typography variant="caption" color="gray">{label}</Typography>
          <Chip label={domainData.data_source || 'Simulated'} size="small" sx={{ height: 18, fontSize: '0.6rem', bgcolor: domainData.data_source === 'Real' ? '#2196f322' : '#33333366', color: domainData.data_source === 'Real' ? '#2196f3' : 'gray' }} />
        </Box>}
        secondary={<Box>
          <Typography variant="body2" sx={{ color: 'white', fontSize: '0.75rem' }}>{domainData.reason}</Typography>
          {domainData.anomaly_breakdown && (
            <Box display="flex" gap={1} mt={0.5}>
              <Typography variant="caption" sx={{ color: '#2196f3', fontSize: '0.65rem' }}>ML: {domainData.anomaly_breakdown.ml_score}</Typography>
              <Typography variant="caption" sx={{ color: '#ff9100', fontSize: '0.65rem' }}>Stat: {domainData.anomaly_breakdown.statistical_score}</Typography>
            </Box>
          )}
        </Box>}
      />
    </ListItem>
  );

  return (
    <Card sx={{
      bgcolor: '#1a1a1a', color: 'white', border: `1px solid ${isCritical ? '#ff1744' : '#333'}`, mb: 3,
      ...(isCritical && {
        boxShadow: '0 0 20px rgba(255,23,68,0.3)', animation: 'cardPulse 2s ease-in-out infinite',
        '@keyframes cardPulse': { '0%,100%': { borderColor: '#ff1744' }, '50%': { borderColor: '#ff174466' } }
      })
    }}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <CorrelationIcon sx={{
            mr: 1, color: isCritical ? '#ff1744' : '#2196f3',
            animation: isCritical ? 'pulse 1.5s infinite' : 'none',
            '@keyframes pulse': { '0%': { transform: 'scale(1)', opacity: 1 }, '50%': { transform: 'scale(1.2)', opacity: 0.7 }, '100%': { transform: 'scale(1)', opacity: 1 } }
          }} />
          <Typography variant="h6">Cross-Domain Threat Intelligence Engine</Typography>
          <Box sx={{ ml: 'auto', display: 'flex', gap: 1, alignItems: 'center' }}>
            <Button size="small" startIcon={<DownloadIcon />} onClick={downloadReport} sx={{ color: '#2196f3', fontSize: '0.7rem' }}>Report</Button>
            <Chip label={`RISK: ${risk_level}`} sx={{ bgcolor: getRiskColor(risk_level), color: 'black', fontWeight: 'bold', boxShadow: isCritical ? `0 0 10px ${getRiskColor(risk_level)}` : 'none' }} />
          </Box>
        </Box>

        {/* Confidence Score Bar */}
        <Box sx={{ mb: 2, p: 1.5, bgcolor: '#0a0a0a', borderRadius: 1, border: '1px solid #333' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
            <Box display="flex" alignItems="center">
              <SpeedIcon sx={{ fontSize: 16, mr: 0.5, color: '#2196f3' }} />
              <Typography variant="caption" color="gray">Confidence Score</Typography>
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 'bold', color: (confidence_score || 0) > 0.7 ? '#00e676' : '#ff9100' }}>
              {((confidence_score || 0) * 100).toFixed(1)}%
            </Typography>
          </Box>
          <LinearProgress variant="determinate" value={(confidence_score || 0) * 100} sx={{ height: 4, borderRadius: 2, bgcolor: '#333', '& .MuiLinearProgress-bar': { bgcolor: (confidence_score || 0) > 0.7 ? '#00e676' : '#ff9100' } }} />
          <Typography variant="caption" sx={{ color: 'gray', fontSize: '0.65rem', mt: 0.5, display: 'block' }}>
            {confidence_justification || 'Calculating...'}
          </Typography>
        </Box>

        <Divider sx={{ mb: 2, bgcolor: '#333' }} />

        <Box display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap">
          <Box sx={{ minWidth: '340px', flex: 1.5, mr: 3 }}>
            <Box display="flex" alignItems="center" mb={1}>
              <Typography variant="caption" color="gray" sx={{ flex: 1 }}>Threat Trajectory:</Typography>
              <Box display="flex" alignItems="center">
                <Typography variant="caption" sx={{ mr: 0.5, fontWeight: 'bold' }}>{trend}</Typography>
                {getTrendIcon(trend)}
              </Box>
            </Box>
            <Box sx={{ height: 120, mb: 2 }}><Line data={chartData} options={chartOptions} /></Box>

            {/* Correlation Reasoning */}
            <Box sx={{ p: 2, bgcolor: '#0a0a0a', borderLeft: `4px solid ${getRiskColor(risk_level)}`, borderRadius: 1, mb: 2 }}>
              <Typography variant="caption" color="gray" display="block" gutterBottom>Correlation Reasoning (XAI):</Typography>
              <Typography variant="body2" sx={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{correlation_reason}</Typography>
            </Box>

            {/* Recommended Action */}
            {recommended_action && (
              <Box sx={{ p: 2, bgcolor: isCritical ? '#ff174411' : '#0a0a0a', borderLeft: `4px solid ${isCritical ? '#ff1744' : '#ff9100'}`, borderRadius: 1 }}>
                <Box display="flex" alignItems="center" mb={0.5}>
                  <ShieldIcon sx={{ fontSize: 16, mr: 0.5, color: isCritical ? '#ff1744' : '#ff9100' }} />
                  <Typography variant="caption" color="gray">Recommended Action:</Typography>
                </Box>
                <Typography variant="body2" sx={{ fontSize: '0.8rem', color: isCritical ? '#ff8a80' : '#ffe0b2' }}>
                  {recommended_action}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Domain Explanations */}
          <Box sx={{ minWidth: '380px', flex: 2 }}>
            <Typography variant="caption" color="gray" display="flex" alignItems="center" gutterBottom>
              <LogIcon sx={{ fontSize: 14, mr: 0.5 }} /> Unified Security Telemetry
            </Typography>
            <List dense sx={{ bgcolor: '#262626', borderRadius: 1, p: 0 }}>
              {summary?.neuro && <DomainRow label="Neuro-Telemetry Engine" domainData={summary.neuro} />}
              {summary?.bio && <DomainRow label="Bio-Genomic Engine" domainData={summary.bio} />}
              {summary?.digital && <DomainRow label="Digital Security Engine" domainData={summary.digital} />}
            </List>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ThreatIntelligencePanel;
