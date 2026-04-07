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

// ---------------------------------------------------------------------------
// Scenario detection
// ---------------------------------------------------------------------------

const ACTION_WORDS  = /\b(create|add|make|submit|update|change|edit|modify|delete|remove|close|assign|cancel)\b/i;
const TICKET_WORDS  = /\b(ticket|issue|bug|task|request|incident|emergency|work\s*order)\b/i;
const ASSET_WORDS   = /\b(asset|device|router|equipment|hardware|part|digital\s*media)\b/i;
const LOC_WORDS     = /\b(location|site|anaheim|warehouse|building|office|distribution|retail|cell\s*tower)\b/i;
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
  | 'overdue' | 'overdue_full' | 'form_info' | 'schema_form'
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
  if (hasAction && hasAsset)  return 'create_asset';
  if (hasAction && hasTicket) return 'create_ticket';
  if (hasAction && hasLoc)    return 'create_asset';
  if (hasTicket)              return 'tickets';
  if (hasAsset)               return 'assets';
  if (hasLoc)                 return 'locations';
  if (FULL_LIST_WORDS.test(lower)) return 'overdue_full';
  if (OVERDUE_WORDS.test(lower))   return 'overdue';
  if (FORM_WORDS.test(lower))      return 'form_info';
  return 'generic';
}

// ---------------------------------------------------------------------------
// Response text builders
// ---------------------------------------------------------------------------

function buildTicketResultCardQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `Found ${TICKETS.length} emergency tickets across Anaheim locations:`;

  q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 1200;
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

  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 47 - Math.floor(Math.random() * 5) } }, delayMs: 50 });
  return q;
}

// ---- Asset response: text + 2 tables ----

function buildAssetQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `Here's a summary of digital media assets in the system:`;
  q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 1200;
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
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 47 - Math.floor(Math.random() * 5), reply: intro + '\n\n' + outro } }, delayMs: 50 });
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
  q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 1200;
  q.push(...tokens);
  q.push({ event: { event: 'table_data', data: { title: 'Overdue Maintenance Tasks', columns: OVERDUE_COLUMNS, rows: OVERDUE_ROWS_SHORT } }, delayMs: 100 });
  const outro = `Say "show full list" to see all 12 tasks, or I can assign them to a technician.`;
  q.push(...tokensFrom(outro).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 44 } }, delayMs: 50 });
  return q;
}

function buildOverdueFullQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `Here are all 12 overdue maintenance tasks:`;
  q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 800;
  q.push(...tokens);
  q.push({ event: { event: 'table_data', data: { title: 'All Overdue Maintenance Tasks', columns: OVERDUE_COLUMNS, rows: OVERDUE_ROWS_FULL } }, delayMs: 100 });
  const outro = `Would you like to assign these to a technician or export the list?`;
  q.push(...tokensFrom(outro).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 43 } }, delayMs: 50 });
  return q;
}

// ---- Form info: text + table ----

function buildFormInfoQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `To create a Digital Media asset I need these fields:`;
  q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 1000;
  q.push(...tokens);
  q.push({
    event: { event: 'table_data', data: {
      title: 'Required Fields',
      columns: [{ key: 'field', label: 'Field' }, { key: 'required', label: 'Required' }, { key: 'options', label: 'Options' }],
      rows: FORM_FIELDS.map((f) => ({ field: f.label, required: f.required ? 'Yes' : 'No', options: f.options ? f.options.join(', ') : '—' })),
    }}, delayMs: 100,
  });
  const outro = `You can provide all values in a single message, or I can walk you through them one by one.`;
  q.push(...tokensFrom(outro).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 46 } }, delayMs: 50 });
  return q;
}

// ---- Schema-aware form ----

function buildSchemaFormQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `Here's the form for Digital Media. Required fields are marked.`;
  q.push({ event: { event: 'thinking', data: { content: 'Fetching schema...' } }, delayMs: 300 });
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

  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 46 } }, delayMs: 50 });
  return q;
}

// ---- Generic: text + table ----

function buildGenericQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `I can help you with a variety of tasks across your workspace:`;
  q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 800;
  q.push(...tokens);
  q.push({
    event: { event: 'table_data', data: {
      title: 'Available Actions',
      columns: [{ key: 'category', label: 'Category' }, { key: 'description', label: 'What I can do' }],
      rows: [
        { category: 'Tickets', description: 'Search, create, or update work orders and service requests' },
        { category: 'Assets', description: 'Look up equipment, check status, or register new assets' },
        { category: 'Locations', description: 'Browse sites, view capacity, or find nearby facilities' },
        { category: 'Reports', description: 'Generate summaries, export data, or view dashboards' },
      ],
    }}, delayMs: 100,
  });
  const outro = `Try something like:\n  "Show me open emergency tickets at Anaheim"\n  "Create a digital media asset called Test Router at Anaheim"\n  "What assets are at the distribution center?"\n\nWhat would you like to do?`;
  q.push(...tokensFrom(outro).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 47 } }, delayMs: 50 });
  return q;
}

// ---------------------------------------------------------------------------
// Event queue builders — each returns an array of { event, delayMs }
// ---------------------------------------------------------------------------

type QueueItem = { event: MockSSEEvent; delayMs: number };

function buildTextQueue(text: string, convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
  q.push(...tokensFrom(text).map((t, i) => ({ ...t, delayMs: i === 0 ? 1200 : t.delayMs })));
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 47 - Math.floor(Math.random() * 5), reply: text } }, delayMs: 50 });
  return q;
}

function buildDisambiguationQueue(convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const intro = `I found multiple locations matching 'anaheim'. Which one did you mean?`;
  q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
  const tokens = tokensFrom(intro);
  tokens[0].delayMs = 900;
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
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 48 } }, delayMs: 50 });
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
  q.push(...tokensFrom(intro).map((t, i) => ({ ...t, delayMs: i === 0 ? 300 : t.delayMs })));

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

  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: true, messages_remaining: 46 } }, delayMs: 50 });
  return q;
}

function buildTicketConfirmationQueue(message: string, convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const titleMatch = message.match(/(?:called|named|titled|for)\s+"?([^"]+)"?/i);
  const title = titleMatch?.[1]?.trim() || 'Login bug';
  const intro = `I'll create a new ticket. Please confirm the details:`;

  q.push(...tokensFrom(intro).map((t, i) => ({ ...t, delayMs: i === 0 ? 300 : t.delayMs })));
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
        tool_calls: [{ name: 'create_ticket_Bug', args: { summary: title, priority: 'High', location: 'Anaheim Distribution Center', location_code: 'ANA_CA_DST_001' } }],
      },
    },
    delayMs: 300,
  });
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: true, messages_remaining: 48 } }, delayMs: 50 });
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
    q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 44 } }, delayMs: 50 });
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

  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: true, messages_remaining: 46 - attemptNumber } }, delayMs: 50 });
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
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 46 } }, delayMs: 50 });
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
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 46, reply: intro + ' ' + outro } }, delayMs: 50 });
  return q;
}

function buildConfirmationResultQueue(confirmed: boolean, convId: string): QueueItem[] {
  const q: QueueItem[] = [];

  if (confirmed) {
    q.push(...progressEvents('Creating Digital Media Asset', PROGRESS_STEPS, 600));
    const text = `Done! Asset **DM-057331** has been created successfully at **Anaheim Distribution Center** (ANA_CA_DST_001).\n\nSummary:\n  Asset ID:     DM-057331\n  Part Name:    Test Router\n  Manufacturer: Cisco Systems\n  Location:     Anaheim Distribution Center\n  Created:      just now\n\nIs there anything else you'd like me to do?`;
    q.push(...tokensFrom(text).map((t, i) => ({ ...t, delayMs: i === 0 ? 200 : t.delayMs })));
    q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 45, reply: text } }, delayMs: 50 });
  } else {
    q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
    const text = `No problem — the action has been cancelled.\n\nLet me know if you'd like to modify the values and try again, or do something else entirely.`;
    q.push(...tokensFrom(text).map((t, i) => ({ ...t, delayMs: i === 0 ? 600 : t.delayMs })));
    q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 45, reply: text } }, delayMs: 50 });
  }
  return q;
}

function buildDisambiguationResultQueue(message: string, convId: string): QueueItem[] {
  const q: QueueItem[] = [];
  const match = message.match(/\[LOCATION_SELECT\]\s*(.+?)\s*\(([^)]+)\)/);
  const locName = match?.[1] ?? 'the selected location';
  const locCode = match?.[2] ?? '';

  q.push({ event: { event: 'thinking', data: { content: 'Running tools...' } }, delayMs: 300 });
  const text = `Got it — using **${locName}** (${locCode}). Proceeding with the asset creation.`;
  q.push(...tokensFrom(text).map((t, i) => ({ ...t, delayMs: i === 0 ? 600 : t.delayMs })));
  q.push({ event: { event: 'done', data: { conversation_id: convId, requires_confirmation: false, messages_remaining: 47, reply: text } }, delayMs: 50 });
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
      case 'form_info':     queue = buildFormInfoQueue(convId); break;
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
