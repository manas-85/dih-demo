export type WorkbenchOrchestratorSuggestion = {
  id: string;
  text: string;
};

export type WorkbenchWorkstreamItem = {
  id: string;
  label: string;
  description: string;
  status: 'running' | 'complete';
};

export type WorkbenchRunActivityItem = {
  id: string;
  label: string;
  icon: 'orchestrator' | 'review' | 'flag';
  meta?: string;
};

export type WorkbenchOrchestratorOutboundQuestion = {
  id: string;
  text: string;
};

export function getOrchestratorSuggestions(dealName: string): WorkbenchOrchestratorSuggestion[] {
  return [
    { id: '1', text: 'Run full diligence across all nine workstreams.' },
    {
      id: '2',
      text: 'Prioritise revenue quality and customer concentration; flag anything that blocks underwriting.',
    },
    {
      id: '3',
      text: 'Start with a focused review of the Financial and Legal workstreams.',
    },
  ];
}

export function getOrchestratorWorkstreams(): WorkbenchWorkstreamItem[] {
  return [
    {
      id: 'financial',
      label: 'Financial',
      description:
        'Revenue build, quality-of-earnings and net-debt bridge. 10/15 checks · 70% · agent running.',
      status: 'running',
    },
    {
      id: 'commercial',
      label: 'Commercial',
      description:
        'Complete — Customer / tenant concentration, churn and pricing. 15/15 checks, accepted.',
      status: 'complete',
    },
    {
      id: 'technical',
      label: 'Technical',
      description:
        'Asset condition, capacity headroom and capex-to-maintain. 11/13 checks · 85% · agent running.',
      status: 'running',
    },
    {
      id: 'tax',
      label: 'Tax',
      description: 'Structuring, transfer pricing and historic exposure. 7/10 checks · 70% · agent running.',
      status: 'running',
    },
  ];
}

export function getOrchestratorRunActivity(): WorkbenchRunActivityItem[] {
  return [
    {
      id: '1',
      label: 'Orchestrator dispatched 9 workstream agents',
      icon: 'orchestrator',
      meta: 'just now',
    },
    { id: '2', label: 'Contract abstraction — Omar reviewing', icon: 'review' },
    { id: '3', label: 'Financial DD S3.2 — Awaiting Yusuf', icon: 'flag' },
    { id: '4', label: 'Technical DD S5.1 — Awaiting Yusuf', icon: 'flag' },
    { id: '5', label: 'Legal DD S4.3 — Awaiting Yusuf', icon: 'flag' },
  ];
}

export function getOrchestratorOutboundQuestions(): WorkbenchOrchestratorOutboundQuestion[] {
  return [
    {
      id: '1',
      text: 'Provide revenue-recognition policy for multi-year tower leases signed in FY24.',
    },
    {
      id: '2',
      text: 'Confirm change-of-control clause triggers across the top-10 tenant contracts.',
    },
    {
      id: '3',
      text: 'Share capex-to-maintain schedule for the next 36 months by site cluster.',
    },
  ];
}

export const ORCHESTRATOR_PLAN_LINES = [
  'Financial — revenue build, QoE and net-debt bridge',
  'Commercial — tenant concentration, churn and pricing',
  'Legal & Regulatory — title, permits and change-of-control',
  'Technical — asset condition and capex-to-maintain',
  'Tax — structuring and transfer pricing',
  'IT & Cyber, ESG/HSE, Insurance and Integrity/KYC in parallel',
  'IC-memo sections drafted as each workstream completes',
  'Sign-off gates at findings and outbound questions',
  'Final IC memo assembly when all nine workstreams accepted',
];

export type WorkbenchOrchestratorStatusUpdate = {
  id: string;
  title: string;
  body: string;
};

export function getOrchestratorStatusUpdates(): WorkbenchOrchestratorStatusUpdate[] {
  return [
    {
      id: 'findings-approved',
      title: 'Findings approved',
      body: "These findings can now feed the IC memo. I'll fold them into the draft.",
    },
    {
      id: 'sent-to-seller',
      title: 'Sent to the seller',
      body: 'Questions are out. Their answers will re-enter the run and update the affected workstreams.',
    },
  ];
}

export const ORCHESTRATOR_PLAN_THOUGHT =
  "Lowest-progress workstreams right now are Insurance and Commercial. I'm holding the IC-memo draft until the financial and legal outputs clear review, so the recommendation is only ever built on accepted evidence.";

export function getOrchestratorRoutingContent(deal: string, sector: string, region: string) {
  return {
    intro: 'Routing to the Financial DD agent.',
    body: `On ${deal} (${sector}, ${region}) the revenue build reconciles to the audited FY24 statements within tolerance; the swing factor is contracted vs. uncontracted income. Financial DD is the strongest workstream so far, with the revenue and EBITDA bridges signed off and working-capital normalisation still open. No quality-of-earnings red flags to date.`,
    thought: `Router confidence 0.93. Sources: Audited FS FY24 · p.4; Mgmt accounts S3.2 · p.12. This answer is grounded only in indexed data-room evidence for ${deal}.`,
  };
}
