export interface MaterialRequestDetailType {
  id: number;
  assetId?: string;
  partName: string;
  partNumber: string;
  requiredQuantity: string;
  issuedQuantity: string;
  deliveredQuantity: string;
  category: string;
  manufacturer: string;
  description: string;
}

export const rows: MaterialRequestDetailType[] = [
  {
    id: 0,
  partName: 'DuroMax',
  partNumber: 'GEN-47293',
  requiredQuantity: '1',
  issuedQuantity: '0',
  deliveredQuantity: '0',
  category: 'Generator',
  manufacturer: 'MD7',
  description: '3800-Watt Dual Fuel Portable Generator',
  },
  {
    id: 1,
    partName: 'BBU3600',
    partNumber: 'BBU-3920',
    requiredQuantity: '2',
    issuedQuantity: '0',
    deliveredQuantity: '0',
    category: 'Base Band Unit	',
    manufacturer: 'Ericsson',
    description: 'LTE TDD BBU Operating Temperature: -10℃~+55℃',
  },
  {
    id: 2,
    partName: 'LDF-7 Cable	',
    partNumber: 'RET-4383	',
    requiredQuantity: '3',
    issuedQuantity: '0',
    deliveredQuantity: '0',
    category: 'GSM Antenna',
    manufacturer: 'Nokia',
    description: 'LDF-7 Cable',
  },
];
