/** Maps UI toggle option to API model name */
export const TOGGLE_TO_MODEL: Record<string, string> = {
  Insight: 'Athena Insight',
  Hub: 'Athenahub',
  'Portfolio Compass': 'Portfolio Compass',
  'Resource Intelligence': 'Resource Intelligence',
  'Market Pulse': 'Market Pulse',
  'Mesec - CDD': 'Mesec - CDD',
  'Performance Inbox': 'Performance Inbox',
};

/** Get the API model name for a given toggle option */
export function getModelForToggle(toggleOption: string): string {
  return TOGGLE_TO_MODEL[toggleOption] ?? 'Athenahub';
}

/** Maps API model name back to toggle option */
export const MODEL_TO_TOGGLE: Record<string, string> = {
  'Athena Insight': 'Insight',
  Athenahub: 'Hub',
  'Portfolio Compass': 'Portfolio Compass',
  'Resource Intelligence': 'Resource Intelligence',
  'Market Pulse': 'Market Pulse',
  'Mesec - CDD': 'Mesec - CDD',
  'Performance Inbox': 'Performance Inbox',
};

/** Get the toggle option for a given API model name */
export function getToggleForModel(model: string): string {
  return MODEL_TO_TOGGLE[model] ?? 'Hub';
}

/** Check if a toggle option uses the streaming API (not file-based modules like Safety/Asset/Lease) */
export function isModuleWithAPI(option: string): boolean {
  return (
    option === 'Hub' ||
    option === 'Insight' ||
    option === 'Portfolio Compass' ||
    option === 'Resource Intelligence' ||
    option === 'Market Pulse' ||
    option === 'Mesec - CDD' ||
    option === 'Performance Inbox'
  );
}

/** Email allowlist for AI Agents feature access */
export const AI_AGENTS_ALLOWED_EMAILS = [
  'shaukat@getfieldforce.com',
  'shaukat@augmentgroup.ai',
  'basit@getfieldforce.com',
  'basit@augmentgroup.ai',
  'demo@augmentgroup.ai',
  'jahanzaib.abdullah@getfieldforce.com',
  'farman.hasnain@getfieldforce.com',
];
