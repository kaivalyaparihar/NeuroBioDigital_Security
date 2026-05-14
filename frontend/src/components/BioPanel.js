//frontend\src\components\BioPanel.js

import React from 'react';
import { Card, CardContent, Typography, Box, Chip, List, ListItem, ListItemIcon, ListItemText, LinearProgress } from '@mui/material';
import { Science as DNAIcon, Warning as WarningIcon, CheckCircle as SafeIcon } from '@mui/icons-material';

const BioPanel = ({ data }) => {
  if (!data) return null;
  const { malicious_sequence_detected, matched_patterns, threat_score, reason_for_detection, details, anomaly_breakdown, data_source, confidence } = data;
  const status = malicious_sequence_detected ? "THREAT_IDENTIFIED" : "SECURE";
  const color = malicious_sequence_detected ? "error" : "success";
  const colorHex = malicious_sequence_detected ? '#ff4d4d' : '#4caf50';

  return (
    <Card sx={{ height: '100%', bgcolor: '#1a1a1a', color: 'white', border: '1px solid #333' }}>
      <CardContent>
        <Box display="flex" alignItems="center" mb={2}>
          <DNAIcon sx={{ mr: 1, color: colorHex }} />
          <Typography variant="h6" sx={{ fontSize: '0.95rem' }}>Bio-Threat Detection</Typography>
          <Chip label={status} color={color} size="small" sx={{ ml: 'auto', fontWeight: 'bold', fontSize: '0.6rem' }} />
        </Box>

        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="body2" color="gray" sx={{ fontSize: '0.75rem' }}>Genomic Signature Analysis (FASTA)</Typography>
          {data_source && <Chip label={data_source} size="small" sx={{ height: 18, fontSize: '0.6rem', bgcolor: data_source === 'Real' ? '#2196f322' : '#33333366', color: data_source === 'Real' ? '#2196f3' : 'gray' }} />}
        </Box>

        <Box my={2}>
          <Typography variant="h4" align="center" sx={{ color: colorHex }}>{threat_score}%</Typography>
          <Typography variant="caption" display="block" align="center" color="gray">Genomic Threat Probability</Typography>
          <LinearProgress variant="determinate" value={threat_score} color={color} sx={{ mt: 1, height: 6, borderRadius: 5 }} />
        </Box>

        {/* Anomaly Breakdown */}
        {anomaly_breakdown && (
          <Box sx={{ mb: 1.5, p: 1, bgcolor: '#0a0a0a', borderRadius: 1, border: '1px solid #222' }}>
            <Typography variant="caption" color="gray" sx={{ fontSize: '0.65rem' }}>Hybrid Detection Breakdown:</Typography>
            <Box display="flex" gap={2} mt={0.5}>
              <Box flex={1}>
                <Typography variant="caption" sx={{ color: '#2196f3', fontSize: '0.6rem' }}>Signature: {anomaly_breakdown.ml_score}</Typography>
                <LinearProgress variant="determinate" value={anomaly_breakdown.ml_score} sx={{ height: 3, borderRadius: 2, bgcolor: '#333', '& .MuiLinearProgress-bar': { bgcolor: '#2196f3' } }} />
              </Box>
              <Box flex={1}>
                <Typography variant="caption" sx={{ color: '#ff9100', fontSize: '0.6rem' }}>Statistical: {anomaly_breakdown.statistical_score}</Typography>
                <LinearProgress variant="determinate" value={anomaly_breakdown.statistical_score} sx={{ height: 3, borderRadius: 2, bgcolor: '#333', '& .MuiLinearProgress-bar': { bgcolor: '#ff9100' } }} />
              </Box>
            </Box>
          </Box>
        )}

        <Box sx={{ p: 1.5, bgcolor: '#262626', borderRadius: 1 }}>
          <Typography variant="caption" color="gray">XAI Analysis Reasoning:</Typography>
          <Typography variant="body2" sx={{ mt: 0.5, fontStyle: 'italic', fontSize: '0.8rem' }}>"{reason_for_detection}"</Typography>
        </Box>

        <Box sx={{ mt: 1.5, p: 1.5, bgcolor: '#1a1a1a', border: '1px solid #333', borderRadius: 1 }}>
          <Typography variant="caption" color="gray">Identified Threat Signatures:</Typography>
          {matched_patterns && matched_patterns.length > 0 ? (
            <List dense sx={{ py: 0 }}>
              {matched_patterns.map((pattern, index) => (
                <ListItem key={index} disableGutters sx={{ py: 0 }}>
                  <ListItemIcon sx={{ minWidth: 28 }}>
                    <WarningIcon sx={{ fontSize: 14, color: '#ff4d4d' }} />
                  </ListItemIcon>
                  <ListItemText primary={pattern} primaryTypographyProps={{ variant: 'caption', sx: { color: '#ff4d4d', fontWeight: 'bold' } }} />
                </ListItem>
              ))}
            </List>
          ) : (
            <Box display="flex" alignItems="center" mt={0.5}>
              <SafeIcon sx={{ fontSize: 14, color: '#4caf50', mr: 1 }} />
              <Typography variant="caption" sx={{ color: '#4caf50' }}>No Pathogenic Markers Found</Typography>
            </Box>
          )}
          {confidence !== undefined && (
            <Box display="flex" justifyContent="space-between" mt={0.5}>
              <Typography variant="caption" color="gray">Confidence:</Typography>
              <Typography variant="caption" sx={{ fontWeight: 'bold', color: confidence > 0.7 ? '#00e676' : '#ff9100' }}>{(confidence * 100).toFixed(1)}%</Typography>
            </Box>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default BioPanel;
