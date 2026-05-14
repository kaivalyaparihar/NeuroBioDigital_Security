//frontend\src\components\GlobalIndicator.js

import React from 'react';
import { Card, CardContent, Typography, Box, CircularProgress, Divider, Chip } from '@mui/material';
import { Shield as ShieldIcon, Storage as DataIcon, Timer as TimerIcon } from '@mui/icons-material';

const GlobalIndicator = ({ data }) => {
  if (!data) return null;
  const { global_threat_score, summary, status, data_sources, processing_times } = data;

  const getStatusColor = (s) => {
    switch (s) {
      case 'CRITICAL': return '#ff1744';
      case 'HIGH': return '#ff9100';
      case 'MEDIUM': return '#ffea00';
      case 'LOW': return '#00e676';
      default: return '#2196f3';
    }
  };

  const color = getStatusColor(status);

  return (
    <Card sx={{ bgcolor: '#1a1a1a', color: 'white', border: '1px solid #333', height: '100%' }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="center" mb={2}>
          <ShieldIcon sx={{ fontSize: 30, mr: 1, color: color }} />
          <Typography variant="h6" sx={{ fontWeight: 'bold', fontSize: '1rem' }}>Threat Intelligence Engine</Typography>
        </Box>

        <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center">
          <Box position="relative" display="inline-flex" mb={2}>
            <CircularProgress variant="determinate" value={global_threat_score} size={130} thickness={5}
              sx={{ color: color, filter: `drop-shadow(0 0 5px ${color}44)` }} />
            <Box top={0} left={0} bottom={0} right={0} position="absolute" display="flex" flexDirection="column" alignItems="center" justifyContent="center">
              <Typography variant="h3" sx={{ color: color, fontWeight: 'bold' }}>{global_threat_score}%</Typography>
              <Typography variant="caption" sx={{ color: 'gray', mt: -1 }}>INDEX</Typography>
            </Box>
          </Box>

          <Typography variant="h6" align="center" sx={{ color: color, fontWeight: 'bold', mb: 1, letterSpacing: 1 }}>
            {status} RISK LEVEL
          </Typography>

          <Divider sx={{ width: '100%', mb: 1.5, bgcolor: '#333' }} />

          {/* Domain Scores */}
          <Box sx={{ width: '100%', mb: 1.5 }}>
            {[
              { label: 'Neuro-Telemetry', value: summary.neuro, src: data_sources?.neuro },
              { label: 'Bio-Genomic', value: summary.bio, src: data_sources?.bio },
              { label: 'Digital Telemetry', value: summary.digital, src: data_sources?.digital },
            ].map(({ label, value, src }) => (
              <Box key={label} display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                <Typography variant="caption" color="gray">{label}:</Typography>
                <Box display="flex" alignItems="center" gap={0.5}>
                  <Typography variant="caption" sx={{ fontWeight: 'bold' }}>{value}%</Typography>
                  {src && <Chip label={src} size="small" sx={{ height: 16, fontSize: '0.55rem', bgcolor: src === 'Real' ? '#2196f322' : '#33333366', color: src === 'Real' ? '#2196f3' : 'gray' }} />}
                </Box>
              </Box>
            ))}
          </Box>

          <Divider sx={{ width: '100%', mb: 1.5, bgcolor: '#333' }} />

          {/* System Metadata */}
          <Box sx={{ width: '100%', p: 1, bgcolor: '#0a0a0a', borderRadius: 1, border: '1px solid #222' }}>
            <Box display="flex" alignItems="center" mb={0.5}>
              <DataIcon sx={{ fontSize: 14, mr: 0.5, color: '#2196f3' }} />
              <Typography variant="caption" sx={{ color: '#2196f3', fontSize: '0.65rem', fontWeight: 'bold' }}>SYSTEM STATUS</Typography>
            </Box>
            <Typography variant="caption" display="block" sx={{ color: 'gray', fontSize: '0.6rem' }}>Mode: Research Prototype</Typography>
            <Typography variant="caption" display="block" sx={{ color: 'gray', fontSize: '0.6rem' }}>Detection: Hybrid (ML + Heuristic)</Typography>
            <Typography variant="caption" display="block" sx={{ color: 'gray', fontSize: '0.6rem' }}>Data: Simulated + Real (Optional)</Typography>
          </Box>

          {/* Processing Times */}
          {processing_times && (
            <Box sx={{ width: '100%', mt: 1, p: 1, bgcolor: '#0a0a0a', borderRadius: 1, border: '1px solid #222' }}>
              <Box display="flex" alignItems="center" mb={0.5}>
                <TimerIcon sx={{ fontSize: 14, mr: 0.5, color: '#ff9100' }} />
                <Typography variant="caption" sx={{ color: '#ff9100', fontSize: '0.65rem', fontWeight: 'bold' }}>PROCESSING TIME</Typography>
              </Box>
              {Object.entries(processing_times).map(([key, val]) => (
                <Box key={key} display="flex" justifyContent="space-between">
                  <Typography variant="caption" sx={{ color: 'gray', fontSize: '0.6rem' }}>{key.replace('_ms', '')}:</Typography>
                  <Typography variant="caption" sx={{ color: 'white', fontSize: '0.6rem' }}>{val?.toFixed(1) || 0}ms</Typography>
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default GlobalIndicator;
