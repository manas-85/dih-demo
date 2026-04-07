/**
 * Mock scenario runner — setTimeout/callback based (no async generators).
 *
 * All hardcoded data from orchestrator-frontend-vision.jsx.
 * No API calls, no network, pure frontend mockup.
 */

import type { MockSSEEvent, ProgressStep } from '../types/orchestrator';

// ---------------------------------------------------------------------------
// Vision data — pulled verbatim from orchestrator-frontend-vision.jsx
// ---------------------------------------------------------------------------

const LOCATIONS = [
  { code: 'ANA_CA_DST_001', name: 'Anaheim Distribution Center', city: 'Anaheim', state: 'CA', type: 'Warehouse' },
  { code: 'ANA_CA_RET_042', name: 'Anaheim Retail Store #42', city: 'Anaheim', state: 'CA', type: 'Retail' },
  { code: 'ANA_CA_WRH_007', name: 'Anaheim Warehouse B', city: 'Anaheim', state: 'CA', type: 'Storage' },
  { code: 'ANA_CA_CST_331', name: 'Anaheim Cell Tower 331', city: 'Anaheim', state: 'CA', type: 'Cell Sites' },
  { code: 'ANA_CA_OFC_012', name: 'Anaheim Regional Office', city: 'Anaheim', state: 'CA', type: 'Office' },
];

const TICKETS = [
  { id: 'EMA-000028', summary: 'HVAC Unit B3 — Compressor failure', status: 'In Progress', priority: 'High', assignee: 'John Smith', location: 'Anaheim Distribution Center', updated: 'Mar 9, 2026' },
  { id: 'EMA-000029', summary: 'Loading dock door #4 stuck', status: 'Open', priority: 'Medium', assignee: 'Jane Doe', location: 'Anaheim Warehouse B', updated: 'Mar 10, 2026' },
  { id: 'EMA-000030', summary: 'Parking lot light pole damaged', status: 'Open', priority: 'Low', assignee: 'Unassigned', location: 'Anaheim Retail Store #42', updated: 'Mar 11, 2026' },
];

const CONFIRMATION_FIELDS = [
  { label: 'Asset Type', value: 'Digital Media', resolved: false, raw: '' },
  { label: 'Part Name', value: 'Test Router', resolved: false, raw: '' },
  { label: 'Manufacturer', value: 'Cisco Systems', resolved: true, raw: 'cisco', code: '' },
  { label: 'Location', value: 'Anaheim Distribution Center', resolved: true, raw: 'anaheim', code: 'ANA_CA_DST_001' },
  { label: 'Serialized', value: 'No', resolved: false, raw: '' },
  { label: 'Quantity', value: '1', resolved: false, raw: '' },
  { label: 'EIA', value: 'Visual', resolved: true, raw: '', code: '' },
];

const PROGRESS_STEPS = [
  { label: 'Resolving manufacturer', detail: "'cisco' → Cisco Systems (ID: mfg-0042)" },
  { label: 'Resolving location', detail: "'anaheim dist' → Anaheim Distribution Center (ANA_CA_DST_001)" },
  { label: 'Resolving EIA dropdown', detail: "'visual' → Visual (ID: eia-007)" },
  { label: 'Building payload', detail: '8 field responses, 3 dropdowns resolved' },
  { label: 'Creating asset', detail: 'Submitting to system...' },
  { label: 'Complete', detail: 'DM-057331 created' },
];

const FORM_FIELDS = [
  { name: 'part_name', label: 'Part Name', options: null, required: true },
  { name: 'manufacturer', label: 'Manufacturer', options: ['Cisco Systems', 'Juniper Networks', 'Nokia', 'Ericsson', 'Huawei'], required: true },
  { name: 'serial', label: 'Serial #', options: null, required: true },
  { name: 'quantity', label: 'Quantity', options: null, required: true },
  { name: 'serialized', label: 'Serialized', options: ['Yes', 'No'], required: true },
  { name: 'eia', label: 'EIA Assessment', options: ['Visual', 'Full Assessment', 'Waived', 'Pending'], required: true },
  { name: 'location', label: 'Location', options: null, required: false },
  { name: 'description', label: 'Description', options: null, required: true },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

let demoConvCounter = 0;
function nextConvId(): string {
  demoConvCounter += 1;
  return `demo-${Date.now()}-${demoConvCounter}`;
}

/** Session-level request counter — decrements by 1 per call. */
let remainingRequests = 50;
function useRequest(): number {
  if (remainingRequests > 0) remainingRequests -= 1;
  return remainingRequests;
}

/** Split text into small chunks that look like LLM token output. */
function tokenize(text: string): string[] {
  const chunks: string[] = [];
  let i = 0;
  while (i < text.length) {
    const len = Math.min(1 + Math.floor(Math.random() * 5), text.length - i);
    let end = i + len;
    const spaceIdx = text.indexOf(' ', end);
    if (spaceIdx !== -1 && spaceIdx - end < 3) end = spaceIdx + 1;
    chunks.push(text.slice(i, end));
    i = end;
  }
  return chunks;
}

/** Build token events from a text string with ~30ms per chunk. */
function tokensFrom(text: string): Array<{ event: MockSSEEvent; delayMs: number }> {
  return tokenize(text).map((chunk) => ({
    event: { event: 'token' as const, data: { content: chunk } },
    delayMs: 18 + Math.floor(Math.random() * 30),
  }));
}

let callIdCounter = 0;
function nextCallId(): string {
  callIdCounter += 1;
  return `call_${Date.now()}_${callIdCounter}`;
}

/** Emit a tool_call → status:calling_tool → status:executing_tool → tool_result sequence. */
function toolCallSequence(
  name: string,
  args: Record<string, unknown>,
  resultContent: unknown,
  delayExec = 800,
): QueueItem[] {
  const callId = nextCallId();
  return [
    { event: { event: 'tool_call', data: { name, args, call_id: callId } }, delayMs: 100 },
    { event: { event: 'status', data: { state: 'calling_tool', tool: name } }, delayMs: 150 },
    { event: { event: 'status', data: { state: 'executing_tool', tool: name } }, delayMs: 300 },
    { event: { event: 'tool_result', data: { name, call_id: callId, content: JSON.stringify(resultContent) } }, delayMs: delayExec },
  ];
}

/** Thinking reasoning content per scenario. */
const THINKING: Record<string, string> = {
  tickets: `The user wants to see emergency tickets at Anaheim.\nI need to call list_tickets with status=Open, priority=High, and filter by Anaheim locations.\nLet me check what ticket types match "emergency" — that maps to the EMA prefix.`,
  assets: `The user is asking about digital media assets.\nI should call list_assets filtered by type "Digital Media" to get a summary.\nI'll also compute some aggregate stats from the response.`,
  create_asset: `The user wants to create a digital media asset called "Test Router" at Anaheim.\nI need to resolve the manufacturer "cisco" to Cisco Systems, and "anaheim" to the Anaheim Distribution Center location.\nLet me build the confirmation payload with all resolved fields.`,
  create_ticket: `The user wants to create a ticket.\nI need to extract the title, determine priority, and resolve the location.\nThis is a write operation so I'll need confirmation before executing.`,
  locations: `The user mentioned "Anaheim" which matches multiple locations in the system.\nI should search for all locations matching "anaheim" and present them for disambiguation.\nLet me call list_locations with the search query.`,
  overdue: `The user is asking about overdue maintenance tasks.\nI need to query tickets with status "overdue" and type "maintenance".\nI'll show the top results first and offer to show the full list.`,
  form_info: `The user wants to know what fields are needed to create a Digital Media asset.\nI should look up the form configuration for the Digital Media asset type.\nLet me retrieve the required and optional fields.`,
  generic: `The user's request doesn't match a specific tool.\nI'll provide an overview of what I can help with — tickets, assets, locations, and reports.\nLet me format this as a helpful summary.`,
};

/** Emit thinking events — streamed in small chunks like real LLM reasoning. */
function thinkingEvents(scenario: string): QueueItem[] {
  const text = THINKING[scenario] || THINKING.generic;
  const lines = text.split('\n');
  const items: QueueItem[] = [];
  let accumulated = '';
  for (const line of lines) {
    accumulated += (accumulated ? '\n' : '') + line;
    items.push({
      event: { event: 'thinking' as const, data: { content: accumulated } },
      delayMs: 300 + Math.floor(Math.random() * 200),
    });
  }
  return items;
}

/** Emit metadata event (token usage stats). */
function metadataEvent(inputTokens = 0, outputTokens = 0): QueueItem {
  const inp = inputTokens || 2000 + Math.floor(Math.random() * 4000);
  const out = outputTokens || 50 + Math.floor(Math.random() * 200);
  return {
    event: { event: 'metadata', data: { input_tokens: inp, output_tokens: out, total_tokens: inp + out } },
    delayMs: 20,
  };
}

// ---------------------------------------------------------------------------
// Scenario detection
// ---------------------------------------------------------------------------

const ACTION_WORDS  = /\b(creates?|add|make|submit|updates?|change|edit|modify|delete|remove|close|assign|cancel)\b/i;
const TICKET_WORDS  = /\b(tickets?|issues?|bugs?|tasks?|requests?|incidents?|emergency|work\s*orders?)\b/i;
const ASSET_WORDS   = /\b(assets?|devices?|routers?|equipment|hardware|parts?|digital\s*media)\b/i;
const LOC_WORDS     = /\b(locations?|sites?|anaheim|warehouses?|buildings?|offices?|distribution|retail|cell\s*towers?)\b/i;
const OVERDUE_WORDS = /\b(overdue|maintenance|pending|due|schedule)\b/i;
const FULL_LIST_WORDS = /\b(full list|show all|see all|view all|show more|see more|9 more|rest)\b/i;
const FORM_WORDS    = /\b(form|fields|schema|fill|input)\b/i;
const SCHEMA_FORM_WORDS = /\b(schema\s*aware|schema\s*form)\b/i;

// Edge-case trigger words (user can type these to demo error states)
const RATE_LIMIT_WORDS    = /\b(rate\s*limit|quota\s*exceeded|too\s*many)\b/i;
const SERVICE_ERROR_WORDS = /\b(service\s*error|server\s*down|503|502|outage)\b/i;
const AUTH_ERROR_WORDS    = /\b(auth\s*error|session\s*expired|401|unauthorized)\b/i;
const BUSY_WORDS          = /\b(busy|concurrent|locked|another\s*tab)\b/i;
const TOKEN_REFRESH_WORDS = /\b(refresh\s*token|renew\s*session|token\s*refresh)\b/i;

type Scenario =
  | 'create_asset' | 'create_ticket' | 'tickets' | 'assets' | 'locations'
  | 'overdue' | 'overdue_full' | 'field_info_assets' | 'field_info_tickets' | 'field_info_locations' | 'schema_form'
  | 'rate_limit' | 'service_error' | 'auth_error' | 'busy' | 'token_refresh'
  | 'generic';

function detectScenario(message: string): Scenario {
  const lower = message.toLowerCase();
  const hasAction = ACTION_WORDS.test(lower);
  const hasAsset  = ASSET_WORDS.test(lower);
  const hasTicket = TICKET_WORDS.test(lower);
  const hasLoc    = LOC_WORDS.test(lower);

  // Edge-case demos (check first so they take priority)
  if (RATE_LIMIT_WORDS.test(lower))    return 'rate_limit';
  if (SERVICE_ERROR_WORDS.test(lower)) return 'service_error';
  if (AUTH_ERROR_WORDS.test(lower))    return 'auth_error';
  if (BUSY_WORDS.test(lower))          return 'busy';
  if (TOKEN_REFRESH_WORDS.test(lower)) return 'token_refresh';

  if (SCHEMA_FORM_WORDS.test(lower)) return 'schema_form';
  if (FORM_WORDS.test(lower)) {
    if (hasTicket) return 'field_info_tickets';
    if (hasLoc)    return 'field_info_locations';
    return 'field_info_assets'; // default to assets
  }
  if (FULL_LIST_WORDS.test(lower))  return 'overdue_full';
  if (hasAction && hasAsset)  return 'create_asset';
  if (hasAction && hasTicket) return 'create_ticket';
  if (hasAction && hasLoc)    return 'create_asset';
  if (hasTicket)              return 'tickets';
  if (hasAsset)               return 'assets';
  if (hasLoc)                 return 'locations';
  if (OVERDUE_WORDS.test(lower))   return 'overdue';
  return 'generic';
}

// ---------------------------------------------------------------------------
// Response text builders
// ---------------------------------------------------------------------------

function buildTicketResultCardQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `Found ${TICKETS.length} emergency tickets across Anaheim locations:`;

  q.push(...thinkingEvents('tickets'));
  q.push(...toolCallSequence(
    'list_tickets',
    { status: 'Open', priority: 'High', location: 'Anaheim' },
    { tickets: TICKETS, total_count: TICKETS.length, page: 1, page_size: 10 },
  ));
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 400;
  q.push(...tokens);

  q.push({
    event: {
      event: 'result_card',
      data: {
        label: 'Emergency (EMA)',
        total: TICKETS.length,
        tickets: TICKETS.map((t) => ({
          id: t.id,
          summary: t.summary,
          status: t.status,
          priority: t.priority,
          assignee: t.assignee,
          location: t.location,
          updated: t.updated,
        })),
      },
    },
    delayMs: 100,
  });

  q.push(metadataEvent());
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests } }, delayMs: 50 });
  return q;
}

// ---- Asset response: text + 2 tables ----

function buildAssetQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `Here's a summary of digital media assets in the system:`;
  q.push(...thinkingEvents('assets'));
  q.push(...toolCallSequence('list_assets', { type: 'Digital Media' }, { assets: [], total_count: 1247, page: 1, page_size: 10 }));
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 400;
  q.push(...tokens);

  q.push({
    event: { event: 'table_data', data: {
      title: 'Asset Summary',
      columns: [{ key: 'metric', label: 'Metric' }, { key: 'count', label: 'Count' }, { key: 'pct', label: '%' }],
      rows: [
        { metric: 'Total assets', count: '1,247', pct: '100%' },
        { metric: 'Active', count: '1,102', pct: '88.4%' },
        { metric: 'Under maintenance', count: '98', pct: '7.9%' },
        { metric: 'Decommissioned', count: '47', pct: '3.8%' },
      ],
    }}, delayMs: 100,
  });

  q.push({
    event: { event: 'table_data', data: {
      title: 'Top Manufacturers',
      columns: [{ key: 'manufacturer', label: 'Manufacturer' }, { key: 'assets', label: 'Assets' }],
      rows: [
        { manufacturer: 'Cisco Systems', assets: 412 },
        { manufacturer: 'Juniper Networks', assets: 298 },
        { manufacturer: 'Nokia', assets: 187 },
        { manufacturer: 'Ericsson', assets: 156 },
        { manufacturer: 'Others', assets: 194 },
      ],
    }}, delayMs: 100,
  });

  const outro = `Average asset age is 3.3 years with a fault rate of 7.19%. Would you like to drill into a specific asset type or location?`;
  q.push(...tokensFrom(outro).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
  q.push(metadataEvent());
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests, reply: intro + '\n\n' + outro } }, delayMs: 50 });
  return q;
}

// ---- Overdue: text + table (3 rows) ----

const OVERDUE_ROWS_SHORT = [
  { id: 'MT-004211', task: 'Quarterly HVAC filter replacement', location: 'Anaheim Distribution Center', due: 'Feb 15, 2026', overdue: '14 days' },
  { id: 'MT-004215', task: 'Annual fire suppression inspection', location: 'Anaheim Warehouse B', due: 'Feb 20, 2026', overdue: '9 days' },
  { id: 'MT-004218', task: 'Generator load-bank test', location: 'Anaheim Cell Tower 331', due: 'Feb 28, 2026', overdue: '1 day' },
];

const OVERDUE_ROWS_FULL = [
  ...OVERDUE_ROWS_SHORT,
  { id: 'MT-004220', task: 'Elevator annual certification', location: 'Anaheim Regional Office', due: 'Mar 1, 2026', overdue: '1 day' },
  { id: 'MT-004222', task: 'Roof drainage system cleaning', location: 'Anaheim Retail Store #42', due: 'Feb 10, 2026', overdue: '19 days' },
  { id: 'MT-004225', task: 'Emergency lighting battery test', location: 'Anaheim Warehouse B', due: 'Feb 18, 2026', overdue: '11 days' },
  { id: 'MT-004227', task: 'Sprinkler system pressure test', location: 'Anaheim Distribution Center', due: 'Feb 22, 2026', overdue: '7 days' },
  { id: 'MT-004230', task: 'Parking garage structural check', location: 'Anaheim Retail Store #42', due: 'Feb 25, 2026', overdue: '4 days' },
  { id: 'MT-004232', task: 'UPS battery replacement', location: 'Anaheim Cell Tower 331', due: 'Feb 12, 2026', overdue: '17 days' },
  { id: 'MT-004235', task: 'Water heater flush', location: 'Anaheim Regional Office', due: 'Feb 14, 2026', overdue: '15 days' },
  { id: 'MT-004237', task: 'Exterior paint touch-up', location: 'Anaheim Distribution Center', due: 'Feb 20, 2026', overdue: '9 days' },
  { id: 'MT-004240', task: 'Security camera lens cleaning', location: 'Anaheim Warehouse B', due: 'Feb 26, 2026', overdue: '3 days' },
];

const OVERDUE_COLUMNS = [
  { key: 'id', label: 'ID' },
  { key: 'task', label: 'Task' },
  { key: 'location', label: 'Location' },
  { key: 'due', label: 'Due Date' },
  { key: 'overdue', label: 'Overdue' },
];

function buildOverdueQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `Found 12 overdue maintenance tasks (showing top 3):`;
  q.push(...thinkingEvents('overdue'));
  q.push(...toolCallSequence('list_tickets', { status: 'overdue', type: 'maintenance' }, { tickets: OVERDUE_ROWS_SHORT, total_count: 12 }));
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 400;
  q.push(...tokens);
  q.push({ event: { event: 'table_data', data: { title: 'Overdue Maintenance Tasks', columns: OVERDUE_COLUMNS, rows: OVERDUE_ROWS_SHORT, totalCount: 12 } }, delayMs: 100 });
  const outro = `Say "show full list" to see all 12 tasks, or I can assign them to a technician.`;
  q.push(...tokensFrom(outro).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
  q.push(metadataEvent());
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests } }, delayMs: 50 });
  return q;
}

function buildOverdueFullQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `Here are all 12 overdue maintenance tasks:`;
  q.push(...thinkingEvents('overdue'));
  q.push(...toolCallSequence('list_tickets', { status: 'overdue', type: 'maintenance', page_size: 50 }, { tickets: OVERDUE_ROWS_FULL, total_count: 12 }));
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 400;
  q.push(...tokens);
  q.push({ event: { event: 'table_data', data: { title: 'All Overdue Maintenance Tasks', columns: OVERDUE_COLUMNS, rows: OVERDUE_ROWS_FULL } }, delayMs: 100 });
  const outro = `Would you like to assign these to a technician or export the list?`;
  q.push(...tokensFrom(outro).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
  q.push(metadataEvent());
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests } }, delayMs: 50 });
  return q;
}

// ---- Form info: text + table ----

function buildFieldInfoQueue(module: 'assets' | 'tickets' | 'locations', convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const labels = { assets: 'asset', tickets: 'ticket', locations: 'location' };
  const intro = `Here are the fields required to create a ${labels[module]}:`;
  q.push(...thinkingEvents('form_info'));
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 800;
  q.push(...tokens);
  q.push({ event: { event: 'field_info', data: { module } }, delayMs: 200 });
  const outro = `You can provide all values in a single message, or I can walk you through them one by one.`;
  q.push(...tokensFrom(outro).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
  q.push(metadataEvent());
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests } }, delayMs: 50 });
  return q;
}

// ---- Schema-aware form ----

function buildSchemaFormQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `Here's the form for Digital Media. Required fields are marked.`;
  q.push(...thinkingEvents('form_info'));
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 1000;
  q.push(...tokens);

  q.push({
    event: {
      event: 'form_data',
      data: {
        title: 'Create Digital Media Asset',
        badge: 'DM',
        submitLabel: 'Create Asset',
        fields: FORM_FIELDS.map((f) => ({
          name: f.name,
          label: f.label,
          type: f.name === 'description'
            ? 'textarea' as const
            : f.options
              ? 'select' as const
              : 'text' as const,
          options: f.options,
          required: f.required,
        })),
      },
    },
    delayMs: 200,
  });

  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests } }, delayMs: 50 });
  return q;
}

// ---- Generic: text + table ----

function buildGenericQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `Here's everything I can do. Try any of the example queries below:`;
  q.push(...thinkingEvents('generic'));
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 800;
  q.push(...tokens);

  // Core actions
  q.push({
    event: { event: 'table_data', data: {
      title: 'Core Actions',
      columns: [{ key: 'action', label: 'Action' }, { key: 'example', label: 'Try typing' }, { key: 'events', label: 'What happens' }],
      rows: [
        { action: 'Search tickets', example: 'Show me open emergency tickets at Anaheim', events: 'Thinking → Tool call → Result cards' },
        { action: 'Create asset', example: 'Create a digital media asset called Test Router at Anaheim', events: 'Thinking → Confirmation → Progress → Done' },
        { action: 'Create ticket', example: 'Create a ticket for Login bug', events: 'Thinking → Confirmation card' },
        { action: 'Browse locations', example: 'Show me all Anaheim locations', events: 'Thinking → Tool call → Disambiguation picker' },
        { action: 'List assets', example: 'What assets are at the distribution center?', events: 'Thinking → Tool call → Data tables' },
        { action: 'Overdue tasks', example: 'Show overdue maintenance tasks', events: 'Thinking → Tool call → Table with "Show all" button' },
        { action: 'Show full list', example: 'Show full list', events: 'Expands partial table to all 12 rows' },
      ],
    }}, delayMs: 100,
  });

  // Schema & field info
  q.push({
    event: { event: 'table_data', data: {
      title: 'Schema & Forms',
      columns: [{ key: 'action', label: 'Action' }, { key: 'example', label: 'Try typing' }, { key: 'events', label: 'What happens' }],
      rows: [
        { action: 'Asset field info', example: 'What fields do I need to create an asset?', events: 'Fetches real API → Field info table' },
        { action: 'Ticket field info', example: 'What fields do I need for a ticket?', events: 'Fetches real API → Field info table' },
        { action: 'Location field info', example: 'What fields does a location have?', events: 'Fetches real API → Field info table' },
        { action: 'Schema aware form', example: 'Schema aware form', events: 'Module picker → Type picker → Live form from API' },
      ],
    }}, delayMs: 100,
  });

  // Edge cases & errors
  q.push({
    event: { event: 'table_data', data: {
      title: 'Edge Cases & Error States',
      columns: [{ key: 'action', label: 'Scenario' }, { key: 'example', label: 'Try typing' }, { key: 'events', label: 'What happens' }],
      rows: [
        { action: 'Rate limit', example: 'rate limit', events: 'Error card + 45s retry countdown + input disabled' },
        { action: 'Service error', example: 'service error', events: 'Error card: upstream unavailable + retry button' },
        { action: 'Auth error', example: 'auth error', events: 'Error card: session expired' },
        { action: 'Busy conflict', example: 'busy', events: 'Error card: conversation active in another tab' },
        { action: 'Token refresh', example: 'refresh token', events: 'Mid-stream token refresh (transparent)' },
        { action: 'Unclear response', example: 'Type "maybe" after a confirmation', events: 'Reprompt up to 3x then auto-cancel' },
        { action: 'Confirmation expiry', example: 'Wait 5 min on a confirmation', events: 'Timer runs out → expired badge + buttons removed' },
      ],
    }}, delayMs: 100,
  });

  q.push(metadataEvent());
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests } }, delayMs: 50 });
  return q;
}

// ---------------------------------------------------------------------------
// Event queue builders — each returns an array of { event, delayMs }
// ---------------------------------------------------------------------------

type QueueItem = { event: MockSSEEvent; delayMs: number };

function buildTextQueue(text: string, convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  q.push(...thinkingEvents('generic'));
  q.push(...tokensFrom(text).map((t, i) => ({ ...t, delayMs: i === 0 ? 1200 : t.delayMs })));
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests, reply: text } }, delayMs: 50 });
  return q;
}

function buildDisambiguationQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `I found multiple locations matching 'anaheim'. Which one did you mean?`;
  q.push(...thinkingEvents('locations'));
  q.push(...toolCallSequence('list_locations', { search: 'anaheim' }, { locations: LOCATIONS, total_count: 194 }));
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 400;
  q.push(...tokens);
  q.push({
    event: {
      event: 'disambiguation',
      data: {
        prompt: intro,
        total_matches: 194,
        options: LOCATIONS.map((l) => ({ code: l.code, name: l.name, city: l.city, state: l.state, type: l.type })),
      },
    },
    delayMs: 100,
  });
  q.push(metadataEvent());
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests } }, delayMs: 50 });
  return q;
}

/** Emit incremental progress events — each one bumps active_step forward. */
function progressEvents(title: string, steps: ProgressStep[], stepDelay: number): QueueItem[] {
  const items: QueueItem[] = [];
  for (let i = 0; i < steps.length; i++) {
    items.push({
      event: {
        event: 'progress',
        data: { title, steps, active_step: i },
      },
      delayMs: i === 0 ? 400 : stepDelay + Math.floor(Math.random() * 300),
    });
  }
  return items;
}

function buildAssetConfirmationQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `I've resolved all the values from your request. Here's what I'll create:`;
  q.push(...thinkingEvents('create_asset'));
  q.push(...tokensFrom(intro).map((t, i) => ({ ...t, delayMs: i === 0 ? 300 : t.delayMs })));

  const args: Record<string, unknown> = {};
  for (const f of CONFIRMATION_FIELDS) {
    const key = f.label.toLowerCase().replace(/\s+/g, '_');
    args[key] = f.resolved ? `${f.value} (resolved from "${f.raw}")` : f.value;
    if (f.code) args[`${key}_code`] = f.code;
  }

  // Contract: tool_call → status:calling_tool → status:awaiting_confirmation → confirmation → metadata → done
  const callId = nextCallId();
  q.push({ event: { event: 'tool_call', data: { name: 'create_digital_media_asset', args, call_id: callId } }, delayMs: 100 });
  q.push({ event: { event: 'status', data: { state: 'calling_tool', tool: 'create_digital_media_asset' } }, delayMs: 150 });
  q.push({ event: { event: 'status', data: { state: 'awaiting_confirmation' } }, delayMs: 300 });

  q.push({
    event: {
      event: 'confirmation',
      data: {
        prompt: 'Should I proceed?',
        title: 'Create Digital Media Asset',
        fields: CONFIRMATION_FIELDS.map((f) => ({
          label: f.label,
          value: f.value,
          resolved: f.resolved || undefined,
          raw: f.raw || undefined,
          code: f.code || undefined,
        })),
        tool_calls: [{ name: 'create_digital_media_asset', args }],
      },
    },
    delayMs: 200,
  });

  q.push(metadataEvent());
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: true, messages_remaining: remainingRequests } }, delayMs: 50 });
  return q;
}

function buildTicketConfirmationQueue(message: string, convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const titleMatch = message.match(/(?:called|named|titled|for)\s+"?([^"]+)"?/i);
  const title = titleMatch?.[1]?.trim() || 'Login bug';
  const intro = `I'll create a new ticket. Please confirm the details:`;
  q.push(...thinkingEvents('create_ticket'));

  q.push(...tokensFrom(intro).map((t, i) => ({ ...t, delayMs: i === 0 ? 300 : t.delayMs })));

  // Contract: tool_call → status:awaiting_confirmation → confirmation → metadata → done
  const ticketCallId = nextCallId();
  const ticketArgs = { summary: title, priority: 'High', location: 'Anaheim Distribution Center', location_code: 'ANA_CA_DST_001' };
  q.push({ event: { event: 'tool_call', data: { name: 'create_ticket_Bug', args: ticketArgs, call_id: ticketCallId } }, delayMs: 100 });
  q.push({ event: { event: 'status', data: { state: 'calling_tool', tool: 'create_ticket_Bug' } }, delayMs: 150 });
  q.push({ event: { event: 'status', data: { state: 'awaiting_confirmation' } }, delayMs: 300 });

  q.push({
    event: {
      event: 'confirmation',
      data: {
        prompt: 'Should I proceed?',
        title: 'Create Ticket',
        fields: [
          { label: 'Title', value: title },
          { label: 'Priority', value: 'High' },
          { label: 'Type', value: 'Bug' },
          { label: 'Location', value: 'Anaheim Distribution Center', resolved: true, raw: 'anaheim', code: 'ANA_CA_DST_001' },
        ],
        tool_calls: [{ name: 'create_ticket_Bug', args: ticketArgs }],
      },
    },
    delayMs: 200,
  });
  q.push(metadataEvent());
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: true, messages_remaining: remainingRequests } }, delayMs: 50 });
  return q;
}

// ---- Unclear reprompt: re-send confirmation up to 3x, then auto-cancel ----

function buildUnclearRepromptQueue(attemptNumber: number, convId: string): QueueItem[] {
  const q: QueueItem[] = [];

  if (attemptNumber >= 3) {
    // Auto-cancel after 3 unclear attempts
    q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
    const text = `I wasn't able to get a clear confirmation after 3 attempts. The action has been automatically cancelled for safety.\n\nPlease start a new request if you'd like to try again.`;
    q.push(...tokensFrom(text).map((t, i) => ({ ...t, delayMs: i === 0 ? 600 : t.delayMs })));
    q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests } }, delayMs: 50 });
    return q;
  }

  // Re-send confirmation prompt
  const text = `I wasn't sure if that was a yes or no. Please confirm with "yes" to proceed or "no" to cancel. (attempt ${attemptNumber}/3)`;
  q.push(...tokensFrom(text).map((t, i) => ({ ...t, delayMs: i === 0 ? 300 : t.delayMs })));

  const args: Record<string, unknown> = {};
  for (const f of CONFIRMATION_FIELDS) {
    const key = f.label.toLowerCase().replace(/\s+/g, '_');
    args[key] = f.resolved ? `${f.value} (resolved from "${f.raw}")` : f.value;
    if (f.code) args[`${key}_code`] = f.code;
  }

  q.push({
    event: {
      event: 'confirmation',
      data: {
        prompt: `Please confirm with "yes" to proceed or "no" to cancel. (attempt ${attemptNumber}/3)`,
        title: 'Create Digital Media Asset',
        fields: CONFIRMATION_FIELDS.map((f) => ({
          label: f.label,
          value: f.value,
          resolved: f.resolved || undefined,
          raw: f.raw || undefined,
          code: f.code || undefined,
        })),
        tool_calls: [{ name: 'create_digital_media_asset', args }],
      },
    },
    delayMs: 200,
  });

  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: true, messages_remaining: remainingRequests } }, delayMs: 50 });
  return q;
}

// ---- Error scenario queues ----

function buildRateLimitErrorQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  q.push({
    event: {
      event: 'error',
      data: {
        message: 'Rate limit exceeded. You have used all 50 messages in the current window. Please wait before sending more requests.',
        retry_after_seconds: 45,
        messages_remaining: 0,
      },
    },
    delayMs: 500,
  });
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 0 } }, delayMs: 50 });
  return q;
}

function buildServiceErrorQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
  q.push({
    event: {
      event: 'error',
      data: {
        message: 'The upstream AI service is temporarily unavailable. Our team has been notified and is working to restore service.',
        retry_after_seconds: null,
        messages_remaining: null,
      },
    },
    delayMs: 1200,
  });
  return q; // No done event — stream ends on error (per contract: "it may end here")
}

function buildAuthErrorQueue(): QueueItem[] {
  const q: QueueItem[] = [];
  q.push({
    event: {
      event: 'error',
      data: {
        message: 'Your session has expired. Please sign in again to continue.',
        retry_after_seconds: null,
        messages_remaining: null,
      },
    },
    delayMs: 300,
  });
  return q;
}

function buildBusyErrorQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  q.push({
    event: {
      event: 'error',
      data: {
        message: 'This conversation is currently active in another tab or session. Please wait for the other request to complete, or start a new conversation.',
        retry_after_seconds: 5,
        messages_remaining: null,
      },
    },
    delayMs: 300,
  });
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests } }, delayMs: 50 });
  return q;
}

function buildTokenRefreshQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `Sure, here's a quick summary of your session:`;
  q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 800;
  q.push(...tokens);

  // Mid-stream token refresh — server auto-refreshed the JWT
  q.push({
    event: {
      event: 'token_refresh',
      data: {
        accessToken: 'eyJhbGciOiJIUzI1NiJ9.mock-refreshed-token.' + Date.now(),
        refreshToken: 'mock-refresh-' + Date.now(),
      },
    },
    delayMs: 100,
  });

  const outro = `Your session was automatically renewed. You have 46 messages remaining in the current window. Everything is working normally.`;
  q.push(...tokensFrom(outro).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests, reply: intro + ' ' + outro } }, delayMs: 50 });
  return q;
}

function buildConfirmationResultQueue(confirmed: boolean, convId: string): QueueItem[] {
  const q: QueueItem[] = [];

  if (confirmed) {
    // Contract: status:executing_command → tool_result → tokens → metadata → done
    q.push({ event: { event: 'status', data: { state: 'executing_command', tool: 'create_digital_media_asset' } }, delayMs: 200 });
    q.push(...progressEvents('Creating Digital Media Asset', PROGRESS_STEPS, 600));

    const resultPayload = { asset: { assetId: 'DM-057331', partName: 'Test Router', manufacturer: 'Cisco Systems', location: 'Anaheim Distribution Center', locationCode: 'ANA_CA_DST_001' } };
    q.push({ event: { event: 'tool_result', data: { name: 'create_digital_media_asset', call_id: `call_confirm_${Date.now()}`, content: JSON.stringify(resultPayload) } }, delayMs: 200 });

    const text = `Done! Asset **DM-057331** has been created successfully at **Anaheim Distribution Center** (ANA_CA_DST_001).\n\nSummary:\n  Asset ID:     DM-057331\n  Part Name:    Test Router\n  Manufacturer: Cisco Systems\n  Location:     Anaheim Distribution Center\n  Created:      just now\n\nIs there anything else you'd like me to do?`;
    q.push(...tokensFrom(text).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
    q.push(metadataEvent());
    q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests, reply: text } }, delayMs: 50 });
  } else {
    const text = `No problem — the action has been cancelled.\n\nLet me know if you'd like to modify the values and try again, or do something else entirely.`;
    q.push(...tokensFrom(text).map((t, i) => ({ ...t, delayMs: i === 0 ? 600 : t.delayMs })));
    q.push(metadataEvent());
    q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests, reply: text } }, delayMs: 50 });
  }
  return q;
}

function buildDisambiguationResultQueue(message: string, convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const match = message.match(/\[LOCATION_SELECT\]\s*(.+?)\s*\(([^)]+)\)/);
  const locName = match?.[1] ?? 'the selected location';
  const locCode = match?.[2] ?? '';

  const loc = LOCATIONS.find((l) => l.code === locCode) || LOCATIONS[0];

  q.push(...toolCallSequence(
    'get_location',
    { code: locCode },
    { location: { name: locName, code: locCode, city: loc.city, state: loc.state, type: loc.type } },
    600,
  ));

  const text = `Here are the details for **${locName}** (${locCode}):`;
  q.push(...tokensFrom(text).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));

  q.push({
    event: { event: 'table_data', data: {
      title: locName,
      columns: [{ key: 'field', label: 'Field' }, { key: 'value', label: 'Value' }],
      rows: [
        { field: 'Code', value: locCode },
        { field: 'City', value: loc.city },
        { field: 'State', value: loc.state },
        { field: 'Type', value: loc.type },
        { field: 'Status', value: 'Active' },
        { field: 'Capacity', value: '85%' },
      ],
    }}, delayMs: 100,
  });

  const outro = `Would you like to view assets at this location, or do something else?`;
  q.push(...tokensFrom(outro).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
  q.push(metadataEvent());
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: remainingRequests, reply: text + '\n\n' + outro } }, delayMs: 50 });
  return q;
}

// ---------------------------------------------------------------------------
// Public API — callback-based dispatcher (no async generators)
// ---------------------------------------------------------------------------

export function runMockScenario(
  message: string,
  conversationId: string | null,
  wasConfirming: boolean,
  wasDisambiguating: boolean,
  /** Number of consecutive unclear confirmation attempts (0 = not unclear). */
  unclearAttempts: number,
  onEvent: (evt: MockSSEEvent) => void,
  onComplete: () => void,
): { cancel: () => void } {
  const convId = conversationId ?? nextConvId();
  useRequest(); // decrement session counter once per user message
  let queue: QueueItem[];

  // ---- Build event queue based on context ----

  if (wasDisambiguating && message.startsWith('[LOCATION_SELECT]')) {
    queue = buildDisambiguationResultQueue(message, convId);
  } else if (wasConfirming && unclearAttempts > 0) {
    // Unclear response — reprompt or auto-cancel
    queue = buildUnclearRepromptQueue(unclearAttempts, convId);
  } else if (wasConfirming) {
    const lower = message.trim().toLowerCase();
    const confirmed = ['yes', 'y', 'confirm', 'ok', 'sure', 'go ahead', 'proceed', 'do it'].includes(lower);
    queue = buildConfirmationResultQueue(confirmed, convId);
  } else {
    const scenario = detectScenario(message);
    switch (scenario) {
      case 'create_asset':  queue = buildAssetConfirmationQueue(convId); break;
      case 'create_ticket': queue = buildTicketConfirmationQueue(message, convId); break;
      case 'tickets':       queue = buildTicketResultCardQueue(convId); break;
      case 'locations':     queue = buildDisambiguationQueue(convId); break;
      case 'assets':        queue = buildAssetQueue(convId); break;
      case 'overdue':       queue = buildOverdueQueue(convId); break;
      case 'overdue_full':  queue = buildOverdueFullQueue(convId); break;
      case 'field_info_assets':    queue = buildFieldInfoQueue('assets', convId); break;
      case 'field_info_tickets':   queue = buildFieldInfoQueue('tickets', convId); break;
      case 'field_info_locations': queue = buildFieldInfoQueue('locations', convId); break;
      case 'schema_form':   queue = buildSchemaFormQueue(convId); break;
      case 'rate_limit':    queue = buildRateLimitErrorQueue(convId); break;
      case 'service_error': queue = buildServiceErrorQueue(convId); break;
      case 'auth_error':    queue = buildAuthErrorQueue(); break;
      case 'busy':          queue = buildBusyErrorQueue(convId); break;
      case 'token_refresh': queue = buildTokenRefreshQueue(convId); break;
      case 'generic':
      default:              queue = buildGenericQueue(convId); break;
    }
  }

  // ---- Dispatch with chained setTimeout ----

  let cancelled = false;
  let timerId: ReturnType<typeof setTimeout> | null = null;
  let idx = 0;

  function next() {
    if (cancelled || idx >= queue.length) {
      if (!cancelled) onComplete();
      return;
    }
    const item = queue[idx];
    idx += 1;
    timerId = setTimeout(() => {
      if (cancelled) return;
      onEvent(item.event);
      next();
    }, item.delayMs);
  }

  // Start after a small network-latency delay
  timerId = setTimeout(next, 250 + Math.floor(Math.random() * 200));

  return {
    cancel() {
      cancelled = true;
      if (timerId) clearTimeout(timerId);
    },
  };
}
