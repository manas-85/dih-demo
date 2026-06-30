/**
 * DIH (Digital Infrastructure Holdings) brand tokens.
 * Brand Red (#D02A2F) is logo-only; never use in UI fills or error states.
 */

export const DIH_COLORS = {
  petrol: '#005677',
  teal: '#3AC1CD',
  navy: '#1E293B',
  darkestTeal: '#003D52',
  orange: '#F99C24',
  forestGreen: '#1A8A5C',
  white: '#FFFFFF',
  pageTint: '#F7F9FC',
  cardFill: '#E8ECF1',
  warmCream: '#FFF8EE',
  mutedSlate: '#64748B',
  faintSlate: '#8896A6',
  bodyText: '#1E293B',
  divider: '#E2E8F0',
  /** Logo only — do not use in components */
  brandRed: '#D02A2F',
} as const;

/** Fixed accent order for charts and multi-series UI — never swap */
export const DIH_CHART_COLORS = [
  DIH_COLORS.petrol,
  DIH_COLORS.teal,
  DIH_COLORS.orange,
  DIH_COLORS.forestGreen,
] as const;

export const DIH_DARK = {
  pageBackground: DIH_COLORS.navy,
  pageTint: '#263245',
  cardFill: '#334155',
  bodyText: '#F1F5F9',
  mutedSlate: '#94A3B8',
  divider: '#475569',
} as const;

export const DIH_FONT_FAMILY = 'Arial, Helvetica, sans-serif';

export const DIH_SHAPE = {
  borderRadius: 8,
  /** Thin accent bar height — ~0.06in */
  accentBarHeight: 4,
} as const;

/** Typography scale from DIH brand guidelines (pt converted to rem, 16px root). */
export const DIH_TYPOGRAPHY = {
  title: '2.333rem',
  subtitle: '1.083rem',
  sectionLabel: '0.917rem',
  bodyLarge: '1.167rem',
  body: '0.917rem',
  stat: '2.5rem',
  caption: '0.75rem',
  footer: '0.667rem',
  tableHeader: '0.917rem',
  tableBody: '0.833rem',
  dataGridHeader: '0.917rem',
  dataGridCell: '0.833rem',
} as const;

/** Spacing rhythm — 8px base grid mapped from slide margins/gutters. */
export const DIH_SPACING = {
  unit: 8,
  outerMargin: 4,
  gutterTight: 1.5,
  gutterLoose: 2,
  cardPadding: 2,
  sectionGap: 3,
  blockGap: 3,
  inputMinHeight: 40,
} as const;
