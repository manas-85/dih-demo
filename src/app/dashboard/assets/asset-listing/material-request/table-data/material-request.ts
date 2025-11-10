export interface MaterialRequestType {
  id: number;
  materialRequestId: string;
  bom: string;
  project: string;
  locations: string;
  createdOn: any;
  time: string; 
  createdBy: string;
}

export const rows: MaterialRequestType[] = [
  {
    id: 0,
    materialRequestId: 'SMR00012',
    bom: 'Bill of Materials',
    project: '5G RAN Deployment',
    locations: 'GA104D',
    createdOn: new Date('01/20/2025'),
    time: '04:00 PM',
    createdBy: 'Amy Clarkson'
  },
  {
    id: 1,
    materialRequestId: 'SMR00013',
    bom: 'Bill of Materials',
    project: '5G RAN Deployment',
    locations: 'MI101H',
    createdOn: new Date('01/19/2025'),
    time: '06:00 PM',
    createdBy: 'Simon Moore'
  },
  {
    id: 2,
    materialRequestId: 'SMR00014',
    bom: 'Bill of Materials',
    project: '5G RAN Deployment',
    locations: 'GA103D',
    createdOn: new Date('01/18/2025'),
    time: '02:00 PM',
    createdBy: 'James Brook'
  },
  {
    id: 3,
    materialRequestId: 'SMR00015',
    bom: 'Bill of Materials',
    project: '5G RAN Deployment',
    locations: 'SC100B',
    createdOn: new Date('01/20/2025'),
    time: '04:00 PM',
    createdBy: 'Olivia Thomas'
  },
];
