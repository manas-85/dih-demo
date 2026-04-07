/**
 * Pre-built chat snapshots for demo history sessions.
 * Each maps a session ID → array of ChatMessage objects that render instantly.
 */

import type { ChatMessage } from '../types/orchestrator';

function msg(
  role: 'user' | 'assistant',
  content: string,
  extra?: Partial<ChatMessage>,
): ChatMessage {
  return {
    id: `saved-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    role,
    content,
    timestamp: new Date(),
    ...extra,
  };
}

const TICKETS_CHAT: ChatMessage[] = [
  msg('user', 'Show open emergency tickets at Anaheim'),
  msg('assistant', 'Found 3 emergency tickets across Anaheim locations:', {
    resultCard: {
      label: 'Emergency (EMA)',
      total: 3,
      tickets: [
        { id: 'EMA-000028', summary: 'HVAC Unit B3 — Compressor failure', status: 'In Progress', priority: 'High', assignee: 'John Smith', location: 'Anaheim Distribution Center', updated: 'Mar 9, 2026' },
        { id: 'EMA-000029', summary: 'Loading dock door #4 stuck', status: 'Open', priority: 'Medium', assignee: 'Jane Doe', location: 'Anaheim Warehouse B', updated: 'Mar 10, 2026' },
        { id: 'EMA-000030', summary: 'Parking lot light pole damaged', status: 'Open', priority: 'Low', assignee: 'Unassigned', location: 'Anaheim Retail Store #42', updated: 'Mar 11, 2026' },
      ],
    },
  }),
];

const ASSET_CHAT: ChatMessage[] = [
  msg('user', 'Create a digital media asset called Test Router'),
  msg('assistant', "I've resolved all the values from your request. Here's what I'll create:", {
    confirmation: {
      prompt: 'Should I proceed?',
      title: 'Create Digital Media Asset',
      fields: [
        { label: 'Asset Type', value: 'Digital Media' },
        { label: 'Part Name', value: 'Test Router' },
        { label: 'Manufacturer', value: 'Cisco Systems', resolved: true, raw: 'cisco' },
        { label: 'Location', value: 'Anaheim Distribution Center', resolved: true, raw: 'anaheim', code: 'ANA_CA_DST_001' },
        { label: 'Serialized', value: 'No' },
        { label: 'Quantity', value: '1' },
        { label: 'EIA', value: 'Visual', resolved: true },
      ],
      tool_calls: [{ name: 'create_digital_media_asset', args: {} }],
    },
    requiresConfirmation: false,
  }),
  msg('user', 'yes'),
  msg('assistant', 'Done! Asset DM-057331 has been created successfully at Anaheim Distribution Center (ANA_CA_DST_001).\n\nSummary:\n  Asset ID:     DM-057331\n  Part Name:    Test Router\n  Manufacturer: Cisco Systems\n  Location:     Anaheim Distribution Center\n  Created:      just now\n\nIs there anything else you\'d like me to do?', {
    progress: {
      title: 'Creating Digital Media Asset',
      steps: [
        { label: 'Resolving manufacturer', detail: "'cisco' → Cisco Systems (ID: mfg-0042)" },
        { label: 'Resolving location', detail: "'anaheim dist' → Anaheim Distribution Center (ANA_CA_DST_001)" },
        { label: 'Resolving EIA dropdown', detail: "'visual' → Visual (ID: eia-007)" },
        { label: 'Building payload', detail: '8 field responses, 3 dropdowns resolved' },
        { label: 'Creating asset', detail: 'Submitting to system...' },
        { label: 'Complete', detail: 'DM-057331 created' },
      ],
      active_step: 5,
    },
  }),
];

const LOCATIONS_CHAT: ChatMessage[] = [
  msg('user', 'Browse Anaheim locations and distribution centers'),
  msg('assistant', "I found multiple locations matching 'anaheim'. Which one did you mean?", {
    disambiguation: {
      prompt: "I found multiple locations matching 'anaheim'. Which one did you mean?",
      total_matches: 194,
      options: [
        { code: 'ANA_CA_DST_001', name: 'Anaheim Distribution Center', city: 'Anaheim', state: 'CA', type: 'Warehouse' },
        { code: 'ANA_CA_RET_042', name: 'Anaheim Retail Store #42', city: 'Anaheim', state: 'CA', type: 'Retail' },
        { code: 'ANA_CA_WRH_007', name: 'Anaheim Warehouse B', city: 'Anaheim', state: 'CA', type: 'Storage' },
        { code: 'ANA_CA_CST_331', name: 'Anaheim Cell Tower 331', city: 'Anaheim', state: 'CA', type: 'Cell Sites' },
        { code: 'ANA_CA_OFC_012', name: 'Anaheim Regional Office', city: 'Anaheim', state: 'CA', type: 'Office' },
      ],
    },
  }),
];

const OVERDUE_CHAT: ChatMessage[] = [
  msg('user', 'Show overdue maintenance tasks at all sites'),
  msg('assistant', 'Found 12 overdue maintenance tasks (showing top 3):\n\nSay "show full list" to see all 12 tasks, or I can assign them to a technician.', {
    tableData: [{
      title: 'Overdue Maintenance Tasks',
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'task', label: 'Task' },
        { key: 'location', label: 'Location' },
        { key: 'due', label: 'Due Date' },
        { key: 'overdue', label: 'Overdue' },
      ],
      rows: [
        { id: 'MT-004211', task: 'Quarterly HVAC filter replacement', location: 'Anaheim Distribution Center', due: 'Feb 15, 2026', overdue: '14 days' },
        { id: 'MT-004215', task: 'Annual fire suppression inspection', location: 'Anaheim Warehouse B', due: 'Feb 20, 2026', overdue: '9 days' },
        { id: 'MT-004218', task: 'Generator load-bank test', location: 'Anaheim Cell Tower 331', due: 'Feb 28, 2026', overdue: '1 day' },
      ],
    }],
  }),
];

const ASSETS_CHAT: ChatMessage[] = [
  msg('user', 'What assets are at the distribution center?'),
  msg('assistant', "Here's a summary of digital media assets in the system:\n\nAverage asset age is 3.3 years with a fault rate of 7.19%. Would you like to drill into a specific asset type or location?", {
    tableData: [
      {
        title: 'Asset Summary',
        columns: [{ key: 'metric', label: 'Metric' }, { key: 'count', label: 'Count' }, { key: 'pct', label: '%' }],
        rows: [
          { metric: 'Total assets', count: '1,247', pct: '100%' },
          { metric: 'Active', count: '1,102', pct: '88.4%' },
          { metric: 'Under maintenance', count: '98', pct: '7.9%' },
          { metric: 'Decommissioned', count: '47', pct: '3.8%' },
        ],
      },
      {
        title: 'Top Manufacturers',
        columns: [{ key: 'manufacturer', label: 'Manufacturer' }, { key: 'assets', label: 'Assets' }],
        rows: [
          { manufacturer: 'Cisco Systems', assets: 412 },
          { manufacturer: 'Juniper Networks', assets: 298 },
          { manufacturer: 'Nokia', assets: 187 },
          { manufacturer: 'Ericsson', assets: 156 },
          { manufacturer: 'Others', assets: 194 },
        ],
      },
    ],
  }),
];

const FIELDS_CHAT: ChatMessage[] = [
  msg('user', 'What fields do I need to create an asset?'),
  msg('assistant', 'To create a Digital Media asset I need these fields:\n\nYou can provide all values in a single message, or I can walk you through them one by one.', {
    tableData: [{
      title: 'Required Fields',
      columns: [{ key: 'field', label: 'Field' }, { key: 'required', label: 'Required' }, { key: 'options', label: 'Options' }],
      rows: [
        { field: 'Part Name', required: 'Yes', options: '—' },
        { field: 'Manufacturer', required: 'Yes', options: 'Cisco Systems, Juniper Networks, Nokia, Ericsson, Huawei' },
        { field: 'Serial #', required: 'Yes', options: '—' },
        { field: 'Quantity', required: 'Yes', options: '—' },
        { field: 'Serialized', required: 'Yes', options: 'Yes, No' },
        { field: 'EIA Assessment', required: 'Yes', options: 'Visual, Full Assessment, Waived, Pending' },
        { field: 'Location', required: 'No', options: '—' },
        { field: 'Description', required: 'Yes', options: '—' },
      ],
    }],
  }),
];

/** Map session ID → pre-built chat snapshot. */
export const SAVED_CHATS: Record<string, ChatMessage[]> = {
  s1: TICKETS_CHAT,
  s2: ASSET_CHAT,
  s3: LOCATIONS_CHAT,
  s4: OVERDUE_CHAT,
  s5: ASSETS_CHAT,
  s6: FIELDS_CHAT,
};
