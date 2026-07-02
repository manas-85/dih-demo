import type { WorkbenchDealDetail } from './workbench-deal-detail-data';

export type AuditActorType = 'agent' | 'human' | 'rule' | 'system';

export type AuditCategory = 'facts' | 'discrepancies' | 'findings' | 'memo' | 'activity';

export type AuditEventRow = {
  id: string;
  time: string;
  actorType: AuditActorType;
  actorName: string;
  eventType: string;
  description: string;
  entity?: string;
  workstream?: string;
  source?: string;
  category: AuditCategory;
};

export type AuditKpi = {
  key: string;
  label: string;
  value: string;
  sub: string;
  accent: string;
  valueColor?: string;
};

export type WorkbenchDealAudit = {
  kpis: AuditKpi[];
  actorSummary: string;
  events: AuditEventRow[];
  totalEvents: number;
  agentCount: number;
  humanCount: number;
  ruleCount: number;
  systemCount: number;
};

const SIGNAL_AUDIT_EVENTS: AuditEventRow[] = [
  {
    id: 'evt-1',
    time: '31 May 21:28',
    actorType: 'human',
    actorName: 'Yusuf',
    eventType: 'human.decision',
    description: 'Yusuf approved verification scope — 6 findings cleared to Findings register',
    entity: 'S8',
    workstream: 'FINANCIAL',
    category: 'findings',
  },
  {
    id: 'evt-2',
    time: '31 May 21:28',
    actorType: 'rule',
    actorName: 'Threshold rule',
    eventType: 'rule.fired',
    description: 'NRR variance threshold exceeded — routed to Commercial DD agent',
    workstream: 'FINANCIAL',
    category: 'activity',
  },
  {
    id: 'evt-3',
    time: '31 May 21:27',
    actorType: 'agent',
    actorName: 'Reconciliation agent',
    eventType: 'agent.suggestion',
    description: 'Suggested linking CRR facts and resolving discrepancy DISC-005',
    entity: 'S8',
    workstream: 'FINANCIAL',
    category: 'discrepancies',
  },
  {
    id: 'evt-4',
    time: '31 May 21:27',
    actorType: 'agent',
    actorName: 'Reconciliation agent',
    eventType: 'agent.suggestion',
    description: 'Suggested linking CRR facts and resolving discrepancy DISC-005',
    entity: 'S7',
    workstream: 'FINANCIAL',
    category: 'discrepancies',
  },
  {
    id: 'evt-5',
    time: '31 May 21:27',
    actorType: 'agent',
    actorName: 'Reconciliation agent',
    eventType: 'agent.suggestion',
    description: 'Suggested linking CRR facts and resolving discrepancy DISC-005',
    entity: 'S4',
    workstream: 'FINANCIAL',
    category: 'discrepancies',
  },
  {
    id: 'evt-6',
    time: '29 Apr 23:28',
    actorType: 'human',
    actorName: 'Lina',
    eventType: 'discrepancy.resolved',
    description: 'Resolved — accepted $131.5m',
    entity: 'DISC-003',
    workstream: 'FINANCIAL',
    category: 'discrepancies',
  },
  {
    id: 'evt-7',
    time: '29 Apr 23:28',
    actorType: 'human',
    actorName: 'Lina',
    eventType: 'finding.status_changed',
    description: 'Status → Mitigated',
    entity: 'FND-003',
    workstream: 'LEGAL & REGULATORY',
    category: 'findings',
  },
  {
    id: 'evt-8',
    time: '27 Apr 19:34',
    actorType: 'agent',
    actorName: 'Tax agent',
    eventType: 'fact.verified',
    description: 'Verified Sanctions hits',
    entity: 'FACT-029',
    workstream: 'INTEGRITY/KYC',
    category: 'facts',
  },
  {
    id: 'evt-9',
    time: '27 Apr 19:34',
    actorType: 'agent',
    actorName: 'Legal agent',
    eventType: 'finding.raised',
    description: 'Raised — change-of-control clause gap',
    entity: 'FND-007',
    workstream: 'LEGAL & REGULATORY',
    category: 'findings',
  },
  {
    id: 'evt-10',
    time: '27 Apr 19:34',
    actorType: 'agent',
    actorName: 'ESG agent',
    eventType: 'fact.verified',
    description: 'Verified HSE incident log completeness',
    entity: 'FACT-018',
    workstream: 'ESG/HSE',
    category: 'facts',
  },
  {
    id: 'evt-11',
    time: '27 Apr 19:34',
    actorType: 'agent',
    actorName: 'IT agent',
    eventType: 'finding.raised',
    description: 'Raised — SOC 2 Type II not yet received',
    entity: 'FND-011',
    workstream: 'IT & CYBER',
    category: 'findings',
  },
  {
    id: 'evt-12',
    time: '26 Apr 14:12',
    actorType: 'human',
    actorName: 'Omar',
    eventType: 'human.decision',
    description: 'Approved outbound seller questions — 3 items sent',
    entity: 'S12',
    workstream: 'COMMERCIAL',
    category: 'activity',
  },
  {
    id: 'evt-13',
    time: '26 Apr 11:05',
    actorType: 'agent',
    actorName: 'Comm DD agent',
    eventType: 'agent.suggestion',
    description: 'Proposed churn sensitivity scenario for IC memo',
    workstream: 'COMMERCIAL',
    category: 'memo',
  },
  {
    id: 'evt-14',
    time: '25 Apr 09:44',
    actorType: 'rule',
    actorName: 'Coverage rule',
    eventType: 'rule.fired',
    description: 'Data room folder below 75% coverage — flagged Technical',
    workstream: 'TECHNICAL',
    category: 'activity',
  },
  {
    id: 'evt-15',
    time: '24 Apr 16:20',
    actorType: 'human',
    actorName: 'Karim',
    eventType: 'finding.status_changed',
    description: 'Status → Accepted with mitigation',
    entity: 'FND-002',
    workstream: 'LEGAL & REGULATORY',
    category: 'findings',
  },
  {
    id: 'evt-16',
    time: '23 Apr 10:18',
    actorType: 'agent',
    actorName: 'Fin DD agent',
    eventType: 'fact.verified',
    description: 'Verified revenue bridge FY24 → FY25',
    entity: 'FACT-004',
    workstream: 'FINANCIAL',
    category: 'facts',
  },
  {
    id: 'evt-17',
    time: '22 Apr 18:02',
    actorType: 'human',
    actorName: 'Yusuf',
    eventType: 'memo.section_approved',
    description: 'Approved IC memo §4 — Financial DD summary',
    workstream: 'FINANCIAL',
    category: 'memo',
  },
  {
    id: 'evt-18',
    time: '21 Apr 13:55',
    actorType: 'agent',
    actorName: 'Integrity agent',
    eventType: 'finding.raised',
    description: 'Raised — KYC documentation incomplete for 2 counterparties',
    entity: 'FND-009',
    workstream: 'INTEGRITY/KYC',
    category: 'findings',
  },
  {
    id: 'evt-19',
    time: '20 Apr 08:30',
    actorType: 'rule',
    actorName: 'Eval rule',
    eventType: 'rule.fired',
    description: 'Agent eval below 85% — rerun triggered for Tax agent',
    workstream: 'TAX',
    category: 'activity',
  },
  {
    id: 'evt-20',
    time: '19 Apr 17:41',
    actorType: 'human',
    actorName: 'Ghalia',
    eventType: 'discrepancy.resolved',
    description: 'Resolved — lease count reconciled to 303',
    entity: 'DISC-001',
    workstream: 'COMMERCIAL',
    category: 'discrepancies',
  },
];

function buildGeneratedEvents(count: number, startIndex: number): AuditEventRow[] {
  const actors: { type: AuditActorType; name: string }[] = [
    { type: 'agent', name: 'Fin DD agent' },
    { type: 'agent', name: 'Legal agent' },
    { type: 'human', name: 'Yusuf' },
    { type: 'human', name: 'Lina' },
    { type: 'rule', name: 'Threshold rule' },
    { type: 'agent', name: 'Comm DD agent' },
  ];
  const eventTypes = ['fact.verified', 'finding.raised', 'agent.suggestion', 'human.decision', 'rule.fired'];
  const categories: AuditCategory[] = ['facts', 'findings', 'discrepancies', 'memo', 'activity'];
  const workstreams = ['FINANCIAL', 'COMMERCIAL', 'LEGAL & REGULATORY', 'TAX', 'IT & CYBER'];

  return Array.from({ length: count }, (_, index) => {
    const actor = actors[index % actors.length];
    const category = categories[index % categories.length];
    const day = 18 - (index % 12);

    return {
      id: `evt-gen-${startIndex + index}`,
      time: `${day} Apr ${10 + (index % 8)}:${String(10 + (index % 50)).padStart(2, '0')}`,
      actorType: actor.type,
      actorName: actor.name,
      eventType: eventTypes[index % eventTypes.length],
      description: `Representative audit event ${startIndex + index} — append-only log entry`,
      entity: index % 3 === 0 ? `FACT-${100 + index}` : undefined,
      workstream: workstreams[index % workstreams.length],
      category,
    };
  });
}

const ALL_SIGNAL_EVENTS = [...SIGNAL_AUDIT_EVENTS, ...buildGeneratedEvents(99, SIGNAL_AUDIT_EVENTS.length)];

const SIGNAL_AUDIT: WorkbenchDealAudit = {
  totalEvents: 119,
  agentCount: 48,
  humanCount: 53,
  ruleCount: 18,
  systemCount: 0,
  actorSummary: '48 agent · 53 human · 18 rule · 0 system events',
  kpis: [
    { key: 'logged', label: 'Logged Events', value: '119', sub: 'append-only · attributed', accent: 'info.main' },
    { key: 'agent', label: 'Agent Actions', value: '48', sub: '40% of events', accent: 'secondary.main' },
    { key: 'human', label: 'Human Actions', value: '53', sub: 'verify · resolve · approve', accent: 'warning.dark' },
    {
      key: 'awaiting',
      label: 'Awaiting Decision',
      value: '1',
      sub: 'agent proposals open',
      accent: 'success.main',
      valueColor: 'warning.dark',
    },
  ],
  events: ALL_SIGNAL_EVENTS,
};

function buildGenericAudit(detail: WorkbenchDealDetail): WorkbenchDealAudit {
  const events = ALL_SIGNAL_EVENTS.slice(0, 40).map(event => ({ ...event }));
  return {
    ...SIGNAL_AUDIT,
    events,
    totalEvents: events.length,
    agentCount: events.filter(event => event.actorType === 'agent').length,
    humanCount: events.filter(event => event.actorType === 'human').length,
    ruleCount: events.filter(event => event.actorType === 'rule').length,
    systemCount: events.filter(event => event.actorType === 'system').length,
    actorSummary: `Audit trail for ${detail.deal} — representative mock events`,
    kpis: SIGNAL_AUDIT.kpis.map(kpi =>
      kpi.key === 'logged' ? { ...kpi, value: String(events.length), sub: `scoped to ${detail.deal}` } : kpi
    ),
  };
}

export function getWorkbenchDealAudit(detail: WorkbenchDealDetail): WorkbenchDealAudit {
  if (detail.slug === 'signal') {
    return SIGNAL_AUDIT;
  }
  return buildGenericAudit(detail);
}

export function filterAuditEvents(
  events: AuditEventRow[],
  actorFilters: AuditActorType[],
  categoryFilters: AuditCategory[],
  query: string
): AuditEventRow[] {
  const trimmed = query.trim().toLowerCase();

  return events.filter(event => {
    if (actorFilters.length > 0 && !actorFilters.includes(event.actorType)) {
      return false;
    }
    if (categoryFilters.length > 0 && !categoryFilters.includes(event.category)) {
      return false;
    }
    if (!trimmed) {
      return true;
    }
    return (
      event.actorName.toLowerCase().includes(trimmed) ||
      event.eventType.toLowerCase().includes(trimmed) ||
      event.description.toLowerCase().includes(trimmed) ||
      event.entity?.toLowerCase().includes(trimmed) ||
      event.workstream?.toLowerCase().includes(trimmed)
    );
  });
}
