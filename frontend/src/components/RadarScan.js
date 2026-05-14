//frontend\src\components\RadarScan.js

import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { RadarOutlined as RadarIcon } from '@mui/icons-material';

const RadarScan = ({ activeDomains = [] }) => {
  const domains = [
    { name: 'Neuro', angle: 270, color: '#2196f3' },
    { name: 'Bio', angle: 30, color: '#4caf50' },
    { name: 'Digital', angle: 150, color: '#ff9100' },
  ];

  return (
    <Card sx={{ bgcolor: '#1a1a1a', color: 'white', border: '1px solid #333' }}>
      <CardContent sx={{ p: 2 }}>
        <Box display="flex" alignItems="center" mb={1}>
          <RadarIcon sx={{ mr: 1, color: '#2196f3', fontSize: 20 }} />
          <Typography variant="subtitle2" sx={{ fontSize: '0.85rem' }}>Domain Radar Scan</Typography>
        </Box>

        <Box sx={{ position: 'relative', width: '100%', height: 180, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          {/* Radar rings */}
          {[70, 50, 30].map((size) => (
            <Box key={size} sx={{
              position: 'absolute',
              width: size * 2, height: size * 2,
              borderRadius: '50%',
              border: '1px solid #333',
            }} />
          ))}

          {/* Sweep line */}
          <Box sx={{
            position: 'absolute',
            width: 70, height: 2,
            background: 'linear-gradient(90deg, #2196f300, #2196f3)',
            transformOrigin: '0% 50%',
            animation: 'radarSweep 4s linear infinite',
            '@keyframes radarSweep': {
              '0%': { transform: 'rotate(0deg)' },
              '100%': { transform: 'rotate(360deg)' },
            },
          }} />

          {/* Sweep glow trail */}
          <Box sx={{
            position: 'absolute',
            width: 140, height: 140,
            borderRadius: '50%',
            background: 'conic-gradient(from 0deg, transparent 0deg, rgba(33,150,243,0.1) 30deg, transparent 60deg)',
            animation: 'radarSweep 4s linear infinite',
          }} />

          {/* Domain dots */}
          {domains.map((domain) => {
            const isActive = activeDomains.includes(domain.name);
            const rad = (domain.angle * Math.PI) / 180;
            const x = Math.cos(rad) * 55;
            const y = Math.sin(rad) * 55;
            return (
              <Box key={domain.name} sx={{
                position: 'absolute',
                transform: `translate(${x}px, ${y}px)`,
                display: 'flex', flexDirection: 'column', alignItems: 'center',
              }}>
                <Box sx={{
                  width: isActive ? 12 : 8,
                  height: isActive ? 12 : 8,
                  borderRadius: '50%',
                  bgcolor: isActive ? domain.color : '#555',
                  boxShadow: isActive ? `0 0 12px ${domain.color}, 0 0 24px ${domain.color}44` : 'none',
                  animation: isActive ? 'dotPulse 1.5s ease-in-out infinite' : 'none',
                  '@keyframes dotPulse': {
                    '0%, 100%': { transform: 'scale(1)' },
                    '50%': { transform: 'scale(1.4)' },
                  },
                  transition: 'all 0.3s',
                }} />
                <Typography variant="caption" sx={{
                  fontSize: '0.6rem',
                  color: isActive ? domain.color : '#555',
                  mt: 0.3,
                  fontWeight: isActive ? 'bold' : 'normal',
                }}>
                  {domain.name}
                </Typography>
              </Box>
            );
          })}

          {/* Center dot */}
          <Box sx={{
            position: 'absolute',
            width: 6, height: 6,
            borderRadius: '50%',
            bgcolor: '#2196f3',
          }} />
        </Box>
      </CardContent>
    </Card>
  );
};

export default RadarScan;
