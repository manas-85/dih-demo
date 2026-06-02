/**
 * Orchestrator constants — single source of truth for magic numbers,
 * timing values, threshold values, error messages, and layout dimensions
 * used across the orchestrator module.
 */

// ── Timing (milliseconds) ────────────────────────────────────────────

/** Interval for 1-second countdown ticks (rate limit, confirmation, retry). */
export const COUNTDOWN_INTERVAL_MS = 1_000;

/** Delay before draining the next queued message after streaming ends. */
export const QUEUE_DRAIN_DELAY_MS = 50;

/** Delay before invalidating conversation history after a stream completes. */
export const HISTORY_INVALIDATION_DELAY_MS = 800;

/** How long the execution-mode label stays visible after switching modes. */
export const MODE_LABEL_VISIBILITY_MS = 3_000;

/** Carousel text rotation interval on the landing page. */
export const CAROUSEL_ROTATION_MS = 3_000;

/** Minimum interval (ms) between typewriter animation frames. */
export const TYPEWRITER_FRAME_MS = 30;

/** Row-reveal animation: minimum frame interval (ms). */
export const ROW_REVEAL_MIN_FRAME_MS = 30;

/** Row-reveal animation: total animation budget (ms) spread across rows. */
export const ROW_REVEAL_BUDGET_MS = 800;

// ── Typewriter tuning ────────────────────────────────────────────────

/** Divisor for gap → step calculation while streaming (slower, natural pace). */
export const TYPEWRITER_STREAMING_DIVISOR = 5;

/** Divisor for gap → step calculation after streaming ends (faster drain). */
export const TYPEWRITER_DRAINING_DIVISOR = 3;

/** Minimum characters revealed per typewriter tick. */
export const TYPEWRITER_MIN_STEP = 2;

// ── Confirmation card thresholds ─────────────────────────────────────

/** Seconds remaining before the timer turns red (critical). */
export const TIMER_CRITICAL_SECONDS = 30;

/** Seconds remaining before the timer turns amber (warning). */
export const TIMER_WARNING_SECONDS = 120;

/** Total confirmation TTL in seconds (5 minutes). */
export const CONFIRMATION_TTL_SECONDS = 300;

// ── Layout dimensions ────────────────────────────────────────────────

/** Side panel width in pixels (desktop). */
export const SIDE_PANEL_WIDTH = 340;

/** Side panel width for medium screens (tablets). */
export const SIDE_PANEL_WIDTH_MD = 300;

/** Side panel width for small screens (large phones). */
export const SIDE_PANEL_WIDTH_SM = 280;

/** DataGrid row height in pixels. */
export const GRID_ROW_HEIGHT = 52;

/** DataGrid toolbar height in pixels. */
export const GRID_TOOLBAR_HEIGHT = 56;

/** DataGrid header row height in pixels. */
export const GRID_HEADER_HEIGHT = 56;

/** Maximum height for data grid components. */
export const GRID_MAX_HEIGHT = 500;

/** Carousel item height — small viewports. */
export const CAROUSEL_ITEM_HEIGHT_SM = 30;

/** Carousel item height — large viewports. */
export const CAROUSEL_ITEM_HEIGHT_LG = 48;

// ── Error messages ───────────────────────────────────────────────────

export const RATE_LIMIT_FALLBACK_MESSAGE =
  'Please contact your administrator or try again in a few minutes.';

export const CONNECTION_FAILED_MESSAGE = 'Connection failed';

export const FAILED_LOAD_CONVERSATION_MESSAGE = 'Failed to load conversation';

export const FAILED_LOAD_OLDER_MESSAGES = 'Failed to load older messages';

export const CLEAR_FAILED_STEPS_MESSAGE = 'Clear failed steps';

// ── Markers ──────────────────────────────────────────────────────────

/** Content marker emitted by the backend when a response is stopped. */
export const STOPPED_CONTENT_MARKER = '[Stopped]';

// ── Document type → color mapping ────────────────────────────────────

export const DOC_TYPE_COLORS: Record<string, string> = {
  Spreadsheet: '#4CAF50',
  PDF: '#F44336',
  Document: '#2196F3',
  Presentation: '#FF9800',
  Text: '#78909C',
  Data: '#7C4DFF',
  File: '#9E9E9E',
};

/** Fallback color for modules without a configured color. */
export const MODULE_FALLBACK_COLOR = '#888';
