export class GPSCoordinatesRequestDTO {
    bounds?:        Bounds ;
    limit?:         number;
    page?:          number;
    filters?:       any;
    zoomLevel?:     string;
    priorityTypes?: string[];
    
    constructor() {
    }
}

export type Bounds = {
    northEast?:  LatLongObject;
    southWest?:  LatLongObject;
}

export type LatLongObject = {
  latitude?:  number;
  longitude?: number;
}



export class GPSCoordinatesResponseDTO  {
    locations?:       Location[];
    totalInViewport?: number;
    currentPage?:     number;
    totalPages?:      number;
    hasMorePages?:    boolean;
    
    constructor() {
    }
}

export type Location = {
    id?:        string;
    code?:      string;
    name?:      string;
    latitude?:  number;
    longitude?: number;
    type?:      string;
    status?:    string;
}
