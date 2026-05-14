//frontend\src\components\ThreatTimelinePanel.js

import React from 'react';
import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import { Timeline as TimelineIcon } from '@mui/icons-material';

const ThreatTimelinePanel = ({ history }) => {
  if (!history || history.length === 0) return null;

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'CRITICAL': return '#ff1744';
      case 'HIGH': return '#ff9100';
      case 'MEDIUM': return '#ffea00';
      case 'LOW': return '#00e676';
      default: return 'gray';
    }
  };

  // Show last 10 entries, most recent first
  const entries = [...history].reverse().slice(0, 10);

  return (
    <Card sx={{ bgcolor: '#1a1a1a', color: 'white', border: '1px solid #333', mb: 3 }}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <TimelineIcon sx={{ mr: 1, color: '#2196f3' }} />
          <Typography variant="h6" sx={{ fontSize: '1rem' }}>Threat Event Timeline</Typography>
          <Chip label={`${history.length} events`} size="small" sx={{ ml: 'auto', bgcolor: '#333', color: 'gray', fontSize: '0.7rem' }} />
        </Box>

        <Box sx={{ maxHeight: 220, overflowY: 'auto', '&::-webkit-scrollbar': { width: 4 }, '&::-webkit-scrollbar-thumb': { bgcolor: '#333', borderRadius: 2 } }}>
          {entries.map((entry, idx) => (
            <Box key={idx} sx={{
              display: 'flex', alignItems: 'center', gap: 2,
              p: 1, mb: 0.5, bgcolor: '#0a0a0a', borderRadius: 1,
              borderLeft: `3px solid ${getRiskColor(entry.risk_level)}`,
              opacity: idx === 0 ? 1 : 0.7 + (0.3 * (1 - idx / entries.length)),
              transition: 'all 0.3s',
              '&:hover': { opacity: 1, bgcolor: '#1a1a1a' }
            }}>
              <Box sx={{ minWidth: 130 }}>
                <Typography variant="caption" sx={{ color: 'gray', fontSize: '0.65rem' }}>
                  {entry.timestamp ? new Date(entry.timestamp).toLocaleTimeString() : '—'}
                </Typography>
              </Box>
              <Box sx={{ minWidth: 50, textAlign: 'center' }}>
                <Typography variant="caption" sx={{ color: getRiskColor(entry.risk_level), fontWeight: 'bold', fontSize: '0.75rem' }}>
                  {entry.final_score}
                </Typography>
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="caption" sx={{ color: 'white', fontSize: '0.7rem' }}>
                  {entry.attack_type || 'N/A'}
                </Typography>
              </Box>
              <Chip label={entry.risk_level} size="small" sx={{
                height: 18, fontSize: '0.6rem', fontWeight: 'bold',
                bgcolor: getRiskColor(entry.risk_level) + '22',
                color: getRiskColor(entry.risk_level),
                border: `1px solid ${getRiskColor(entry.risk_level)}44`
              }} />
              <Chip label={entry.trend || 'STABLE'} size="small" sx={{
                height: 18, fontSize: '0.6rem',
                bgcolor: '#33333366', color: 'gray'
              }} />
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ThreatTimelinePanel;
