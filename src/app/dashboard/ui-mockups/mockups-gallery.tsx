'use client';

import { alpha, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import Link from 'next/link';

const ACCENT_COLORS = ['#6366F1', '#9E77ED', '#2970FF', '#DC0069', '#10B981', '#F79009'];

function formatRouteName(route: string): string {
  const segment = route.split('/').pop() || '';
  return segment
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

interface MockupsGalleryProps {
  routes: string[];
}

export function MockupsGallery({ routes }: MockupsGalleryProps) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: isDark
          ? 'radial-gradient(ellipse at 20% 0%, rgba(99,102,241,0.08) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(220,0,105,0.06) 0%, transparent 60%)'
          : 'radial-gradient(ellipse at 20% 0%, rgba(99,102,241,0.06) 0%, transparent 60%), radial-gradient(ellipse at 80% 100%, rgba(220,0,105,0.04) 0%, transparent 60%)',
        px: { xs: 2, sm: 4, md: 6 },
        py: { xs: 4, md: 6 },
      }}
    >
      <Box sx={{ maxWidth: 1100, mx: 'auto' }}>
        {/* ── Header ── */}
        <Box
          sx={{
            mb: 6,
            textAlign: 'center',
            animation: 'fadeIn 0.6s ease-out both',
            '@keyframes fadeIn': {
              from: { opacity: 0, transform: 'translateY(-12px)' },
              to: { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1.5,
              mb: 2,
              px: 2,
              py: 0.75,
              borderRadius: 99,
              bgcolor: isDark ? alpha('#6366F1', 0.12) : alpha('#6366F1', 0.08),
              border: '1px solid',
              borderColor: isDark ? alpha('#6366F1', 0.2) : alpha('#6366F1', 0.12),
            }}
          >
            <DashboardRoundedIcon sx={{ fontSize: 18, color: '#6366F1' }} />
            <Typography variant="caption" fontWeight={600} sx={{ color: '#6366F1', letterSpacing: 0.5 }}>
              DESIGN GALLERY
            </Typography>
          </Box>

          <Typography
            variant="h3"
            fontWeight={800}
            sx={{
              background: 'linear-gradient(135deg, #6366F1 0%, #9E77ED 40%, #DC0069 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              mb: 1.5,
              fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' },
              lineHeight: 1.2,
            }}
          >
            UI Mockups
          </Typography>

          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 480, mx: 'auto' }}>
            Browse {routes.length} interactive mockup{routes.length !== 1 ? 's' : ''} built with the Augment design system
          </Typography>
        </Box>

        {/* ── Card grid ── */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              lg: 'repeat(3, 1fr)',
            },
            gap: 3,
            '@keyframes fadeInUp': {
              from: { opacity: 0, transform: 'translateY(24px)' },
              to: { opacity: 1, transform: 'translateY(0)' },
            },
          }}
        >
          {routes.map((route, idx) => {
            const accent = ACCENT_COLORS[idx % ACCENT_COLORS.length];
            const name = formatRouteName(route);

            return (
              <Card
                key={route}
                component={Link}
                href={route}
                sx={{
                  textDecoration: 'none',
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  p: 3,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  cursor: 'pointer',
                  animation: `fadeInUp 0.5s ${idx * 0.12}s both ease-out`,
                  transition: 'transform 0.3s cubic-bezier(0.4,0,0.2,1), box-shadow 0.3s cubic-bezier(0.4,0,0.2,1), border-color 0.3s ease',

                  /* Accent top bar */
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: 3,
                    background: `linear-gradient(90deg, ${accent}, ${alpha(accent, 0.4)})`,
                    transition: 'height 0.3s ease',
                  },

                  '&:hover': {
                    transform: 'translateY(-6px)',
                    boxShadow: `0 20px 40px ${alpha(accent, isDark ? 0.2 : 0.12)}`,
                    borderColor: alpha(accent, 0.4),
                    '&::before': { height: 4 },
                    '& .arrow-icon': {
                      transform: 'translate(3px, -3px)',
                      color: accent,
                    },
                  },
                }}
              >
                {/* Icon + badge row */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: 2.5,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: alpha(accent, isDark ? 0.15 : 0.08),
                      color: accent,
                      fontSize: 22,
                      fontWeight: 700,
                    }}
                  >
                    {name.charAt(0)}
                  </Box>
                  <ArrowOutwardRoundedIcon
                    className="arrow-icon"
                    sx={{
                      fontSize: 20,
                      color: 'text.disabled',
                      transition: 'transform 0.3s ease, color 0.3s ease',
                    }}
                  />
                </Box>

                {/* Title */}
                <Typography variant="subtitle1" fontWeight={700} color="text.primary" sx={{ lineHeight: 1.3 }}>
                  {name}
                </Typography>

                {/* Route path chip */}
                <Chip
                  label={route}
                  size="small"
                  sx={{
                    alignSelf: 'flex-start',
                    fontFamily: 'monospace',
                    fontSize: '0.75rem',
                    fontWeight: 500,
                    bgcolor: isDark ? alpha(accent, 0.1) : alpha(accent, 0.06),
                    color: isDark ? alpha(accent, 0.9) : alpha(accent, 0.8),
                    border: '1px solid',
                    borderColor: isDark ? alpha(accent, 0.15) : alpha(accent, 0.1),
                    height: 26,
                    '& .MuiChip-label': { px: 1.25 },
                  }}
                />
              </Card>
            );
          })}
        </Box>

        {/* ── Empty state ── */}
        {routes.length === 0 && (
          <Box
            sx={{
              textAlign: 'center',
              py: 10,
              animation: 'fadeIn 0.6s ease-out both',
            }}
          >
            <DashboardRoundedIcon sx={{ fontSize: 56, color: 'text.disabled', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No mockups yet
            </Typography>
            <Typography variant="body2" color="text.disabled" sx={{ mt: 0.5 }}>
              Add a folder with a page.tsx under ui-mockups/ to get started
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
