export interface AssetMovementType {
  id: number;
  requestId: string;
  origin: string;
  destination: string;
  created: Date;
  time: string;
  createdBy: string;
  status: string;
  assetCount: number;
}

export const rows: AssetMovementType[] = [
  {
    id: 0,
    requestId: 'MR00042',
    origin: 'FL04A',
    destination: 'GA104D',
    created: new Date('01/28/2025'),
    time: '4:51 PM',
    createdBy: 'Eva Wilson',
    status: 'Awaiting Approval',
    assetCount: 4,
  },
  {
    id: 1,
    requestId: 'MR00043',
    origin: 'GA104D',
    destination: 'PA106D',
    created: new Date('01/27/2025'),
    time: '5:51 PM',
    createdBy: 'Amy Clarkson',
    status: 'Approved',
    assetCount: 5,
  },
  {
    id: 2,
    requestId: 'MR00044',
    origin: 'MI101H',
    destination: 'PA105A',
    created: new Date('01/26/2025'),
    time: '4:10 PM',
    createdBy: 'James Brook',
    status: 'Manager Review',
    assetCount: 6,
  },
  {
    id: 3,
    requestId: 'MR00045',
    origin: 'GA103D',
    destination: 'PA103A',
    created: new Date('01/25/2025'),
    time: '4:51 AM',
    createdBy: 'Zoe Jackson',
    status: 'Approved',
    assetCount: 7,
  },
  {
    id: 4,
    requestId: 'MR00046',
    origin: 'SC100B',
    destination: 'PA104A',
    created: new Date('01/24/2025'),
    time: '7:41 PM',
    createdBy: 'Grace Russell',
    status: 'Awaiting Approval',
    assetCount: 8,
  },
  {
    id: 5,
    requestId: 'MR00047',
    origin: 'NJ01C',
    destination: 'WV100A',
    created: new Date('01/23/2025'),
    time: '3:51 PM',
    createdBy: 'Olivia Thomas',
    status: 'Approved',
    assetCount: 10,
  },
  {
    id: 6,
    requestId: 'MR00048',
    origin: 'NJ02C',
    destination: 'VA101A',
    created: new Date('01/21/2025'),
    time: '1:49 PM',
    createdBy: 'Eva Wilson',
    status: 'Awaiting Approval',
    assetCount: 11,
  },
  {
    id: 7,
    requestId: 'MR00049',
    origin: 'NY01A',
    destination: 'IL04A',
    created: new Date('01/20/2025'),
    time: '6:59 PM',
    createdBy: 'Amy Clark',
    status: 'Approved',
    assetCount: 12,
  },
  {
    id: 8,
    requestId: 'MR00050',
    origin: 'MA101A',
    destination: 'IN01A',
    created: new Date('01/18/2025'),
    time: '4:51 PM',
    createdBy: 'Simon Moore',
    status: 'Awaiting Approval',
    assetCount: 13,
  },
  {
    id: 9,
    requestId: 'MR00051',
    origin: 'MD102A',
    destination: 'MD02C',
    created: new Date('01/17/2025'),
    time: '2:51 PM',
    createdBy: 'Sara Miller',
    status: 'Approved',
    assetCount: 14,
  },
];
