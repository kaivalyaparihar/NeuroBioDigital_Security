//frontend\src\components\DigitalPanel.js

import React from 'react';
import { Card, CardContent, Typography, Box, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, LinearProgress } from '@mui/material';
import { Security as DigitalIcon, GppGood as SafeIcon } from '@mui/icons-material';

const DigitalPanel = ({ data }) => {
  if (!data) return null;

  const threat_score = data.threat_score || 0;
  const reason = data.reason_for_detection || '';
  const anomaly_detected = data.anomaly_detected || false;
  const attack_type = data.attack_type || 'None';
  const subAnalyzers = data.sub_analyzers || {};
  const flaggedEvents = data.details?.flagged_events || [];
  const anomalyBreakdown = data.anomaly_breakdown || {};

  const status = anomaly_detected ? "ALERT" : "STABLE";
  const color = anomaly_detected ? "warning" : "success";
  const colorHex = anomaly_detected ? '#ffa726' : '#4caf50';

  return (
    <Card sx={{ height: '100%', bgcolor: '#1a1a1a', color: 'white', border: '1px solid #333' }}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <DigitalIcon sx={{ mr: 1, color: colorHex }} />
          <Typography variant="h6" sx={{ fontSize: '0.95rem' }}>Digital Security Telemetry</Typography>
          <Chip label={status} color={color} size="small" sx={{ ml: 'auto', fontWeight: 'bold', fontSize: '0.6rem' }} />
        </Box>

        <Typography variant="body2" color="gray" gutterBottom sx={{ fontSize: '0.75rem' }}>
          Multi-Modal Analysis (Audio, Image, Video, Log)
        </Typography>

        <Box my={2}>
          <Typography variant="h4" align="center" sx={{ color: colorHex }}>{threat_score}%</Typography>
          <Typography variant="caption" display="block" align="center" color="gray">Fused Digital Anomaly Score</Typography>
          <LinearProgress variant="determinate" value={threat_score} color={color} sx={{ mt: 1, height: 6, borderRadius: 5 }} />
        </Box>

        {/* Anomaly Breakdown */}
        {anomalyBreakdown.ml_score !== undefined && (
          <Box sx={{ mb: 1.5, p: 1, bgcolor: '#0a0a0a', borderRadius: 1, border: '1px solid #222' }}>
            <Typography variant="caption" color="gray" sx={{ fontSize: '0.65rem' }}>Anomaly Breakdown (Hybrid):</Typography>
            <Box display="flex" gap={2} mt={0.5}>
              <Box flex={1}>
                <Typography variant="caption" sx={{ color: '#2196f3', fontSize: '0.6rem' }}>ML: {anomalyBreakdown.ml_score}</Typography>
                <LinearProgress variant="determinate" value={anomalyBreakdown.ml_score} sx={{ height: 3, borderRadius: 2, bgcolor: '#333', '& .MuiLinearProgress-bar': { bgcolor: '#2196f3' } }} />
              </Box>
              <Box flex={1}>
                <Typography variant="caption" sx={{ color: '#ff9100', fontSize: '0.6rem' }}>Stat: {anomalyBreakdown.statistical_score}</Typography>
                <LinearProgress variant="determinate" value={anomalyBreakdown.statistical_score} sx={{ height: 3, borderRadius: 2, bgcolor: '#333', '& .MuiLinearProgress-bar': { bgcolor: '#ff9100' } }} />
              </Box>
            </Box>
          </Box>
        )}

        {/* Sub-analyzer scores */}
        {Object.keys(subAnalyzers).length > 0 && (
          <Box sx={{ mb: 1.5, p: 1, bgcolor: '#0a0a0a', borderRadius: 1, border: '1px solid #222' }}>
            <Typography variant="caption" color="gray" sx={{ fontSize: '0.65rem' }}>Sub-Analyzer Scores:</Typography>
            {Object.entries(subAnalyzers).map(([name, res]) => (
              <Box key={name} display="flex" justifyContent="space-between" alignItems="center" mt={0.3}>
                <Typography variant="caption" sx={{ color: 'gray', fontSize: '0.6rem', textTransform: 'capitalize' }}>{name}:</Typography>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <Typography variant="caption" sx={{ fontWeight: 'bold', fontSize: '0.65rem', color: res.score > 40 ? '#ff4d4d' : '#4caf50' }}>{res.score}%</Typography>
                  <Chip label={res.data_source} size="small" sx={{ height: 14, fontSize: '0.5rem', bgcolor: '#33333366', color: 'gray' }} />
                </Box>
              </Box>
            ))}
          </Box>
        )}

        <Box sx={{ p: 1.5, bgcolor: '#262626', borderRadius: 1 }}>
          <Typography variant="caption" color="gray">Incident Response Explanation:</Typography>
          <Typography variant="body2" sx={{ mt: 0.5, fontStyle: 'italic', fontSize: '0.75rem' }}>
            "{reason.substring(0, 200)}{reason.length > 200 ? '...' : ''}"
          </Typography>
        </Box>

        {/* Flagged Events */}
        <Box sx={{ mt: 1.5, p: 1.5, bgcolor: '#1a1a1a', border: '1px solid #333', borderRadius: 1 }}>
          <Typography variant="caption" color="gray">Flagged Security Events:</Typography>
          {flaggedEvents.length > 0 ? (
            <TableContainer sx={{ mt: 1, maxHeight: 100 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ bgcolor: '#1a1a1a', color: 'gray', py: 0.5, fontSize: '0.65rem' }}>IP</TableCell>
                    <TableCell sx={{ bgcolor: '#1a1a1a', color: 'gray', py: 0.5, fontSize: '0.65rem' }}>Event</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {flaggedEvents.slice(0, 5).map((evt, i) => (
                    <TableRow key={i}>
                      <TableCell sx={{ color: 'white', borderBottom: '1px solid #333', py: 0.5, fontSize: '0.65rem' }}>{evt.ip || '—'}</TableCell>
                      <TableCell sx={{ color: 'white', borderBottom: '1px solid #333', py: 0.5, fontSize: '0.65rem' }}>{evt.event || '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box display="flex" alignItems="center" mt={0.5}>
              <SafeIcon sx={{ fontSize: 14, color: '#4caf50', mr: 1 }} />
              <Typography variant="caption" sx={{ color: '#4caf50' }}>Operational Telemetry Nominal</Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default DigitalPanel;
