export interface SearchQuerySkeleton {
  page?:         number;
  pageSize?:     number;
  sortModel?:    SortModel[];
  filterModel?:  FilterModel;
  globalSearch?: any;
}

export interface FilterModel {
  items?:        Item[];
  linkOperator: 'And' | 'Or';
}

export interface Item {
  field?:    string;
  operator?: string;
  value?:    null | string;
}

export interface SortModel {
  field: string;
  sort: 'asc' | 'desc';
}


export interface SearchQuerySkeletonRequest extends SearchQuerySkeleton {
  
}