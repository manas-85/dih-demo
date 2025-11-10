export interface MoveRequestDetailType {
  id: number;
  assetId?: string;
  partName: string;
  partNumber: string;
  category: string;
  manufacturer: string;
  serialNumber: string;
}

export const rows: MoveRequestDetailType[] = [
  {
    id: 0,
  partName: 'Baseband Unit -48 VDC',
  partNumber: 'BBU-4729',
  category: 'Base Band Unit',
  manufacturer: 'Nokia',
  serialNumber: 'SN00023',
  },
  {
    id: 1,
    partName: 'Baseband Unit -48 VDC',
    partNumber: 'BBU-5252',
    category: 'Base Band Unit',
    manufacturer: 'Ericsson',
    serialNumber: 'SN00052',
  },
];
