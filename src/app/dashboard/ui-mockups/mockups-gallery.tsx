'use client';

import { alpha, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import FolderRoundedIcon from '@mui/icons-material/FolderRounded';
import SmartToyRoundedIcon from '@mui/icons-material/SmartToyRounded';
import Link from 'next/link';

import type { DocEntry } from './page';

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
  docs: DocEntry[];
  claudeFiles: DocEntry[];
}

const DOC_ACCENT = '#2970FF';
const CLAUDE_ACCENT = '#DC0069';

export function MockupsGallery({ routes, docs, claudeFiles }: MockupsGalleryProps) {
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

        {/* ── Documents section ── */}
        {docs.length > 0 && (
          <>
            <Box
              sx={{
                mt: 8,
                mb: 4,
                textAlign: 'center',
                animation: 'fadeIn 0.6s 0.3s ease-out both',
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
                  bgcolor: isDark ? alpha(DOC_ACCENT, 0.12) : alpha(DOC_ACCENT, 0.08),
                  border: '1px solid',
                  borderColor: isDark ? alpha(DOC_ACCENT, 0.2) : alpha(DOC_ACCENT, 0.12),
                }}
              >
                <DescriptionRoundedIcon sx={{ fontSize: 18, color: DOC_ACCENT }} />
                <Typography variant="caption" fontWeight={600} sx={{ color: DOC_ACCENT, letterSpacing: 0.5 }}>
                  DOCUMENTATION
                </Typography>
              </Box>

              <Typography
                variant="h4"
                fontWeight={800}
                sx={{
                  background: `linear-gradient(135deg, ${DOC_ACCENT} 0%, #6366F1 100%)`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  color: 'transparent',
                  mb: 1,
                  fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' },
                  lineHeight: 1.3,
                }}
              >
                Project Documents
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {docs.length} document{docs.length !== 1 ? 's' : ''} from the docs folder
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  lg: 'repeat(3, 1fr)',
                },
                gap: 2.5,
              }}
            >
              {docs.map((doc, idx) => (
                <Card
                  key={`${doc.folder ?? ''}/${doc.fileName}`}
                  component="a"
                  href={`/api/docs?file=${encodeURIComponent(doc.filePath)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    textDecoration: 'none',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    p: 2.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    animation: `fadeInUp 0.4s ${idx * 0.06}s both ease-out`,
                    transition:
                      'transform 0.3s cubic-bezier(0.4,0,0.2,1), box-shadow 0.3s cubic-bezier(0.4,0,0.2,1), border-color 0.3s ease',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 2,
                      background: `linear-gradient(90deg, ${DOC_ACCENT}, ${alpha(DOC_ACCENT, 0.3)})`,
                      transition: 'height 0.3s ease',
                    },
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: `0 12px 28px ${alpha(DOC_ACCENT, isDark ? 0.15 : 0.1)}`,
                      borderColor: alpha(DOC_ACCENT, 0.3),
                      '&::before': { height: 3 },
                      '& .arrow-icon': {
                        transform: 'translate(2px, -2px)',
                        color: DOC_ACCENT,
                      },
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: alpha(DOC_ACCENT, isDark ? 0.15 : 0.08),
                      color: DOC_ACCENT,
                      flexShrink: 0,
                    }}
                  >
                    <DescriptionRoundedIcon sx={{ fontSize: 20 }} />
                  </Box>

                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      color="text.primary"
                      sx={{
                        lineHeight: 1.3,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {doc.name}
                    </Typography>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      {doc.folder && (
                        <Chip
                          icon={<FolderRoundedIcon sx={{ fontSize: '14px !important' }} />}
                          label={doc.folder}
                          size="small"
                          sx={{
                            height: 22,
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            bgcolor: isDark ? alpha('#9E77ED', 0.1) : alpha('#9E77ED', 0.06),
                            color: isDark ? alpha('#9E77ED', 0.9) : '#9E77ED',
                            border: '1px solid',
                            borderColor: isDark ? alpha('#9E77ED', 0.15) : alpha('#9E77ED', 0.1),
                            '& .MuiChip-label': { px: 0.75 },
                            '& .MuiChip-icon': { color: 'inherit', ml: 0.5 },
                          }}
                        />
                      )}
                      <Typography
                        variant="caption"
                        color="text.disabled"
                        sx={{
                          fontFamily: 'monospace',
                          fontSize: '0.7rem',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {doc.fileName}
                      </Typography>
                    </Box>
                  </Box>

                  <ArrowOutwardRoundedIcon
                    className="arrow-icon"
                    sx={{
                      fontSize: 18,
                      color: 'text.disabled',
                      flexShrink: 0,
                      transition: 'transform 0.3s ease, color 0.3s ease',
                    }}
                  />
                </Card>
              ))}
            </Box>
          </>
        )}

        {/* ── Claude config files section ── */}
        {claudeFiles.length > 0 && (
          <>
            <Box
              sx={{
                mt: 8,
                mb: 4,
                textAlign: 'center',
                animation: 'fadeIn 0.6s 0.5s ease-out both',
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
                  bgcolor: isDark ? alpha(CLAUDE_ACCENT, 0.12) : alpha(CLAUDE_ACCENT, 0.08),
                  border: '1px solid',
                  borderColor: isDark ? alpha(CLAUDE_ACCENT, 0.2) : alpha(CLAUDE_ACCENT, 0.12),
                }}
              >
                <SmartToyRoundedIcon sx={{ fontSize: 18, color: CLAUDE_ACCENT }} />
                <Typography variant="caption" fontWeight={600} sx={{ color: CLAUDE_ACCENT, letterSpacing: 0.5 }}>
                  CLAUDE CONFIG
                </Typography>
              </Box>

              <Typography
                variant="h4"
                fontWeight={800}
                sx={{
                  background: `linear-gradient(135deg, ${CLAUDE_ACCENT} 0%, #9E77ED 100%)`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  color: 'transparent',
                  mb: 1,
                  fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2rem' },
                  lineHeight: 1.3,
                }}
              >
                .claude Files
              </Typography>

              <Typography variant="body2" color="text.secondary">
                {claudeFiles.length} file{claudeFiles.length !== 1 ? 's' : ''} from the .claude folder
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, 1fr)',
                  lg: 'repeat(3, 1fr)',
                },
                gap: 2.5,
              }}
            >
              {claudeFiles.map((file, idx) => (
                <Card
                  key={`${file.folder ?? ''}/${file.fileName}`}
                  component="a"
                  href={`/api/docs?file=${encodeURIComponent(file.filePath)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    textDecoration: 'none',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    p: 2.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    animation: `fadeInUp 0.4s ${idx * 0.06}s both ease-out`,
                    transition:
                      'transform 0.3s cubic-bezier(0.4,0,0.2,1), box-shadow 0.3s cubic-bezier(0.4,0,0.2,1), border-color 0.3s ease',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: 2,
                      background: `linear-gradient(90deg, ${CLAUDE_ACCENT}, ${alpha(CLAUDE_ACCENT, 0.3)})`,
                      transition: 'height 0.3s ease',
                    },
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: `0 12px 28px ${alpha(CLAUDE_ACCENT, isDark ? 0.15 : 0.1)}`,
                      borderColor: alpha(CLAUDE_ACCENT, 0.3),
                      '&::before': { height: 3 },
                      '& .arrow-icon': {
                        transform: 'translate(2px, -2px)',
                        color: CLAUDE_ACCENT,
                      },
                    },
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: alpha(CLAUDE_ACCENT, isDark ? 0.15 : 0.08),
                      color: CLAUDE_ACCENT,
                      flexShrink: 0,
                    }}
                  >
                    <SmartToyRoundedIcon sx={{ fontSize: 20 }} />
                  </Box>

                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      color="text.primary"
                      sx={{
                        lineHeight: 1.3,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {file.name}
                    </Typography>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                      {file.folder && (
                        <Chip
                          icon={<FolderRoundedIcon sx={{ fontSize: '14px !important' }} />}
                          label={file.folder}
                          size="small"
                          sx={{
                            height: 22,
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            bgcolor: isDark ? alpha('#9E77ED', 0.1) : alpha('#9E77ED', 0.06),
                            color: isDark ? alpha('#9E77ED', 0.9) : '#9E77ED',
                            border: '1px solid',
                            borderColor: isDark ? alpha('#9E77ED', 0.15) : alpha('#9E77ED', 0.1),
                            '& .MuiChip-label': { px: 0.75 },
                            '& .MuiChip-icon': { color: 'inherit', ml: 0.5 },
                          }}
                        />
                      )}
                      <Typography
                        variant="caption"
                        color="text.disabled"
                        sx={{
                          fontFamily: 'monospace',
                          fontSize: '0.7rem',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {file.fileName}
                      </Typography>
                    </Box>
                  </Box>

                  <ArrowOutwardRoundedIcon
                    className="arrow-icon"
                    sx={{
                      fontSize: 18,
                      color: 'text.disabled',
                      flexShrink: 0,
                      transition: 'transform 0.3s ease, color 0.3s ease',
                    }}
                  />
                </Card>
              ))}
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}
