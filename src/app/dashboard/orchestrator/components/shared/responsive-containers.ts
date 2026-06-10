import { fluid } from '@/lib/utils/fluid';

export const chat = {
  padding: 'clamp(6px, calc(4cqi - 24px), 24px)',
  // Desktop: percentage dominates. Mobile: 480px floor exceeds parent,
  // so parent constrains to ~100% (minus padding).
  messageMax: 'min(100%, max(80%, 480px))',
  // Mobile: 100%-16px ≈ 95% (wide, like first image). Desktop: 70% dominates.
  bubbleMax: 'min(calc(100% - 36px), max(70%, 480px))',
  landingInputMax: 'min(100%, 680px)',
  chatInputMax: 'max(85%, 480px)',
  suggestionsMax: 'min(100%, 720px)',
  actionBarMax: 'min(100%, 680px)',
  fontSize: fluid.font(14, 16),
  headlineFont: 'clamp(1.5rem, 1rem + 1.5vw, 2.2917rem)',
  subtitleFont: 'clamp(1rem, 0.5rem + 1.5vw, 1.45rem)',
  iconSize: fluid.size(28, 36),
  toolbarTitleMax: fluid.size(140, 280),
  gap: fluid.space(6, 8),
  carouselHeight: fluid.sizeVw(30, 48),
};
