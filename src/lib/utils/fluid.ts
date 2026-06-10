/**
 * Fluid CSS helpers — zero-condition responsive values using clamp() and
 * container-query-inline (cqi) units. Components using these values
 * automatically scale with their nearest container (containerType: inline-size)
 * or the viewport (vw variant), with no media queries or breakpoint objects.
 */

export const fluid = {
  /** clamp(minPx, scale·cqi, maxPx) — scales with container inline size */
  size: (min: number, max: number, scale = 2) =>
    `clamp(${min}px, ${scale}cqi, ${max}px)`,

  /** Same as size() but viewport-relative — for top-level layout elements */
  sizeVw: (min: number, max: number, scale = 2) =>
    `clamp(${min}px, ${scale}vw, ${max}px)`,

  /** Font-optimized: blends rem base with cqi for accessibility + fluidity */
  font: (min: number, max: number) =>
    `clamp(${min}px, 0.5rem + 1cqi, ${max}px)`,

  /** Spacing that guarantees a usable minimum (padding, margin, gap) */
  space: (min: number, max: number) =>
    `clamp(${min}px, 1.5cqi, ${max}px)`,
};

/** Apply to a parent Box's sx to make children's cqi units resolve to it */
export const containerInline = {
  containerType: 'inline-size' as const,
};

/** Auto-reflowing grid: columns collapse from N → 1 as container shrinks */
export const autoGrid = (minItemWidth = 180) =>
  `repeat(auto-fit, minmax(min(100%, ${minItemWidth}px), 1fr))`;
