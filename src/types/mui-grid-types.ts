export interface SearchQuerySkeleton {
  page?:         number;
  pageSize?:     number;
  sortModel?:    SortModel[];
  filterModel?:  FilterModel;
  globalFilterModel?: FilterModel;
  globalSearch?: any;
}

export interface FilterModel {
  items:        Item[];
  linkOperator: 'And' | 'Or';
}

export interface Item {
  field:    string;
  operator: string;
  value?:   any;
}

// Alias for better naming consistency
export type FilterItem = Item;

export interface SortModel {
  field: string;
  sort?: 'asc' | 'desc' | null;
}


export interface SearchQuerySkeletonRequest extends SearchQuerySkeleton {
  
}