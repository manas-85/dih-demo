import type { User, MaintenanceRowType, TravelExpenseRowType, AssetDecomRowType } from '../types';

// TODO(api): Replace with API data
export const TicketType = [
  { id: 0, name: 'Maintenance' },
  { id: 1, name: 'Assets' },
  { id: 2, name: 'Travel Expense' },
  { id: 3, name: 'Deployment' },
  { id: 4, name: 'Operations' },
  { id: 5, name: 'Inspection' },
];

// TODO(api): Replace with API data
export const maintenanceType = [
  { id: 0, name: 'Preventive Maintenance' },
  { id: 1, name: 'Corrective Maintenance' },
];

// TODO(api): Replace with API data
export const assetsType = [
  { id: 0, name: 'Asset Decommissioning' },
  { id: 1, name: 'Asset Audit' },
];

// TODO(api): Replace with API data
export const travelExpenseType = [
  { id: 0, name: 'Operational Visit' },
];

// TODO(api): Replace with API data
export const deploymentType = [
  { id: 0, name: 'Site Assessment' },
  { id: 1, name: 'Site Acquisition Report (SAR)' },
  { id: 2, name: 'C&I Acceptance' },
  { id: 3, name: 'PAC' },
];

// TODO(api): Replace with API data
export const operationType = [
  { id: 0, name: 'Backhaul Troubleshooting' },
  { id: 1, name: 'Site Access Management' },
  { id: 2, name: 'Performance Testing' },
];

// TODO(api): Replace with API data
export const inspectionType = [
  { id: 0, name: 'Performance Check' },
];

// TODO(api): Replace with API data
export const locations = [
  { id: 1, name: 'FL04A' },
  { id: 2, name: 'IN01A' },
  { id: 3, name: 'MD102A' },
  { id: 4, name: 'MI100B' },
  { id: 5, name: 'NY01A' },
  { id: 6, name: 'MD100A' },
  { id: 7, name: 'OH103A' },
  { id: 8, name: 'MD02C' },
  { id: 9, name: 'GA103D' },
  { id: 10, name: 'GA104D' },
  { id: 11, name: 'NY01A' },
  { id: 12, name: 'PA103A' },
  { id: 13, name: 'FL04A' },
  { id: 14, name: 'NJ02C' },
  { id: 15, name: 'IN01A' },
  { id: 16, name: 'WV100A' },
  { id: 17, name: 'NY01A' },
  { id: 18, name: 'VA101A' },
  { id: 19, name: 'OH105A' },
  { id: 20, name: 'FL04A' },
  { id: 21, name: 'OH105A' },
  { id: 22, name: 'PA108D' },
  { id: 23, name: 'IN104A' },
  { id: 24, name: 'NJ01C' },
  { id: 25, name: 'VA100A' },
  { id: 26, name: 'IN104A' },
  { id: 27, name: 'GA103D' },
  { id: 28, name: 'GA103D' },
  { id: 29, name: 'PA101B' },
  { id: 30, name: 'IL04A' },
  { id: 31, name: 'OH105A' },
  { id: 32, name: 'OH103A' },
  { id: 33, name: 'PA104A' },
  { id: 34, name: 'PA102B' },
  { id: 35, name: 'MA100A' },
  { id: 36, name: 'WV100A' },
  { id: 37, name: 'PA101B' },
  { id: 38, name: 'IL04A' },
  { id: 39, name: 'IN105F' },
  { id: 40, name: 'VA101A' },
  { id: 41, name: 'PA108D' },
  { id: 42, name: 'GA104D' },
  { id: 43, name: 'NY01A' },
  { id: 44, name: 'PA107A' },
  { id: 45, name: 'MI101H' },
  { id: 46, name: 'MA101A' },
  { id: 47, name: 'GA103D' },
  { id: 48, name: 'MD102A' },
  { id: 49, name: 'IN01A' },
  { id: 50, name: 'VA103A' },
];

// TODO(api): Replace with API data
export const employee = [
  { id: 1, name: 'David Taylor' },
  { id: 2, name: 'Mark Cooper' },
  { id: 3, name: 'Simon Moore' },
  { id: 4, name: 'Eva Wilson' },
  { id: 5, name: 'Zoe Jackson' },
];

// TODO(api): Replace with API data
export const drivers = [
  { id: 1, name: 'Ross Pearson', contact: '+1 (757) 555-1234', status: 'Occupied' },
  { id: 2, name: 'Jason Stewart', contact: '+1 (214) 555-5678', status: 'Occupied' },
  { id: 3, name: 'Aaron Johnson', contact: '+1 (757) 555-9876', status: 'Available' },
  { id: 4, name: 'Derek Adams', contact: '+1 (210) 555-4321', status: 'Available' },
  { id: 5, name: 'Daniel Martinez', contact: '+1 (512) 555-2468', status: 'Occupied' },
];

// TODO(api): Replace with API data
export const travelFrom = [
  { id: 1, name: 'Houston' },
  { id: 2, name: 'Austin' },
  { id: 3, name: 'Arlington' },
  { id: 4, name: 'Chesapeake' },
  { id: 5, name: 'Richmond' },
];

// TODO(api): Replace with API data
export const travelTo = [
  { id: 1, name: 'Norfolk' },
  { id: 2, name: 'Dallas' },
  { id: 3, name: 'Hampton' },
  { id: 4, name: 'San Antonio' },
  { id: 5, name: 'Austin' },
];

// TODO(api): Replace with API data
export const users: User[] = [
  { id: 1, name: 'Mark Cooper' },
  { id: 2, name: 'Simon Moore' },
  { id: 3, name: 'Eva Wilson' },
  { id: 4, name: 'Tim Matthews' },
  { id: 5, name: 'Grace Russell' },
];

// TODO(api): Replace with API data
export const tempRowsMaintenance: MaintenanceRowType[] = [
  {
    id: 0,
    location: ['FL04A', 'IN01A', 'MD102A', 'NY01A', 'OH103A', 'OH105A', 'MD02C'],
    owner: 'Mark Cooper',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 1,
    location: ['OH103A'],
    owner: 'Simon Moore',
    plannedDate: new Date('6/16/2024'),
    priority: 'High',
  },
  {
    id: 2,
    location: ['OH105A', 'MD02C'],
    owner: 'Eva Wilson',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 3,
    location: ['NY01A'],
    owner: 'Tim Matthews',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 4,
    location: ['MD02C'],
    owner: 'Grace Russell',
    plannedDate: new Date('6/16/2024'),
    priority: 'High',
  },
];

// TODO(api): Replace with API data
export const tempRowsTravelExpense: TravelExpenseRowType[] = [
  {
    id: 0,
    employee: 'Tim Matthews',
    driver: 'Ross Pearson',
    travelFrom: 'Houston',
    travelTo: 'Norfolk',
    date: new Date('6/16/2024'),
  },
  {
    id: 1,
    employee: 'Jason Steward',
    driver: 'Mark Cooper',
    travelFrom: 'Austin',
    travelTo: 'Dallas',
    date: new Date('6/16/2024'),
  },
];

// TODO(api): Replace with API data
export const tempRowsAssetDecom: AssetDecomRowType[] = [
  {
    id: 0,
    location: 'FL04A',
    assignee: 'Mark Cooper',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 1,
    location: 'OH103A',
    assignee: 'Simon Moore',
    plannedDate: new Date('6/16/2024'),
    priority: 'High',
  },
  {
    id: 2,
    location: 'MD02C',
    assignee: 'Eva Wilson',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 3,
    location: 'NY01A',
    assignee: 'Tim Matthews',
    plannedDate: new Date('6/16/2024'),
    priority: 'Critical',
  },
  {
    id: 4,
    location: 'MD02C',
    assignee: 'Grace Russell',
    plannedDate: new Date('6/16/2024'),
    priority: 'High',
  },
];
