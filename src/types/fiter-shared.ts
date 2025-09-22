export interface FilterResponseDTO {
    columns:   Column[];
    timestamp: Date;
}

export interface Column {
    field:           string;
    headerName:      string;
    dataType:        number;
    filterable:      boolean;
    sortable:        boolean;
    filterOperators: FilterOperator[];
    filterOptions:   null;
}

export interface FilterOperator {
    value:         string;
    label:         string;
    requiresValue: boolean;
    multiValue:    boolean;
}
