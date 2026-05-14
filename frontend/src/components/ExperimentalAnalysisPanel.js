//frontend\src\components\ExperimentalAnalysisPanel.js

import React, { useState } from 'react';
import { Card, CardContent, Typography, Box, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Chip, Button, Grid, CircularProgress, Divider, LinearProgress } from '@mui/material';
import { Science as ExperimentIcon, GetApp as ExportIcon, CheckCircle as ValidatedIcon, Cancel as FailedIcon, CompareArrows as ComparisonIcon, Assessment as ReportIcon } from '@mui/icons-material';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const ExperimentalAnalysisPanel = () => {
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);

  const runExperiments = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/experiments/run');
      const json = await response.json();
      setResults(json.data || json);
    } catch (error) {
      console.error('Error running experiments:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportData = (format) => {
    window.open(`http://localhost:8000/experiments/export/${format}`, '_blank');
  };

  const getMetricColor = (val) => {
    if (val >= 0.9) return '#00e676';
    if (val >= 0.7) return '#ffea00';
    return '#ff1744';
  };

  const getLabelColor = (label) => {
    if (label === 'True Positive' || label === 'True Negative') return '#00e676';
    return '#ff1744';
  };

  const scenarios = results?.scenarios || [];
  const metrics = results?.aggregate_metrics || {};

  const barChartData = {
    labels: scenarios.map(r => r.scenario_name.split(' ').slice(0, 2).join(' ')),
    datasets: [
      { label: 'Neuro', data: scenarios.map(r => r.neuro_score), backgroundColor: 'rgba(33,150,243,0.7)' },
      { label: 'Bio', data: scenarios.map(r => r.bio_score), backgroundColor: 'rgba(76,175,80,0.7)' },
      { label: 'Digital', data: scenarios.map(r => r.digital_score), backgroundColor: 'rgba(255,152,0,0.7)' },
      { label: 'Final', data: scenarios.map(r => r.final_threat_score), backgroundColor: 'rgba(244,67,54,0.7)' },
    ],
  };

  return (
    <Card sx={{ bgcolor: '#1a1a1a', color: 'white', border: '1px solid #333', mt: 3, mb: 3 }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Box display="flex" alignItems="center">
            <ExperimentIcon sx={{ mr: 1, color: '#9c27b0' }} />
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>EXPERIMENTAL VALIDATION FRAMEWORK</Typography>
          </Box>
          <Box>
            <Button variant="contained" startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <ReportIcon />}
              onClick={runExperiments} disabled={loading}
              sx={{ mr: 2, bgcolor: '#9c27b0', '&:hover': { bgcolor: '#7b1fa2' } }}>
              Run Experimental Suite
            </Button>
            {results && (
              <>
                <Button variant="outlined" startIcon={<ExportIcon />} onClick={() => exportData('json')} sx={{ mr: 1, color: '#9c27b0', borderColor: '#9c27b0' }}>JSON</Button>
                <Button variant="outlined" startIcon={<ExportIcon />} onClick={() => exportData('csv')} sx={{ color: '#9c27b0', borderColor: '#9c27b0' }}>CSV</Button>
              </>
            )}
          </Box>
        </Box>

        {!results && !loading && (
          <Box textAlign="center" py={5} sx={{ border: '1px dashed #333', borderRadius: 2 }}>
            <Typography color="gray">Select "Run Experimental Suite" to execute the research validation framework.</Typography>
          </Box>
        )}

        {loading && <LinearProgress color="secondary" sx={{ mb: 4 }} />}

        {results && (
          <Grid container spacing={3}>
            {/* Metrics */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom color="gray">AGGREGATED METRICS</Typography>
              <Grid container spacing={2}>
                {[
                  { label: 'accuracy', val: metrics.accuracy },
                  { label: 'precision', val: metrics.precision },
                  { label: 'recall', val: metrics.recall },
                  { label: 'FPR', val: metrics.false_positive_rate },
                ].map(({ label, val }) => (
                  <Grid item xs={3} key={label}>
                    <Box sx={{ p: 2, bgcolor: '#0a0a0a', border: '1px solid #333', textAlign: 'center' }}>
                      <Typography variant="caption" color="gray" sx={{ textTransform: 'uppercase' }}>{label}</Typography>
                      <Typography variant="h5" sx={{ color: label === 'FPR' ? (val < 0.1 ? '#00e676' : '#ff1744') : getMetricColor(val || 0), fontWeight: 'bold' }}>
                        {((val || 0) * 100).toFixed(1)}%
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Grid>

            {/* Confusion Matrix */}
            {metrics.confusion_matrix && (
              <Grid item xs={12} md={4}>
                <Typography variant="subtitle2" gutterBottom color="gray">CONFUSION MATRIX</Typography>
                <Box sx={{ p: 2, bgcolor: '#0a0a0a', border: '1px solid #333' }}>
                  <Grid container spacing={1}>
                    {[
                      { label: 'TP', val: metrics.confusion_matrix.tp, color: '#00e676' },
                      { label: 'FP', val: metrics.confusion_matrix.fp, color: '#ff1744' },
                      { label: 'FN', val: metrics.confusion_matrix.fn, color: '#ff9100' },
                      { label: 'TN', val: metrics.confusion_matrix.tn, color: '#00e676' },
                    ].map(({ label, val, color }) => (
                      <Grid item xs={6} key={label}>
                        <Box sx={{ p: 1, textAlign: 'center', bgcolor: '#1a1a1a', borderRadius: 1 }}>
                          <Typography variant="caption" color="gray">{label}</Typography>
                          <Typography variant="h6" sx={{ color, fontWeight: 'bold' }}>{val}</Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              </Grid>
            )}

            {/* Scenario Table */}
            <Grid item xs={12} md={8}>
              <Typography variant="subtitle2" gutterBottom color="gray">SCENARIO VALIDATION TABLE</Typography>
              <TableContainer component={Paper} sx={{ bgcolor: '#0a0a0a', border: '1px solid #333' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ color: 'gray', borderColor: '#333' }}>Scenario</TableCell>
                      <TableCell sx={{ color: 'gray', borderColor: '#333' }}>Neuro</TableCell>
                      <TableCell sx={{ color: 'gray', borderColor: '#333' }}>Bio</TableCell>
                      <TableCell sx={{ color: 'gray', borderColor: '#333' }}>Digital</TableCell>
                      <TableCell sx={{ color: 'gray', borderColor: '#333' }}>Final</TableCell>
                      <TableCell sx={{ color: 'gray', borderColor: '#333' }}>Result</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {scenarios.map((res) => (
                      <TableRow key={res.scenario_id}>
                        <TableCell sx={{ color: 'white', borderColor: '#333', fontSize: '0.75rem' }}>{res.scenario_name}</TableCell>
                        <TableCell sx={{ color: 'white', borderColor: '#333', fontWeight: 'bold' }}>{res.neuro_score}</TableCell>
                        <TableCell sx={{ color: 'white', borderColor: '#333', fontWeight: 'bold' }}>{res.bio_score}</TableCell>
                        <TableCell sx={{ color: 'white', borderColor: '#333', fontWeight: 'bold' }}>{res.digital_score}</TableCell>
                        <TableCell sx={{ color: 'white', borderColor: '#333', fontWeight: 'bold' }}>{res.final_threat_score}</TableCell>
                        <TableCell sx={{ borderColor: '#333' }}>
                          <Box display="flex" alignItems="center" gap={0.5}>
                            {res.classification_label?.includes('True') ? <ValidatedIcon sx={{ color: '#00e676', fontSize: 16 }} /> : <FailedIcon sx={{ color: '#ff1744', fontSize: 16 }} />}
                            <Typography variant="caption" sx={{ color: getLabelColor(res.classification_label), fontSize: '0.65rem' }}>
                              {res.classification_label}
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>

            {/* Bar Chart */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom color="gray">THREAT VECTOR DISTRIBUTION</Typography>
              <Box sx={{ height: 250, bgcolor: '#0a0a0a', p: 1, border: '1px solid #333' }}>
                <Bar data={barChartData} options={{
                  responsive: true, maintainAspectRatio: false,
                  plugins: { legend: { labels: { color: 'gray', boxWidth: 10, font: { size: 10 } } } },
                  scales: {
                    x: { grid: { display: false }, ticks: { color: 'gray', font: { size: 8 } } },
                    y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: 'gray', font: { size: 10 } } }
                  }
                }} />
              </Box>
            </Grid>

            {/* Comparative */}
            <Grid item xs={12}>
              <Divider sx={{ my: 2, borderColor: '#333' }} />
              <Box sx={{ p: 2, bgcolor: '#0a0a0a', border: '1px solid #2196f3', borderRadius: 1 }}>
                <Box display="flex" alignItems="center" mb={1}>
                  <ComparisonIcon sx={{ mr: 1, color: '#2196f3' }} />
                  <Typography variant="subtitle1" sx={{ color: '#2196f3', fontWeight: 'bold' }}>NBDS vs Traditional SIEM</Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" color="gray">TRADITIONAL SIEM (DIGITAL-ONLY)</Typography>
                    <Typography variant="body2" sx={{ color: '#ff1744' }}>
                      Detection limited to log-based scenarios. High false negative rate for non-digital attack vectors (Neuro/Bio). No cross-domain correlation capability.
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="caption" color="gray">NBDS FRAMEWORK (CROSS-DOMAIN)</Typography>
                    <Typography variant="body2" sx={{ color: '#00e676' }}>
                      Full visibility across {scenarios.length} scenarios. Hybrid ML + statistical detection with correlated intelligence prevents "Blind Spots" in physiological domains.
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
            </Grid>
          </Grid>
        )}
      </CardContent>
    </Card>
  );
};

export default ExperimentalAnalysisPanel;
