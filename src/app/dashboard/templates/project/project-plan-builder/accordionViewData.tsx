export interface TableContent {
  label: string;
  value: string | number;
  type?: string;
  mandatory?: boolean;
}

export interface AccordionData {
  id: number;
  title: string;
  type?: 'table';
  duration?: string;
  owner?: string;
  dependencies?: string[];
  approval?: string;
  content?: TableContent[];
  children?: AccordionData[];
}

export const accordionData: AccordionData[] = [
  {
    id: 0,
    title: 'Site & Structural',
    children: [
      {
        id: 0,
        title: 'RAD Center Information',
        duration: '1 Day(s)',
        owner: 'David Taylor',
        dependencies: [],
        approval: 'Operational Review',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Elevation',
            value:
            'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
            type: 'paragraph',
          },
          { mandatory: true, label: 'Antenna Height (m)', value: 102, type: 'number' },
          { mandatory: true, label: 'Azimuth', value: 200, type: 'number' },
          {
            mandatory: true,
            label: 'Mounting Type',
            value: 'Lorem ipsum dolor sit amet',
            type: 'dropdown',
          },
          { mandatory: true, label: 'Coverage Area', value: '200 sqft', type: 'alphanumeric' },
        ],
      },
      {
        id: 1,
        title: 'RFDS',
        duration: '1 Day(s)',
        owner: 'David Taylor',
        dependencies: ['RAD Center Information'],
        approval: 'Network Review',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Compliance Certifications',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'dropdown',
          },
          { mandatory: true, label: 'RFDS Document', value: 102, type: 'document' },
          { mandatory: false, label: 'Frequency Band', value: 200, type: 'dropdown' },
          {
            mandatory: true,
            label: 'Installation Date',
            value: 'Lorem ipsum dolor sit amet',
            type: 'date',
          },
        ],
      },
      {
        id: 2,
        title: 'Colo App Submission',
        duration: '1 Day(s)',
        owner: 'David Taylor',
        dependencies: ['RFDS'],
        approval: 'Compliance Verification',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Application ID',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'Alphanumeric',
          },
          { mandatory: false, label: 'Applicant Name', value: 102, type: 'Alphanumeric' },
          { mandatory: false, label: 'Colo App Submission Date', value: 200, type: 'date' },
        ],
      },
      {
        id: 3,
        title: 'Color App Acceptance',
        duration: '1 Day(s)',
        owner: 'David Taylor',
        dependencies: ['Colo App Submission'],
        approval: 'Operational Review',
        type: 'table',
        content: [{ mandatory: true, label: 'Colo App Acceptance Date', value: 200, type: 'date' }],
      },
      {
        id: 4,
        title: 'Structural Analysis',
        duration: '1 Day(s)',
        owner: 'David Taylor',
        dependencies: ['Colo App Acceptance'],
        approval: 'Compliance Verification',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Structural Analysis Received',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'dropdown',
          },
          { mandatory: true, label: 'Analysis Type', value: 102, type: 'dropdown' },
          { mandatory: true, label: 'Load Assumptions', value: 200, type: 'paragraph' },
        ],
      },
      {
        id: 5,
        title: 'Mod Design',
        duration: '1 Day(s)',
        owner: 'David Taylor',
        dependencies: ['Structural Analysis'],
        approval: 'Design Evaluation',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Mod ID',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'Alphanumeric',
          },
          { mandatory: false, label: 'Mod Name', value: 102, type: 'Alphanumeric' },
          { mandatory: true, label: 'Mod Design Completion', value: 200, type: 'date' },
        ],
      },
      {
        id: 6,
        title: 'Site Walk',
        duration: '1 Day(s)',
        owner: 'David Taylor',
        dependencies: ['Mod Design'],
        approval: 'Site Assessment Review',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Site Walk ID',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'Alphanumeric',
          },
          { mandatory: true, label: 'Site Walk Scheduled Date', value: 200, type: 'date' },
          { mandatory: true, label: 'Purpose of Site Walk', value: 102, type: 'dropdown' },
          { mandatory: false, label: 'Site Walk Issues Identified', value: 102, type: 'Paragraph' },
        ],
      },
      {
        id: 7,
        title: 'Stamped/Final CD',
        duration: '1 Day(s)',
        owner: 'David Taylor',
        dependencies: ['Site Walk'],
        approval: 'Network Review',
        type: 'table',
        content: [
          { mandatory: true, label: 'CD Received Date', value: 200, type: 'date' },
          { mandatory: false, label: 'CD Document ID', value: 102, type: 'Alphanumeric' },
        ],
      },
    ],
  },
  {
    id: 1,
    title: 'Power',
    children: [
      {
        id: 0,
        title: 'Power Design',
        duration: '1 Day(s)',
        owner: 'Max Harris',
        dependencies: ['Stamped/Final CD'],
        approval: 'Equipment Approval',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Utility App Submitted',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'dropdown',
          },
        ],
      },
      {
        id: 1,
        title: 'Power Walk',
        duration: '1 Day(s)',
        owner: 'Max Harris',
        dependencies: ['Power Design'],
        approval: 'Installation Review',
        type: 'table',
        content: [{ mandatory: true, label: 'Power Walk Required', value: 200, type: 'dropdown' }],
      },
      {
        id: 2,
        title: 'Power Installation',
        duration: '1 Day(s)',
        owner: 'Max Harris',
        dependencies: ['Power Walk'],
        approval: 'Installation Review',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Service Delivery/Permanent Power Document',
            value: 200,
            type: 'document',
          },
        ],
      },
    ],
  },
  {
    id: 2,
    title: 'Regulatory',
    children: [
      {
        id: 0,
        title: 'Regulatory Documents',
        duration: '3 Day(s)',
        owner: 'Grace Russell',
        dependencies: ['Power Installation'],
        approval: 'Compliance Verification',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Regulatory Documents',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'document',
          },
        ],
      },
    ],
  },
  {
    id: 3,
    title: 'Leasing',
    children: [
      {
        id: 0,
        title: 'Leasing Documents',
        duration: '3 Day(s)',
        owner: 'Grace Russell',
        dependencies: ['Power Installation', 'Regulatory Documents'],
        approval: 'Lease Evaluation',
        type: 'table',
        content: [
          {
            mandatory: false,
            label: 'Lease Draft',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'document',
          },
        ],
      },
      {
        id: 1,
        title: 'Lease Review',
        duration: '2 Day(s)',
        owner: 'Grace Russell',
        dependencies: ['Leasing Documents'],
        approval: 'Lease Evaluation',
        type: 'table',
        content: [{ mandatory: true, label: 'Lease Reviewed', value: 200, type: 'dropdown' }],
      },
      {
        id: 2,
        title: 'Lease Execution',
        duration: '2 Day(s)',
        owner: 'Grace Russell',
        dependencies: ['Lease Review'],
        approval: 'Lease Evaluation',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Routed for Execution',
            value: 200,
            type: 'dropdown',
          },
        ],
      },
    ],
  },
  {
    id: 4,
    title: 'Zoning & Permits',
    children: [
      {
        id: 0,
        title: 'Zoning Jurisdiction Requirements',
        duration: '1 Day(s)',
        owner: 'Grace Russell',
        dependencies: ['Lease Execution'],
        approval: 'Network Review',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Type of Zoning',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'Alphanumeric',
          },
          {
            mandatory: true,
            label: 'Zoning Duration',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'number',
          },
        ],
      },
      {
        id: 1,
        title: 'Jurisdiction Documents',
        duration: '3 Day(s)',
        owner: 'Grace Russell',
        dependencies: ['Zoning Jurisdiction Requirements'],
        approval: 'Network Review',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Federal Communications Commission',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'document',
          },
          {
            mandatory: true,
            label: 'State Public Utility Commissions',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'document',
          },
          {
            mandatory: true,
            label: 'Local Governments and Municipalities',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'document',
          },
          {
            mandatory: true,
            label: 'Compliance with Privacy and Data Security Laws',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'document',
          },
          {
            mandatory: true,
            label: 'Environmental Regulations',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'document',
          },
        ],
      },
    ],
  },
  {
    id: 5,
    title: 'Equipment',
    children: [
      {
        id: 0,
        title: 'SCM',
        duration: '3 Day(s)',
        owner: 'Simon Moore',
        dependencies: ['Jurisdiction Documents'],
        approval: 'Equipment Approval',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'SCM Documents',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'document',
          },
        ],
      },
    ],
  },
  {
    id: 6,
    title: 'Site Acceptance & Closeout',
    children: [
      {
        id: 0,
        title: 'Site Acceptance',
        duration: '2 Day(s)',
        owner: 'Simon Moore',
        dependencies: ['SCM'],
        approval: 'Operational Review',
        type: 'table',
        content: [
          {
            mandatory: true,
            label: 'Site Acceptance Status',
            value: 'Lorem ipsum dolor sit amet...',
            type: 'dropdown',
          },
        ],
      },
      {
        id: 1,
        title: 'Closeout',
        duration: '4 Day(s)',
        owner: 'Simon Moore',
        dependencies: ['Site Acceptance'],
        approval: 'Operational Review',
        type: 'table',
        content: [
          { mandatory: true, label: 'Telecom Closeout', value: 200, type: 'date' },
          { mandatory: true, label: 'Power Closeout', value: 200, type: 'date' },
          { mandatory: true, label: 'Site Closeout', value: 200, type: 'date' },
        ],
      },
    ],
  },
];
