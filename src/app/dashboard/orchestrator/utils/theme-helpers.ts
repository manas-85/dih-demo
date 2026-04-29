import { alpha, type Theme } from '@mui/material';
import type { ExecutionMode } from '../types/orchestrator';

/**
 * Soft multi-color radial gradient background used on the orchestrator
 * landing page and anywhere else that needs the branded hero effect.
 * Switches palette between orchestrate (pink/purple) and copilot (blue/cyan).
 */
export function getHeroGradient(theme: Theme, mode?: ExecutionMode): string {
  if (mode === 'copilot') {
    return [
      `radial-gradient(ellipse at 10% 40%, ${alpha(theme.palette.info.main, 0.10)}, transparent 55%)`,
      `radial-gradient(ellipse at 90% 30%, ${alpha('#06b6d4', 0.08)}, transparent 55%)`,
      `radial-gradient(ellipse at 60% 90%, ${alpha('#3b82f6', 0.06)}, transparent 45%)`,
      theme.palette.background.default,
    ].join(', ');
  }

  return [
    `radial-gradient(ellipse at 10% 40%, ${alpha(theme.palette.primary.main, 0.10)}, transparent 55%)`,
    `radial-gradient(ellipse at 90% 30%, ${alpha('#a855f7', 0.08)}, transparent 55%)`,
    `radial-gradient(ellipse at 60% 90%, ${alpha('#ec4899', 0.06)}, transparent 45%)`,
    theme.palette.background.default,
  ].join(', ');
}
