export interface LocationDataType {
    id: number;
    locationId: string;
    entityType: string;
    city: string;
    region: string;
    locationManager: any;
  }
  
  export const locationData: LocationDataType[] = [
    { id: 1, locationId: 'GA104D', entityType: 'Location', city: 'Cle Elum', region: 'Pacific', locationManager: 'N/A' },
    { id: 2, locationId: 'MI101H', entityType: 'Location', city: 'Brewton', region: 'Southeast', locationManager: 'N/A' },
    { id: 3, locationId: 'GA103D', entityType: 'Location', city: 'Columbia', region: 'Southeast', locationManager: 'N/A' },
    { id: 4, locationId: 'SC100B', entityType: 'Location', city: 'Jericho', region: 'Northeast', locationManager: 'N/A' },
    { id: 5, locationId: 'NJ01C', entityType: 'Location', city: 'Galax', region: 'Mid-Atlantic', locationManager: 'N/A' },
    { id: 6, locationId: 'NJ02C', entityType: 'Location', city: 'Birmingham', region: 'Southeast', locationManager: 'N/A' },
    { id: 7, locationId: 'NY01A', entityType: 'Location', city: 'Fond Du Lac', region: 'Plains', locationManager: 'N/A' },
    { id: 8, locationId: 'MA101A', entityType: 'Location', city: 'Greencastle', region: 'Great Lakes', locationManager: 'N/A' },
    { id: 9, locationId: 'MD102A', entityType: 'Location', city: 'Greenwood', region: 'Southeast', locationManager: 'N/A' },
    { id: 10, locationId: 'PA107A', entityType: 'Location', city: 'Bozeman', region: 'Mountain', locationManager: 'N/A' },
    { id: 11, locationId: 'IN104A', entityType: 'Location', city: 'Cincinnati', region: 'Great Lakes', locationManager: 'N/A' },
    { id: 12, locationId: 'VA103A', entityType: 'Location', city: 'Jackson', region: 'South Central', locationManager: 'N/A' },
  ];