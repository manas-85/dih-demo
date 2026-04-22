import { alpha, type Theme } from '@mui/material';

/**
 * Soft multi-color radial gradient background used on the orchestrator
 * landing page and anywhere else that needs the branded hero effect.
 */
export function getHeroGradient(theme: Theme): string {
  return [
    `radial-gradient(ellipse at 10% 40%, ${alpha(theme.palette.primary.main, 0.10)}, transparent 55%)`,
    `radial-gradient(ellipse at 90% 30%, ${alpha('#a855f7', 0.08)}, transparent 55%)`,
    `radial-gradient(ellipse at 60% 90%, ${alpha('#ec4899', 0.06)}, transparent 45%)`,
    theme.palette.background.default,
  ].join(', ');
}
