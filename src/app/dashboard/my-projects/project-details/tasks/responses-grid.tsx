import React, { useEffect, useState, useMemo, useRef, FC } from 'react';
import {
  Stack,
  Typography,
  ToggleButtonGroup,
  ToggleButton,
  FormGroup,
  FormControlLabel,
  Switch,
} from '@mui/material';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import {
  CustomNoResultOverlay,
  CustomNoRowsOverlay,
  StyledDataGrid,
} from 'src/custom-components/reusable-functions/functions';
import {
  faChevronDown,
} from '@fortawesome/pro-light-svg-icons';
import {
  GRID_CHECKBOX_SELECTION_COL_DEF,
  GridCellEditStopParams,
  GridCellEditStopReasons,
  MuiEvent,
} from '@mui/x-data-grid-premium';
import AdvancedFiltersPanel, {
  AdvancedFiltersPanelRef,
  FilterCategoryMapping,
  filterHeaderType,
} from 'src/custom-components/custom-filter-view/custom-filter-view';

type AppliedFilters = {
  verifiedRADCenter: string[];
  structuralAnalysisReceived: string[];
  utilityAppSubmitted: string[];
  powerWalkRequired: string[];
  leaseReviewed: string[];
  routedforExecution: string[];
  typeofZoning: string[];
  zoningDuration: string[];
  gCWOIssued: string[];
  'labourCost($)': string[];
  gCBidDate: Date[];
};

interface ResponsesGridProps {
  rows: any[];
  columns: any[];
  columnGroupingModel: any;
  loading: boolean;
  rowSelectionModel: boolean;
  setRowSelectionModel: (selected: boolean) => void;
  handleSetDefaultView: () => void;
  dataGridStylesListView: object;
  setTaskAssignment: (value: boolean) => void;
  setMilestoneView: (value: boolean) => void;
  setDateView: (value: boolean) => void;
  setResponsesView: (value: boolean) => void;
  setListView: (value: boolean) => void;
  setBoardView: (value: boolean) => void;
  setCustomView: (value: boolean) => void;
  setToggleButtonOption: (value: string | null) => void;
  DrawerOpen: () => void;
  setActiveStep: (step: number) => void;
  handleClose: () => void;
  toggleButtonOption: string | null;
  handleChange: (event: React.MouseEvent<HTMLElement>, newOption: string) => void; // Add handleChange
  isCustomView?: boolean;
}

export const ResponsesGrid: FC<ResponsesGridProps> = ({
  rows,
  columns,
  columnGroupingModel,
  loading,
  rowSelectionModel,
  setRowSelectionModel,
  handleSetDefaultView,
  dataGridStylesListView,
  setTaskAssignment,
  setMilestoneView,
  setDateView,
  setResponsesView,
  setListView,
  setBoardView,
  setCustomView,
  setToggleButtonOption,
  DrawerOpen,
  setActiveStep,
  handleClose,
  toggleButtonOption,
  handleChange,
  isCustomView = false,
}) => {
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef>(null);
  const showPagination = rows.length >= 100; // Determine if pagination should be shown

  const [openAdvanceFilters, setOpenAdvanceFilters] = useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);

  const [verifiedRADCenter, setVerifiedRADCenter] = useState<filterHeaderType[]>([]);
  const [structuralAnalysisReceived, setStructuralAnalysisReceived] = useState<filterHeaderType[]>(
    []
  );
  const [utilityAppSubmitted, setUtilityAppSubmitted] = useState<filterHeaderType[]>([]);
  const [powerWalkRequired, setPowerWalkRequired] = useState<filterHeaderType[]>([]);
  const [leaseReviewed, setLeaseReviewed] = useState<filterHeaderType[]>([]);
  const [routedforExecution, setRoutedforExecution] = useState<filterHeaderType[]>([]);
  const [typeofZoning, setTypeofZoning] = useState<filterHeaderType[]>([]);
  const [zoningDuration, setZoningDuration] = useState<filterHeaderType[]>([]);
  const [GCWOIssued, setGCWOIssued] = useState<filterHeaderType[]>([]);
  const [cost, setCost] = useState<filterHeaderType[]>([]);

  const [dateFilters, setDateFilters] = useState<{
    [key: string]: Date | [Date | null, Date | null] | null;
  }>({
    'GC Bid Date': null, // Single date
  });
  const [selectedDropdownValue, setSelectedDropdownValue] = useState<{
    [key: string]: filterHeaderType[]; // Assuming filterHeaderType is your type for selected values
  }>({
    'Verified RAD Center': [], // Initially empty
    'Type of Zoning': [], 
    'Zoning Duration': [], 
    'Labour Cost ($)': [], 
  });

  const [initialVerifiedRADCenter, setInitialVerifiedRADCenter] = useState<filterHeaderType[]>([]);
  const [initialStructuralAnalysisReceived, setInitialStructuralAnalysisReceived] = useState<
    filterHeaderType[]
  >([]);
  const [initialUtilityAppSubmitted, setInitialUtilityAppSubmitted] = useState<filterHeaderType[]>(
    []
  );
  const [initialPowerWalkRequired, setInitialPowerWalkRequired] = useState<filterHeaderType[]>([]);
  const [initialLeaseReviewed, setInitialLeaseReviewed] = useState<filterHeaderType[]>([]);
  const [initialRoutedforExecution, setInitialRoutedforExecution] = useState<filterHeaderType[]>(
    []
  );
  const [initialTypeofZoning, setInitialTypeofZoning] = useState<filterHeaderType[]>([]);
  const [initialZoningDuration, setInitialZoningDuration] = useState<filterHeaderType[]>([]);
  const [initialGCWOIssued, setInitialGCWOIssued] = useState<filterHeaderType[]>([]);
  const [initialCost, setInitialCost] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    verifiedRADCenter: [],
    structuralAnalysisReceived: [],
    utilityAppSubmitted: [],
    powerWalkRequired: [],
    leaseReviewed: [],
    routedforExecution: [],
    typeofZoning: [],
    zoningDuration: [],
    gCWOIssued: [],
    'labourCost($)': [],
    gCBidDate: [],
  });

  const handleDateChange =
    (categoryName: string) => (date: Date | [Date | null, Date | null] | null) => {
      setDateFilters((prevFilters: any) => ({
        ...prevFilters,
        [categoryName]: date, // Update the date or date range in the filters
      }));
    };
    const handleDropdownValueChange = (categoryName: string) => (newValue: filterHeaderType[]) => {
      setSelectedDropdownValue((prevValues) => ({
        ...prevValues,
        [categoryName]: newValue, // Update the selectedValue for the specific category
      }));
    };

  const categoryMapping: { [key: string]: FilterCategoryMapping } = {
    'Verified RAD Center': {
      name: 'Verified RAD Center',
      items: verifiedRADCenter, // Corresponds to the state for status
      onChange: setVerifiedRADCenter,
      selectedDropdownValue: selectedDropdownValue['Verified RAD Center'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Verified RAD Center'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown', // Text field for Status
    },
    'Structural Analysis Received': {
      name: 'Structural Analysis Received',
      items: structuralAnalysisReceived, // Corresponds to the state for assignee
      onChange: setStructuralAnalysisReceived,
      isExpanded: true,
      fieldType: 'text', // Text field for Assignee(s)
    },
    'Utility App Submitted': {
      name: 'Utility App Submitted',
      items: utilityAppSubmitted, // Corresponds to the state for assignee
      onChange: setUtilityAppSubmitted,
      isExpanded: true,
      fieldType: 'text',
    },
    'Power Walk Required': {
      name: 'Power Walk Required',
      items: powerWalkRequired, // Corresponds to the state for assignee
      onChange: setPowerWalkRequired,
      isExpanded: true,
      fieldType: 'text',
    },
    'Lease Reviewed': {
      name: 'Lease Reviewed',
      items: leaseReviewed, // Corresponds to the state for assignee
      onChange: setLeaseReviewed,
      isExpanded: true,
      fieldType: 'text',
    },
    'Routed For Execution': {
      name: 'Routed For Execution',
      items: routedforExecution, // Corresponds to the state for assignee
      onChange: setRoutedforExecution,
      isExpanded: true,
      fieldType: 'text',
    },
    'Type of Zoning': {
      name: 'Type of Zoning',
      items: typeofZoning, // Corresponds to the state for assignee
      onChange: setTypeofZoning,
      selectedDropdownValue: selectedDropdownValue['Type of Zoning'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Type of Zoning'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'Zoning Duration': {
      name: 'Zoning Duration',
      items: zoningDuration, // Corresponds to the state for assignee
      onChange: setZoningDuration,
      selectedDropdownValue: selectedDropdownValue['Zoning Duration'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Zoning Duration'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'GC WO Issued': {
      name: ' GC WO Issued',
      items: GCWOIssued, // Corresponds to the state for assignee
      onChange: setGCWOIssued,
      isExpanded: true,
      fieldType: 'text',
    },
    'Labour Cost ($)': {
      name: 'Labour Cost ($)',
      items: cost, // Corresponds to the state for assignee
      onChange: setCost,
      selectedDropdownValue: selectedDropdownValue['Labour Cost ($)'], // Use selectedValues state
      setSelectedDropdownValue: handleDropdownValueChange('Labour Cost ($)'), // Use the generic handler
      isExpanded: true,
      fieldType: 'dropdown',
    },
    'GC Bid Date': {
      name: 'GC Bid Date',
      value: dateFilters['GC Bid Date'], // Use dateFilters for this field
      onChange: handleDateChange('GC Bid Date'),
      fieldType: 'date', // Date field for Due Date
    },
  };

  const customFilteredRows = useMemo(() => {
    console.log('Applied Filters:', appliedFilters);

    return rows.filter((row) => {
      let matches = true;

      // Apply verifiedRADCenter filter
      if (appliedFilters?.verifiedRADCenter?.length > 0) {
        matches =
          matches &&
          appliedFilters?.verifiedRADCenter?.some(
            (verifiedRADCenter: any) => row.verifiedRADCenter === Number(verifiedRADCenter)
          );
      }

      // Apply structuralAnalysisReceived filter
      if (appliedFilters?.structuralAnalysisReceived?.length > 0) {
        matches =
          matches &&
          appliedFilters.structuralAnalysisReceived?.some(
            (structuralAnalysisReceived: any) =>
              row.structuralAnalysisReceived === structuralAnalysisReceived
          );
      }

      // Apply utilityAppSubmitted filter
      if (appliedFilters?.utilityAppSubmitted?.length > 0) {
        matches =
          matches &&
          appliedFilters?.utilityAppSubmitted?.some(
            (utilityAppSubmitted: any) => row.utilityAppSubmitted === utilityAppSubmitted
          );
      }

      // Apply powerWalkRequired filter
      if (appliedFilters?.powerWalkRequired?.length > 0) {
        matches =
          matches &&
          appliedFilters?.powerWalkRequired?.some(
            (powerWalkRequired: any) => row.powerWalkRequired === powerWalkRequired
          );
      }
      // Apply leaseReviewed filter
      if (appliedFilters?.leaseReviewed?.length > 0) {
        matches =
          matches &&
          appliedFilters?.leaseReviewed?.some(
            (leaseReviewed: any) => row.leaseReviewed === leaseReviewed
          );
      }
      // Apply routedforExecution filter
      if (appliedFilters?.routedforExecution?.length > 0) {
        matches =
          matches &&
          appliedFilters?.routedforExecution?.some(
            (routedforExecution: any) => row.routedforExecution === routedforExecution
          );
      }

      // Apply typeofZoning filter
      if (appliedFilters?.typeofZoning?.length > 0) {
        matches =
          matches &&
          appliedFilters?.typeofZoning?.some(
            (typeofZoning: any) => row.typeofZoning === Number(typeofZoning)
          );
      }
      // Apply zoningDuration filter
      if (appliedFilters?.zoningDuration?.length > 0) {
        matches =
          matches &&
          appliedFilters?.zoningDuration?.some(
            (zoningDuration: any) => row.zoningDuration === Number(zoningDuration)
          );
      }

      // Apply GCWOIssued filter
      if (appliedFilters?.gCWOIssued?.length > 0) {
        matches =
          matches &&
          appliedFilters?.gCWOIssued?.some((gCWOIssued: any) => row.GC_WO_Issued === gCWOIssued);
      }
      // Apply cost filter
      if (appliedFilters?.['labourCost($)']?.length > 0) {
        matches =
          matches &&
          appliedFilters?.['labourCost($)']?.some((cost: any) => row.cost === Number(cost));
      }

      // Apply dueDate filter
      if (appliedFilters?.gCBidDate?.length > 0) {
        const rowDate = new Date(row?.GCBidDate);
        const selectedDate = new Date(appliedFilters?.gCBidDate[0]);
        matches =
          matches &&
          rowDate.getFullYear() === selectedDate.getFullYear() &&
          rowDate.getMonth() === selectedDate.getMonth() &&
          rowDate.getDate() === selectedDate.getDate();
      }

      return matches;
    });
  }, [appliedFilters]);

  const resetFilters = () => {
    console.log('Reset filters');

    // Reset applied filters to their initial empty state
    setAppliedFilters({
      verifiedRADCenter: [],
      structuralAnalysisReceived: [],
      utilityAppSubmitted: [],
      powerWalkRequired: [],
      leaseReviewed: [],
      routedforExecution: [],
      typeofZoning: [],
      zoningDuration: [],
      gCWOIssued: [],
      'labourCost($)': [],
      gCBidDate: [],
    });

    // Reset individual filter states to their initial state
    setVerifiedRADCenter(initialVerifiedRADCenter);
    setStructuralAnalysisReceived(initialStructuralAnalysisReceived);
    setUtilityAppSubmitted(initialUtilityAppSubmitted);
    setPowerWalkRequired(initialPowerWalkRequired);
    setLeaseReviewed(initialLeaseReviewed);
    setRoutedforExecution(initialRoutedforExecution);
    setTypeofZoning(initialTypeofZoning);
    setZoningDuration(initialZoningDuration);
    setGCWOIssued(initialGCWOIssued);
    setCost(initialCost);
    // Clear advanced filters if applicable
    if (advancedFiltersPanelRef.current) {
      console.log('clear all clicked');
      advancedFiltersPanelRef.current.handleClearAll(); // Call handleClearAll from AdvancedFiltersPanel
    }
  };
  const appliedFilterCount = useMemo(() => {
    let count = 0;

    Object.keys(appliedFilters).forEach((key) => {
      const filterValue = appliedFilters[key as keyof AppliedFilters];

      if (Array.isArray(filterValue) && filterValue.length > 0) {
        count += filterValue.length; // Count each individual filter in the array
      } else if (filterValue && !Array.isArray(filterValue)) {
        count += 1; // Count date or other non-array filters as 1
      }
    });
    return count;
  }, [appliedFilters]);

  const onCustomFilterButtonClick = () => {
    console.log('Custom button clicked');
    setOpenAdvanceFilters(true); // Open the advanced filters panel
  };

  const handleCloseAdvanceFilters = () => {
    setOpenAdvanceFilters(false);
    if (advancedFiltersPanelRef.current) {
      // Call resetTabValue from AdvancedFiltersPanel
      advancedFiltersPanelRef.current.resetTabValue();
    }
  };

  const handleDockChange = (isDockedToLeft: boolean) => {
    setIsDocktToLeft(isDockedToLeft);
    console.log('Dock to left state:', isDockedToLeft); // Or perform other actions
  };

  const handleApplyFilters = (filters: any) => {
    console.log('Applied Filters:', filters);
    setAppliedFilters(filters);
  };

  //   ------------------------------------------------------ filterCategories Function ------------------------------------------------

  // Function to create filterCategories based on columns order
  const filterCategories: FilterCategoryMapping[] = columns
    .map((column) => {
      const category = categoryMapping[column.headerName as keyof typeof categoryMapping];
      if (category) {
        return {
          name: category.name,
          items: category.items || [], // For checkbox-based categories
          value: category.value || null, // For date-based categories
          onChange: category.onChange,
          isExpanded: category.isExpanded,
          selectedDropdownValue: category.selectedDropdownValue || [],
          setSelectedDropdownValue: category.setSelectedDropdownValue,
          fieldType: category.fieldType,
        };
      }
      return null; // Skip columns that don't have a matching category
    })
    .filter(Boolean) as FilterCategoryMapping[]; // Filter out null values

  //   ------------------------------------------------------ useEffect ------------------------------------------------
  useEffect(() => {
    const verifiedRADCenterCountMap: { [key: string]: number } = {};
    const structuralAnalysisReceivedCountMap: { [key: string]: number } = {};
    const utilityAppSubmittedCountMap: { [key: string]: number } = {};
    const powerWalkRequiredCountMap: { [key: string]: number } = {};
    const leaseReviewedCountMap: { [key: string]: number } = {};
    const routedforExecutionCountMap: { [key: string]: number } = {};
    const typeofZoningCountMap: { [key: string]: number } = {};
    const zoningDurationCountMap: { [key: string]: number } = {};
    const GCWOIssuedCountMap: { [key: string]: number } = {};
    const costCountMap: { [key: string]: number } = {};

    // Iterate over project rows to count occurrences for each field
    rows.forEach((row) => {
      const {
        verifiedRADCenter,
        structuralAnalysisReceived,
        utilityAppSubmitted,
        powerWalkRequired,
        leaseReviewed,
        routedforExecution,
        typeofZoning,
        zoningDuration,
        GC_WO_Issued,
        cost,
      } = row;

      // Count verifiedRADCenter
      verifiedRADCenterCountMap[verifiedRADCenter] =
        (verifiedRADCenterCountMap[verifiedRADCenter] || 0) + 1;

      // Count structuralAnalysisReceived
      structuralAnalysisReceivedCountMap[structuralAnalysisReceived] =
        (structuralAnalysisReceivedCountMap[structuralAnalysisReceived] || 0) + 1;

      // Count utilityAppSubmitted
      utilityAppSubmittedCountMap[utilityAppSubmitted] =
        (utilityAppSubmittedCountMap[utilityAppSubmitted] || 0) + 1;

      // Count powerWalkRequiredCountMap
      powerWalkRequiredCountMap[powerWalkRequired] =
        (powerWalkRequiredCountMap[powerWalkRequired] || 0) + 1;
      // Count leaseReviewed
      leaseReviewedCountMap[leaseReviewed] = (leaseReviewedCountMap[leaseReviewed] || 0) + 1;
      // Count routedforExecutionCountMap
      routedforExecutionCountMap[routedforExecution] =
        (routedforExecutionCountMap[routedforExecution] || 0) + 1;
      // Count typeofZoningCountMap
      typeofZoningCountMap[typeofZoning] = (typeofZoningCountMap[typeofZoning] || 0) + 1;
      // Count zoningDurationCountMap
      zoningDurationCountMap[zoningDuration] = (zoningDurationCountMap[zoningDuration] || 0) + 1;

      // Count GCWOIssuedCountMap
      GCWOIssuedCountMap[GC_WO_Issued] = (GCWOIssuedCountMap[GC_WO_Issued] || 0) + 1;
      // Count costCountMap
      costCountMap[cost] = (costCountMap[cost] || 0) + 1;
    });

    // Helper function to convert count map to array of objects and sort alphabetically
    const mapToArray = (countMap: { [key: string]: number }) =>
      Object.keys(countMap)
        .map((key, index) => ({
          id: index + 1, // Assign a unique id based on the index
          label: key,
          count: countMap[key],
          checked: false, // Default value for checked
        }))
        .sort((a, b) => a.label.localeCompare(b.label)); // Sort alphabetically by label

    // Convert maps to arrays and update states
    setVerifiedRADCenter(mapToArray(verifiedRADCenterCountMap));
    setStructuralAnalysisReceived(mapToArray(structuralAnalysisReceivedCountMap));
    setUtilityAppSubmitted(mapToArray(utilityAppSubmittedCountMap));
    setPowerWalkRequired(mapToArray(powerWalkRequiredCountMap));
    setLeaseReviewed(mapToArray(leaseReviewedCountMap));
    setRoutedforExecution(mapToArray(routedforExecutionCountMap));
    setTypeofZoning(mapToArray(typeofZoningCountMap));
    setZoningDuration(mapToArray(zoningDurationCountMap));
    setGCWOIssued(mapToArray(GCWOIssuedCountMap));
    setCost(mapToArray(costCountMap));

    // Store initial states
    setInitialVerifiedRADCenter(mapToArray(verifiedRADCenterCountMap));
    setInitialStructuralAnalysisReceived(mapToArray(structuralAnalysisReceivedCountMap));
    setInitialUtilityAppSubmitted(mapToArray(utilityAppSubmittedCountMap));
    setInitialPowerWalkRequired(mapToArray(powerWalkRequiredCountMap));
    setInitialLeaseReviewed(mapToArray(leaseReviewedCountMap));
    setInitialRoutedforExecution(mapToArray(routedforExecutionCountMap));
    setInitialTypeofZoning(mapToArray(typeofZoningCountMap));
    setInitialZoningDuration(mapToArray(zoningDurationCountMap));
    setInitialGCWOIssued(mapToArray(GCWOIssuedCountMap));
    setInitialCost(mapToArray(costCountMap));
  }, []);

  return (
    <>
      <StyledDataGrid
        rows={customFilteredRows}
        columns={columns}
        columnGroupingModel={columnGroupingModel}
        density="compact"
        // onDensityChange={(newDensity) => setDensity(newDensity)}
        className="editableDrawerTables multiple-headers"
        sx={dataGridStylesListView}
        pagination={showPagination}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 100,
            },
          },
          sorting: { sortModel: [{ field: 'date', sort: 'desc' }] },
          pinnedColumns: {
            left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'locationId'],
          },
        }}
        disableVirtualization
        cellSelection
        getRowClassName={(params: any) => `super-app-theme--${params.row.status}`}
        pageSizeOptions={[25, 50, 100]}
        checkboxSelection={true}
        disableRowSelectionOnClick
        disableAggregation
        disableRowGrouping
        onCellEditStop={(params: GridCellEditStopParams, event: MuiEvent) => {
          if (params.reason === GridCellEditStopReasons.cellFocusOut) {
            event.defaultMuiPrevented = true;
          }
        }}
        slots={{
          toolbar: CustomToolbar,
          noRowsOverlay: CustomNoRowsOverlay,
          noResultsOverlay: CustomNoResultOverlay,
        }}
        slotProps={{
          toolbar: {
            loadingState: loading,
            showCreateButton: false,
            showTrashButton: false,
            showFilterButton: false,
            onCustomFilterButtonClick,
            showCustomFilterButton: true,
            appliedFilterCount, // Use memoized filter count here
            resetFilters,
            buttonText: 'Create',
            showCustomIconButtons: true,
            customIconButtons: [
              <Stack
                alignItems="center"
                direction="row"
                flexWrap="wrap"
                spacing={2}
                key={1}
              >
                <Typography
                  variant="caption"
                  sx={{ ml: '0 !important' }}
                >
                  5 min ago
                </Typography>
                <FormGroup>
                  <FormControlLabel
                    sx={{
                      mr: 0,
                      '& .MuiTypography-root': { fontSize: '14px', fontWeight: 500 },
                    }}
                    control={<Switch defaultChecked />}
                    label="Autosave"
                  />
                </FormGroup>
              </Stack>,
            ],
            showCustomMenuAutoComplete: false,
            showEllipsisMenuButton: false,
            showEllipsisButton: false,
            menuItems: [
              {
                text: 'Change Status',
                onClick: handleClose,
              },
              {
                text: 'Change Due Date',
                onClick: handleClose,
              },
            ],
            showEllipsisButtonNoCheck: true,
            menuItemsNoCheck: [
              {
                text: 'Set as default view',
                onClick: handleSetDefaultView,
              },
            ],
            showCustomMenuButton2: true,
            customMenuButtonProps2: {
              endIcon: faChevronDown,
              buttonColor: 'primary',
              buttonText: isCustomView ? 'Custom' : 'Responses',
              buttonVariant: 'outlined',
              menuItems: [
                {
                  title: 'Task Assignment',
                  onClick: () => {
                    handleClose();
                    setTaskAssignment(true);
                    setMilestoneView(false);
                    setDateView(false);
                    setResponsesView(false);
                    setListView(false);
                    setBoardView(false);
                    setToggleButtonOption(null);
                  },
                },
                {
                  title: 'Responses',
                  onClick: () => {
                    handleClose();
                    setResponsesView(true);
                    setTaskAssignment(false);
                    setMilestoneView(false);
                    setDateView(false);
                    setListView(false);
                    setBoardView(false);
                    setToggleButtonOption(null);
                  },
                },
                {
                  title: 'Dates',
                  onClick: () => {
                    handleClose();
                    setDateView(true);
                    setTaskAssignment(false);
                    setMilestoneView(false);
                    setResponsesView(false);
                    setListView(false);
                    setBoardView(false);
                    setToggleButtonOption(null);
                  },
                },
                {
                  title: 'divider',
                  onClick: () => {
                    console.log('Divider');
                  },
                },
                {
                  title: 'Custom',
                  onClick: () => {
                    DrawerOpen();
                    setActiveStep(0);
                    handleClose();
                    setToggleButtonOption(null);
                  },
                },
              ],
            },
            showExportButton: false,
            showDensitySelector: false,
            showColumnsButton: false,
            toolbarSwitchView: (
              <ToggleButtonGroup
                color="primary"
                value={toggleButtonOption}
                exclusive
                onChange={handleChange}
                aria-label="Platform"
                sx={{ height: '42px' }}
              >
                <ToggleButton
                  sx={{ textTransform: 'none' }}
                  value="Milestone"
                  onClick={() => {
                    setBoardView(false);
                    setDateView(false);
                    setTaskAssignment(false);
                    setMilestoneView(true);
                    setResponsesView(false);
                    setListView(false);
                  }}
                >
                  Milestone
                </ToggleButton>
                <ToggleButton
                  sx={{ textTransform: 'none' }}
                  value="List"
                  onClick={() => {
                    setBoardView(false);
                    setDateView(false);
                    setTaskAssignment(false);
                    setMilestoneView(false);
                    setResponsesView(false);
                    setListView(true);
                  }}
                >
                  List
                </ToggleButton>
                <ToggleButton
                  sx={{ textTransform: 'none' }}
                  value="Board"
                  onClick={() => {
                    setBoardView(true);
                    setDateView(false);
                    setTaskAssignment(false);
                    setMilestoneView(false);
                    setResponsesView(false);
                    setListView(false);
                  }}
                >
                  Board
                </ToggleButton>
              </ToggleButtonGroup>
            ),
            RowSelectionModel: rowSelectionModel,
          },
          columnsPanel: {
            sx: {
              [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                display: 'none',
              },
            },
          },
        }}
        onRowSelectionModelChange={(newRowSelectionModel) => {
          {
            newRowSelectionModel.length > 0
              ? setRowSelectionModel(true)
              : setRowSelectionModel(false);
          }
        }}
      />
      {/* Use the AdvancedFiltersPanel component */}
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        appliedFilters={appliedFilters}
      />
    </>
  );
};
