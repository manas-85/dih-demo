import type { WorkbenchDealDetail } from './workbench-deal-detail-data';

export type DataRoomFindingLevel = 'low' | 'med' | 'high' | 'critical';

export type DataRoomFinding = {
  level: DataRoomFindingLevel;
  count: number;
};

export type DataRoomFolderCard = {
  id: string;
  number: string;
  name: string;
  category: string;
  docCount: number;
  reviewed: number;
  flagged: number;
  open: number;
};

export type DataRoomFolderRow = {
  id: string;
  name: string;
  coverage: number;
  coverageNote?: string;
  factsVerified: number;
  factCount: number;
  findings: DataRoomFinding[];
  owner: string;
  updated: string;
  itemCount: number;
};

export type DataRoomKpi = {
  key: string;
  label: string;
  value: string;
  sub: string;
  accent: string;
};

export type WorkbenchDataRoom = {
  kpis: DataRoomKpi[];
  statusLine: string;
  totalDocuments: number;
  folderCount: number;
  folderCards: DataRoomFolderCard[];
  folderRows: DataRoomFolderRow[];
};

export type DataRoomDocumentStatus = 'REQUESTED' | 'REVIEWED' | 'PENDING' | 'MISSING';

export type DataRoomDocument = {
  id: string;
  folderId: string;
  name: string;
  fileType: string;
  category: string;
  folderLabel: string;
  status: DataRoomDocumentStatus;
  owner?: string;
  updated?: string;
  ai?: 'Classified' | 'Pending' | null;
  cites?: number | null;
  findings?: string | null;
  checklist: string;
};

export type DataRoomSelectedFolder = {
  id: string;
  number?: string;
  name: string;
  category: string;
  docCount: number;
  displayName: string;
  requestedCount: number;
  missingCount: number;
};

export function resolveDataRoomFolder(folderId: string, dataRoom: WorkbenchDataRoom): DataRoomSelectedFolder | null {
  const card = dataRoom.folderCards.find(folder => folder.id === folderId);
  if (card) {
    return {
      id: card.id,
      number: card.number,
      name: card.name,
      category: card.category,
      docCount: card.docCount,
      displayName: `${card.number} ${card.name}`,
      requestedCount: folderId === 'commercial' ? 1 : Math.min(card.open, 2),
      missingCount: folderId === 'commercial' ? 0 : card.flagged > 0 ? 1 : 0,
    };
  }

  const row = dataRoom.folderRows.find(folder => folder.id === folderId);
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    category: row.name.toUpperCase(),
    docCount: row.itemCount,
    displayName: row.name,
    requestedCount: row.findings.length > 0 ? 1 : 0,
    missingCount: 0,
  };
}

const COMMERCIAL_DOCUMENTS: DataRoomDocument[] = [
  {
    id: 'doc-churn',
    folderId: 'commercial',
    name: 'Churn_Analysis',
    fileType: 'XLSX',
    category: 'COMMERCIAL',
    folderLabel: '01 Commercial',
    status: 'REQUESTED',
    checklist: '$6.1',
  },
  {
    id: 'doc-pricing',
    folderId: 'commercial',
    name: 'Pricing_Schedule',
    fileType: 'XLSX',
    category: 'COMMERCIAL',
    folderLabel: '01 Commercial',
    status: 'REVIEWED',
    owner: 'Comm DD agent',
    updated: '2d',
    ai: 'Classified',
    cites: 4,
    checklist: '$6.2',
  },
  {
    id: 'doc-plan',
    folderId: 'commercial',
    name: 'Commercial_Plan',
    fileType: 'PDF',
    category: 'COMMERCIAL',
    folderLabel: '01 Commercial',
    status: 'REVIEWED',
    owner: 'Yusuf',
    updated: '41 min',
    ai: 'Classified',
    cites: 16,
    checklist: '$6.2',
  },
  ...Array.from({ length: 39 }, (_, index) => ({
    id: `doc-commercial-extra-${index + 4}`,
    folderId: 'commercial',
    name: `Commercial_File_${index + 4}`,
    fileType: index % 2 === 0 ? 'PDF' : 'XLSX',
    category: 'COMMERCIAL',
    folderLabel: '01 Commercial',
    status: 'REVIEWED' as const,
    owner: index % 3 === 0 ? 'Comm DD agent' : 'Yusuf',
    updated: `${index + 3}d`,
    ai: 'Classified' as const,
    cites: 2 + (index % 5),
    checklist: `$6.${(index % 4) + 1}`,
  })),
];

function buildFolderDocuments(folder: DataRoomSelectedFolder): DataRoomDocument[] {
  if (folder.id === 'commercial') {
    return COMMERCIAL_DOCUMENTS;
  }

  const statuses: DataRoomDocumentStatus[] = ['REVIEWED', 'REVIEWED', 'PENDING', 'REQUESTED'];
  const types = ['PDF', 'XLSX', 'DOCX', 'PDF'];

  return Array.from({ length: Math.min(3, folder.docCount) }, (_, index) => {
    const status = statuses[index % statuses.length];
    const reviewed = status === 'REVIEWED';

    return {
      id: `${folder.id}-doc-${index + 1}`,
      folderId: folder.id,
      name: `${folder.name.replace(/\s+/g, '_')}_Doc_${index + 1}`,
      fileType: types[index % types.length],
      category: folder.category,
      folderLabel: folder.displayName,
      status,
      owner: reviewed ? `${folder.name} DD agent` : undefined,
      updated: reviewed ? `${index + 1}d` : undefined,
      ai: reviewed ? 'Classified' : status === 'REQUESTED' ? null : 'Pending',
      cites: reviewed ? 3 + index : null,
      checklist: `$${6 + index}.${index + 1}`,
    };
  });
}

export function getDataRoomFolderDocuments(folder: DataRoomSelectedFolder): DataRoomDocument[] {
  return buildFolderDocuments(folder);
}

const SIGNAL_DATA_ROOM: WorkbenchDataRoom = {
  totalDocuments: 303,
  folderCount: 9,
  statusLine: '10 reviewed | 10 pending review | 2 document requests open | 1 missing | last upload today by Yusuf',
  kpis: [
    { key: 'total', label: 'Total Documents', value: '303', sub: '+17 today · 9 folders', accent: 'info.main' },
    { key: 'classified', label: 'AI Classified', value: '98%', sub: 'of documents processed', accent: 'secondary.main' },
    { key: 'awaiting', label: 'Awaiting Review', value: '45', sub: 'classified — not yet reviewed', accent: 'warning.dark' },
    { key: 'flagged', label: 'Flagged Findings', value: '8', sub: 'across 8 documents', accent: 'warning.main' },
  ],
  folderCards: [
    { id: 'commercial', number: '01', name: 'Commercial', category: 'COMMERCIAL', docCount: 42, reviewed: 34, flagged: 3, open: 5 },
    { id: 'financials', number: '02', name: 'Financials', category: 'FINANCIAL', docCount: 42, reviewed: 34, flagged: 3, open: 5 },
    { id: 'tax', number: '03', name: 'Tax', category: 'TAX', docCount: 29, reviewed: 24, flagged: 2, open: 3 },
    { id: 'legal', number: '04', name: 'Legal & Regulatory', category: 'LEGAL & REG', docCount: 30, reviewed: 26, flagged: 1, open: 3 },
    { id: 'technical', number: '05', name: 'Technical', category: 'TECHNICAL', docCount: 30, reviewed: 24, flagged: 0, open: 6 },
    { id: 'esg', number: '06', name: 'ESG / HSE', category: 'HSE', docCount: 28, reviewed: 24, flagged: 1, open: 3 },
    { id: 'it', number: '07', name: 'IT & Cyber', category: 'IT & CYBER', docCount: 26, reviewed: 18, flagged: 2, open: 6 },
    { id: 'insurance', number: '08', name: 'Insurance', category: 'INSURANCE', docCount: 28, reviewed: 24, flagged: 1, open: 3 },
    { id: 'integrity', number: '09', name: 'Integrity / KYC', category: 'INTEGRITY-KYC', docCount: 48, reviewed: 18, flagged: 1, open: 6 },
  ],
  folderRows: [
    {
      id: 'financials',
      name: 'Financials',
      coverage: 50,
      factsVerified: 33,
      factCount: 3,
      findings: [],
      owner: 'Fin DD agent',
      updated: '41 min ago by Fin DD agent',
      itemCount: 61,
    },
    {
      id: 'corporate',
      name: 'Corporate',
      coverage: 100,
      factsVerified: 0,
      factCount: 0,
      findings: [],
      owner: 'Ghalia',
      updated: '2h ago by Ghalia',
      itemCount: 45,
    },
    {
      id: 'contracts',
      name: 'Contracts',
      coverage: 100,
      factsVerified: 0,
      factCount: 0,
      findings: [
        { level: 'high', count: 1 },
        { level: 'critical', count: 1 },
      ],
      owner: 'Omar',
      updated: '2h ago by Omar',
      itemCount: 55,
    },
    {
      id: 'commercial',
      name: 'Commercial',
      coverage: 75,
      factsVerified: 75,
      factCount: 3,
      findings: [
        { level: 'med', count: 1 },
        { level: 'high', count: 1 },
      ],
      owner: 'Comm DD agent',
      updated: '1h ago by Comm DD agent',
      itemCount: 42,
    },
    {
      id: 'tax',
      name: 'Tax',
      coverage: 100,
      factsVerified: 50,
      factCount: 2,
      findings: [{ level: 'low', count: 1 }],
      owner: 'Tax DD agent',
      updated: '3h ago by Tax DD agent',
      itemCount: 29,
    },
    {
      id: 'technical',
      name: 'Technical',
      coverage: 75,
      factsVerified: 33,
      factCount: 3,
      findings: [
        { level: 'low', count: 1 },
        { level: 'med', count: 1 },
      ],
      owner: 'Tech DD agent',
      updated: '5h ago by Tech DD agent',
      itemCount: 30,
    },
    {
      id: 'regulatory',
      name: 'Regulatory',
      coverage: 67,
      coverageNote: '3 out',
      factsVerified: 0,
      factCount: 0,
      findings: [{ level: 'high', count: 1 }],
      owner: 'Legal DD agent',
      updated: '6h ago by Legal DD agent',
      itemCount: 30,
    },
    {
      id: 'esg',
      name: 'ESG',
      coverage: 75,
      factsVerified: 50,
      factCount: 2,
      findings: [{ level: 'med', count: 1 }],
      owner: 'ESG agent',
      updated: '8h ago by ESG agent',
      itemCount: 28,
    },
  ],
};

function buildGenericDataRoom(detail: WorkbenchDealDetail): WorkbenchDataRoom {
  const docCount = detail.kpis.documents.value;
  const numericDocs = Number.parseInt(docCount, 10) || 120;

  return {
    ...SIGNAL_DATA_ROOM,
    totalDocuments: numericDocs,
    folderCount: SIGNAL_DATA_ROOM.folderCards.length,
    statusLine: `8 reviewed | 6 pending review | 1 document request open | last upload this week by ${detail.lead.split(' ')[0]}`,
    kpis: SIGNAL_DATA_ROOM.kpis.map(kpi =>
      kpi.key === 'total' ? { ...kpi, value: docCount, sub: `across ${SIGNAL_DATA_ROOM.folderCards.length} folders` } : kpi
    ),
  };
}

export function getWorkbenchDataRoom(detail: WorkbenchDealDetail): WorkbenchDataRoom {
  if (detail.slug === 'signal') {
    return SIGNAL_DATA_ROOM;
  }
  return buildGenericDataRoom(detail);
}
