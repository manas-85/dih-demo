import {GetApplyFilterFn} from "@mui/x-data-grid/models/gridFilterOperator";

export interface FilterResponseDTO {
    columns?:   Column[];
    timestamp?: Date | string;
}

export interface Column {
    field:           string;
    headerName:      string;
    FilterField?: string;
    filterField?:       string;
    dataType:        number | string ;
    filterable:      boolean;
    sortable:        boolean;
    filterOperators: FilterOperator[];
    filterOptions:   FilterOperator[] | null;
    getApplyFilterFn?: GetApplyFilterFn<any>;
}

export interface FilterOperator {
    value?:         string;
    label?:         string;
    requiresValue?: boolean;
    multiValue?:    boolean;
}
