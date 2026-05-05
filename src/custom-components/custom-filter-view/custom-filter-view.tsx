import React, {
  useState,
  useRef,
  ChangeEvent,
  SyntheticEvent,
  useEffect,
  forwardRef,
  useImperativeHandle,
} from 'react';
import {
  Backdrop,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Checkbox,
  Chip,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Link,
  OutlinedInput,
  Radio,
  RadioGroup,
  Slide,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Autocomplete,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SvgIcon,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faAngleDown,
  faEllipsisStrokeVertical,
  faEllipsisH,
  faMagnifyingGlass,
  faThumbTack,
  faAnglesDown,
  faAnglesUp,
  faArrowRight,
  faXmark,
} from '@fortawesome/pro-regular-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Dayjs } from 'dayjs';
import { DateRangePicker } from '@mui/x-date-pickers-pro/DateRangePicker';
import { SingleInputDateRangeField } from '@mui/x-date-pickers-pro/SingleInputDateRangeField';
import Calendar from '@mui/icons-material/Event';
import { useUI } from 'src/lib/hooks/use-ui';
import { formatNumber } from 'src/lib/utils/helpers';

export interface filterHeaderType {
  id: number;
  label: string;
  count?: number;
  checked?: boolean;
}

export interface FilterCategory {
  name: string;
  items: filterHeaderType[];
  onChange: (updatedItems: filterHeaderType[]) => void;
  matchCategoryName?: boolean;
}

export interface FilterCategoryMapping {
  name: string;
  items?: filterHeaderType[];
  selectedDropdownValue?: filterHeaderType[];
  setSelectedDropdownValue?: (value: filterHeaderType[]) => void;
  value?: Date | [Date | null, Date | null] | null;
  onChange: (updatedItems: any) => void;
  matchCategoryName?: boolean;
  isExpanded?: boolean;
  fieldType?: 'text' | 'date' | 'dateRange' | 'dateTime' | 'dropdown';
}

export interface QuickFilterType {
  id: number;
  value: string;
  label: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

type AppliedFilters = {
  [key: string]: any; // Allows any filter to be dynamically added
};

function FiltersTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ px: 0, py: 2 }}>{children}</Box>}
    </div>
  );
}

function filterTabsIndex(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

function sortAlphabetically(items: any[]) {
  return [...items].sort((a, b) => a.label.localeCompare(b.label));
}

export interface AdvancedFiltersPanelRef {
  handleClearAll: () => void;
  resetTabValue: () => void;
}

interface AdvancedFiltersPanelProps {
  open: boolean;
  onClose: () => void;
  onApplyFilters: (filters: any) => void;
  filterCategories: FilterCategoryMapping[];
  //setFilterCategories: (categories: FilterCategoryMapping[]) => void;
  onDockChange: (isDockedToLeft: boolean) => void;
  quickFilterLabels?: QuickFilterType[];
  // isDrawer?: boolean;
  //isDocktToLeft: boolean;
  // handleDateChange?: (categoryName: string) => (date: Date | null) => void;
  handleDateChange?: (
    categoryName: string
  ) => (date: Date | [Date | null, Date | null] | null) => void;
  appliedFilters: AppliedFilters;
  isDrawer?: boolean;
}

const AdvancedFiltersPanel = forwardRef<AdvancedFiltersPanelRef, AdvancedFiltersPanelProps>(
  (
    {
      open,
      onClose,
      onApplyFilters,
      filterCategories,
      // setFilterCategories,
      onDockChange,
      quickFilterLabels,
      handleDateChange, // Accept the handleDateChange prop
      //isDrawer = false,
      // isDocktToLeft,
      appliedFilters,
      isDrawer = false,
    },
    ref // Accept the ref parameter
  ) => {
    const { showSnackbar } = useUI();
    const [initialFilterTabvalue, setInitialFilterTabvalue] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [savedSearchTerm, setSavedSearchTerm] = useState('');
    const [value, setValue] = useState<filterHeaderType[]>([]);
    const [isFilterMenuInputValue, setFilterMenuInputValue] = useState<string | null>('');
    const [selectedQuickFilter, setSelectedQuickFilter] = useState('');
    const [isShowMore, setShowMore] = useState<{ [key: number]: boolean }>({});
    const [filteredCategoryData, setFilteredCategoryData] = useState<FilterCategoryMapping[]>([]);
    const [filteredQuickFilterLabels, setFilteredQuickFilterLabels] = useState<QuickFilterType[]>(
      []
    );
    const [showQuickFilterAccordion, setShowQuickFilterAccordion] = useState(
      (quickFilterLabels?.length ?? 0) > 0
    );
    const [selectedFilter, setSelectedFilter] = useState<{ id: number; name: string } | null>(null);
    const [customMenuOpen, setCustomMenuOpen] = useState(false);

    const queryRef = useRef<HTMLInputElement | null>(null);
    const [isEdit, setIsEdit] = useState(false);
    const [isView, setIsView] = useState(false);
    const [isExpanded, setIsExpanded] = useState<boolean>(true);
    const [isQuickFilterExpanded, setIsQuickFilterExpanded] = useState<boolean>(true);
    // const [selectedValue, setSelectedValue] = useState<filterHeaderType[]>([]);
    const [savedFilters, setSavedFilters] = useState<{ id: number; name: string; filters: any }[]>(
      []
    );

    const savedFilter = savedFilters.find((filter) => filter.id === selectedFilter?.id);

    const normalizeCategoryName: any = (categoryName: string) => {
      return categoryName
        .replace(/\s+/g, '') // Remove spaces
        .replace(/^./, (str) => str.toLowerCase()); // Make the first character lowercase
    };

    const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
      const term = event.target.value.toLowerCase();
      setSearchTerm(term);

      // Filter quick filter labels
      const filteredLabels =
        quickFilterLabels?.filter((label: any) => label.label.toLowerCase().includes(term)) || [];
      setFilteredQuickFilterLabels(filteredLabels);

      const matchQuickFilter = (label: string) => label.toLowerCase().includes(term);
      const matchQuickFilterAccordion =
        matchQuickFilter('Quick filter') || filteredQuickFilterLabels.length > 0;

      // Set the accordion visibility
      setShowQuickFilterAccordion(matchQuickFilterAccordion);
      // Filter each category based on the search term
      const filteredData = filterCategories.map((category) => {
        const matchCategoryName = category.name.toLowerCase().includes(term);

        // Handle categories with `items` (e.g., checkboxes)
        if (category.items) {
          const filteredItems = category.items.filter((item) =>
            item.label.toLowerCase().includes(term)
          );

          return {
            ...category,
            items: filteredItems, // Update items with the filtered list
            matchCategoryName, // Track if the category name itself matches the search term
          };
        }

        // Handle categories with `value` (e.g., date pickers)
        return {
          ...category,
          matchCategoryName,
        };
      });
      //  setFilterCategories(filteredData); // Directly update filterCategories here
      setFilteredCategoryData(filteredData);
    };

    const handleSavedSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
      const searchTerm = event.target.value.toLowerCase();
      setSavedSearchTerm(searchTerm);
    };

    const filteredSavedFilters = savedFilters.filter((savedFilter) =>
      savedFilter.name.toLowerCase().includes(savedSearchTerm.toLowerCase())
    );

    // useEffect(() => {
    //   console.log('filterCategories:', filterCategories);
    //   console.log('savedFilter:', savedFilter);
    // }, [filterCategories, savedFilter]);

    const handleMasterCheckboxChangeForView =
      (category: FilterCategoryMapping, savedItems: string[]) =>
      (event: React.ChangeEvent<HTMLInputElement>) => {
        const isChecked = event.target.checked;
        // Update only the items that are present in the savedCategory.items
        const updatedItems = (category?.items ?? []).map((item) => {
          const shouldBeChecked = savedItems.includes(item.label);
          return {
            ...item,
            // Only check/uncheck if the item exists in savedItems
            checked: shouldBeChecked ? isChecked : item.checked,
          };
        });

        // Update filteredCategoryData to reflect the changes in the checked state of items
        const updatedFilteredCategoryList = filterCategories.map((cat) => {
          if (cat.name === category.name) {
            // Return updated category with checked/unchecked state only for savedItems
            return {
              ...cat,
              items: updatedItems,
            };
          }
          return cat;
        });
        setFilteredCategoryData(updatedFilteredCategoryList);
        // Trigger the onChange function of the category to apply the state updates
        category.onChange(updatedItems);
        applyFiltersImmediately(updatedItems, category.name);
      };

    const handleMasterCheckboxChange =
      (category: FilterCategoryMapping) => (event: React.ChangeEvent<HTMLInputElement>) => {
        const isChecked = event.target.checked;

        const updatedItems = (category?.items ?? []).map((item) => ({
          ...item,
          checked: isChecked,
        }));

        const updatedFilteredCategoryList = filteredCategoryData.map((cat) =>
          cat.name === category.name
            ? {
                ...cat,
                items: updatedItems.filter((item) =>
                  item.label.toLowerCase().includes(searchTerm.toLowerCase())
                ),
              }
            : cat
        );
        setSelectedQuickFilter('');
        category.onChange(updatedItems);
        setFilteredCategoryData(updatedFilteredCategoryList);
        applyFiltersImmediately(updatedItems, category.name);
      };

    const handleCategoryItemChange =
      (category: FilterCategoryMapping) =>
      (id: number) =>
      (event: React.ChangeEvent<HTMLInputElement>) => {
        if (!category.items) return; // Skip if the category does not have items (e.g., a date picker)

        const checked = event.target.checked;
        // Update the items for the given category
        const updatedItems = category.items.map((item) =>
          item.id === id ? { ...item, checked } : item
        );

        // Update the filteredCategoryData if there is an active search
        const updatedFilteredCategoryList = filteredCategoryData.map((cat) =>
          cat.name === category.name
            ? {
                ...cat,
                items: updatedItems.filter((item) =>
                  item.label.toLowerCase().includes(searchTerm.toLowerCase())
                ),
              }
            : cat
        );
        setSelectedQuickFilter('');
        // Apply the updates to both the original and filtered category data
        category.onChange(updatedItems); // Call the onChange method to update state
        setFilteredCategoryData(updatedFilteredCategoryList); // Update filtered categories if applicable
        console.log('updatedItems', updatedItems);
        // Optionally apply the filters immediately
        applyFiltersImmediately(updatedItems, category.name);
      };

    // Function to handle date changes in the UI
    const handleDateFieldChange =
      (category: FilterCategoryMapping) => (date: Date | Dayjs | [Date | null, Date | null] | null) => {
        // Check if handleDateChange is defined before calling it
        if (handleDateChange) {
          // Determine if the date is a single date or a date range and handle it accordingly
          if (Array.isArray(date)) {
            // It's a date range
            handleDateChange(category.name)(date as [Date | null, Date | null]);
          } else {
            // It's a single date - convert Dayjs to Date if needed
            const dateValue = date && typeof date === 'object' && 'toDate' in date 
              ? (date as Dayjs).toDate() 
              : date as Date | null;
            handleDateChange(category.name)(dateValue);
          }
        }

        if (category.fieldType === 'date') {
          setSelectedQuickFilter('');
          category.onChange(date); // Update the category's date
          applyFiltersImmediatelyDate(date as Date | null, category.name); // Apply the filter immediately
        } else if (category.fieldType === 'dateRange') {
          setSelectedQuickFilter('');
          category.onChange(date); // Update the category's date range
          applyFiltersImmediatelyDate(date as [Date | null, Date | null], category.name);
        } else if (category.fieldType === 'dateTime') {
          setSelectedQuickFilter('');
          category.onChange(date); // Update dateTime
          applyFiltersImmediatelyDate(date as Date | null, category.name);
        }
      };

    const handleDropdownItemChange =
      (category: FilterCategoryMapping) =>
      (event: React.SyntheticEvent, newValue: filterHeaderType[]) => {
        // Create a copy of category.items to avoid mutating the original array
        const updatedItems = category.items?.map((item) => {
          // Check if the item exists in newValue
          const isInNewValue = newValue.some((newItem) => newItem.label === item.label);

          // Return the updated item with `checked: true` if it is in newValue, otherwise leave it unchanged
          return {
            ...item,
            checked: isInNewValue ? true : false,
          };
        });

        // Log the updated items for debugging
        console.log('Updated Items:', updatedItems);
        setSelectedQuickFilter('');
        // Call category's onChange handler to update the items
        category.onChange(updatedItems);

        // Update selected value state
        if (category?.setSelectedDropdownValue) {
          category?.setSelectedDropdownValue(newValue);
        }
        // setSelectedValue(newValue);
        applyFiltersImmediately(updatedItems as filterHeaderType[], category.name);
      };

    const applyFiltersImmediately = (updatedItems: filterHeaderType[], categoryName: string) => {
      const selectedFilters = { ...appliedFilters }; // Start by copying the current applied filters

      // Loop through filter categories to update the correct one
      filterCategories.forEach((curr) => {
        const normalizedKey = normalizeCategoryName(curr.name);

        // Update only the selected category filter
        if (curr.name === categoryName) {
          selectedFilters[normalizedKey] = updatedItems
            .filter((item) => item.checked)
            .map((item) => item.label);
        }
      });

      // Apply the filters, merging the updated filters with the existing ones
      applyFilters({ ...appliedFilters, ...selectedFilters });
    };

    const applyFiltersImmediatelyDate = (
      date: [Date | null, Date | null] | Date | null,
      categoryName: string
    ) => {
      // Start by copying the current applied filters
      const selectedFilters = { ...appliedFilters };

      filterCategories.forEach((curr) => {
        const normalizedKey = normalizeCategoryName(curr.name);

        if (curr.name === categoryName) {
          if (Array.isArray(date)) {
            // For date ranges (e.g., "Last Activity Performed")
            const [startDate, endDate] = date;
            selectedFilters[normalizedKey] =
              startDate && endDate ? [startDate.toISOString(), endDate.toISOString()] : [];
          } else {
            // For single dates (e.g., "Created On")
            selectedFilters[normalizedKey] = date ? [date.toISOString()] : [];
          }
        }
      });

      // Apply the filters with the newly selected date filters, keeping others intact
      applyFilters({ ...appliedFilters, ...selectedFilters });
    };

    const applyFilters = (filters: any) => {
      console.log('Filters:', filters);
      onApplyFilters(filters); // Pass the filters to the parent component
    };

    // Use useImperativeHandle to expose handleClearAll to the parent
    useImperativeHandle(ref, () => ({
      handleClearAll,
      resetTabValue() {
        setInitialFilterTabvalue(0); // Reset the tab value to 0
        setIsView(false);
        setIsEdit(false);
      }, // Expose the internal method
    }));

    const handleApplyFilters = () => {
      console.log('Apply button clicked');

      const selectedFilters = filterCategories.reduce(
        (acc, curr) => {
          const normalizedKey = normalizeCategoryName(curr.name);

          if (curr.fieldType === 'date' && curr.value !== null) {
            // Handle single date fields
            if (curr.value instanceof Date) {
              acc[normalizedKey] = [curr.value.toISOString()];
            }
          } else if (curr.fieldType === 'dateRange' && curr.value !== null) {
            // Handle date range fields
            if (Array.isArray(curr.value)) {
              const [startDate, endDate] = curr.value;
              acc[normalizedKey] = [startDate, endDate]
                .filter(Boolean)
                .map((date) => date?.toISOString());
            }
          } else if (curr.fieldType === 'dateTime' && curr.value !== null) {
            // Handle date-time fields
            if (curr.value instanceof Date) {
              acc[normalizedKey] = [curr.value.toISOString()];
            }
          } else if (curr.fieldType === 'dropdown') {
            const selectedDropdownValues =
              curr?.items?.filter((item) => item.checked).map((item) => item.label) || [];
            console.log('selectedDropdownValues', selectedDropdownValues);
            acc[normalizedKey] = selectedDropdownValues;

            // Update selectedDropdownValue for dropdown
            if (curr?.setSelectedDropdownValue) {
              curr?.setSelectedDropdownValue(curr.items?.filter((item) => item.checked) ?? []);
            }
            // setSelectedValue(curr.items?.filter((item) => item.checked) ?? []);
          }

          // Handle checkbox-based filters (non-date, non-dropdown fields)
          else {
            acc[normalizedKey] = curr?.items
              ?.filter((item) => item.checked)
              .map((item) => item.label);
          }
          // else {
          //   // Handle checkbox-based filters (non-date fields)
          //   acc[normalizedKey] = curr?.items
          //     ?.filter((item) => item.checked)
          //     .map((item) => item.label);
          // }

          return acc;
        },
        { ...appliedFilters } as any
      ); // Keep the current applied filters

      console.log('selectedFilters', selectedFilters);

      // Apply filters with dynamically collected data, including dates
      onApplyFilters({
        ...appliedFilters, // Retain previous filters
        ...selectedFilters, // Add new filters
      });

      onClose(); // Close the panel
    };

    const handleClearAll = () => {
      const clearedFilters: any = {}; // To store cleared filters

      // Create a copy of filterCategories to avoid direct mutation
      const updatedCategories = filterCategories.map((category) => {
        const normalizedKey = normalizeCategoryName(category.name);
        if (
          Array.isArray(category?.items) &&
          category?.items?.length > 0 &&
          category.fieldType != 'dropdown'
        ) {
          // Uncheck all items
          const uncheckedItems = category?.items.map((item) => ({ ...item, checked: false }));

          // Sort alphabetically after unchecking all items
          const sortedUncheckedItems = sortAlphabetically(uncheckedItems);

          // Call onChange for each category to actually update the state tied to the checkboxes
          category.onChange(sortedUncheckedItems);

          // Store cleared filter for this category (empty array for items)
          clearedFilters[normalizedKey] = [];

          // Return updated category with sorted unchecked items
          return { ...category, items: sortedUncheckedItems };
        }
        // Reset date-based filters (e.g., Created On, Last Activity Performed)
        else if (category.fieldType === 'date') {
          // Set the Created On value to null
          category.onChange(null);

          // Store null in clearedFilters for this category
          clearedFilters[normalizedKey] = null;

          // Return the updated category with a null value
          return { ...category, value: null };
        } else if (category.fieldType === 'dateRange') {
          // Set the Last Activity Performed value to [null, null] as a tuple
          const dateRange: [null, null] = [null, null]; // Explicitly cast to tuple
          category.onChange(dateRange); // Trigger onChange with date range

          // Store [null, null] in clearedFilters for this category
          clearedFilters[normalizedKey] = dateRange;

          // Return the updated category with the correct type for value
          return { ...category, value: dateRange as [Date | null, Date | null] }; // Explicit cast
        } else if (category.fieldType === 'dateTime') {
          // Reset the dateTime value to null
          category.onChange(null);

          // Store null in clearedFilters for this category
          clearedFilters[normalizedKey] = null;

          // Return the updated category with a null value
          return { ...category, value: null };
        } else if (
          Array.isArray(category?.items) &&
          category?.items?.length > 0 &&
          category.fieldType === 'dropdown'
        ) {
          if (category?.setSelectedDropdownValue) {
            category?.setSelectedDropdownValue([]);
          }
          //setSelectedValue([]);
          const uncheckedItems = category?.items.map((item) => ({ ...item, checked: false }));
          const sortedUpdatedItems = uncheckedItems.sort((a, b) =>
            a.checked === b.checked ? 0 : a.checked ? -1 : 1
          );

          category.onChange(sortedUpdatedItems);

          // Store null in clearedFilters for this category
          clearedFilters[normalizedKey] = [];

          // Return the updated category with a null value
          return { ...category, items: sortedUpdatedItems };
        }
        return category; // Return category unmodified if no changes are needed
      });
      setSelectedQuickFilter('');
      setSearchTerm('');
      // Safely check if quickFilterLabels exists and has a length > 0
      if (quickFilterLabels && quickFilterLabels.length > 0) {
        setShowQuickFilterAccordion(true); // Show Quick Filter accordion if there are quick filters
      } else {
        setShowQuickFilterAccordion(false); // Hide if no quick filters are present
      }
      // Apply the cleared filters (no filters)
      if (onApplyFilters) {
        onApplyFilters({
          ...clearedFilters,
        });
      }
      console.log('filterCategories clear all', filterCategories);

      // setFilteredCategoryData(filterCategories);
      setFilteredCategoryData(updatedCategories);
    };

    const handleSeeMoreClick = (categoryIndex: number) => (event: any) => {
      const elem = event.target?.parentNode?.previousElementSibling;

      // Check if the element exists
      if (!elem) {
        console.error("The element for 'See More' could not be found.");
        return; // Exit early if the element doesn't exist
      }

      const currentHeight = elem.style.maxHeight;

      if (currentHeight === '210px' || currentHeight === '') {
        elem.style.maxHeight = 'none';
      } else {
        elem.style.maxHeight = '210px';
      }

      // Toggle the state for the specific category
      setShowMore((prevState) => ({
        ...prevState,
        [categoryIndex]: !prevState[categoryIndex], // Toggle the specific category
      }));
    };

    const handleFilterTabsChange = (event: SyntheticEvent, newValue: number) => {
      setInitialFilterTabvalue(newValue);
      setShowMore({});
    };

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
      setFilterMenuInputValue(event.target.value);
    };

    const handleDeleteFilter = (filterId: any) => {
      setSavedFilters((prevFilters) => prevFilters.filter((filter) => filter.id !== filterId));
      if (isView) {
        setIsView(false);
        setInitialFilterTabvalue(0);
        handleClearAll();
      }
      if (isEdit) {
        setIsEdit(false);
        setInitialFilterTabvalue(0);
        handleClearAll();
      }
      if (!isView && !isEdit) {
        setInitialFilterTabvalue(0);
        handleClearAll();
      }
    };
    const handleCloneFilter = (filterToClone: any) => {
      const clonedFilter = {
        ...filterToClone,
        id: Date.now(), // Assign a new unique ID for the cloned filter
        name: `${filterToClone.name}-copy`,
      };

      setSavedFilters((prev) => [...prev, clonedFilter]); // Add the cloned filter to the saved filters list
    };

    const handleEditClicked = () => {
      setIsEdit(true);
      setIsView(false);
      setShowMore({});
      clearSearch();
      setInitialFilterTabvalue(0);
      if (selectedFilter) {
        const filterToApply = savedFilters.find((filter) => filter.id === selectedFilter.id);
        if (filterToApply) {
          applySavedFilter(filterToApply.filters); // Apply the selected filter
        }
      }
    };
    const handleViewClicked = () => {
      setIsEdit(false);
      setIsView(true);
      setShowMore({});
      clearSearch();
      setInitialFilterTabvalue(0);
      if (selectedFilter) {
        const filterToApply = savedFilters.find((filter) => filter.id === selectedFilter.id);
        if (filterToApply) {
          console.log('filterToApply.filters', filterToApply.filters);
          applySavedFilter(filterToApply.filters); // Apply the selected filter
        }
      }
    };

    const handleIconClick = () => {
      handleSaveFilter(); // Save the filter when the icon is clicked
      setCustomMenuOpen(true);
      setInitialFilterTabvalue(1);
      // Then close the menu
      setTimeout(() => {
        setCustomMenuOpen(false);
      }, 500); // 500 ms = 0.5 second
    };
    const handleSaveFilter = () => {
      if (!isFilterMenuInputValue) return;
      console.log('filterCategories saved', filterCategories);

      // Prepare the filters to save, similar to how you apply filters
      const filtersToSave = {
        categories: filterCategories.reduce((acc, curr) => {
          const normalizedKey = normalizeCategoryName(curr.name);

          // Only save categories with checked items or a value
          const checkedItems = curr?.items
            ?.filter((item) => item.checked)
            .map((item) => item.label);

          // Add the category to the accumulator if it has checked items or a value
          if ((checkedItems && checkedItems.length > 0) || curr.value !== null) {
            acc.push({
              name: curr.name,
              items: checkedItems, // Save the checked items
              value: (() => {
                // Handle date fields, date ranges, and date-time fields
                if (curr.fieldType === 'date') {
                  // Ensure that single dates are saved correctly
                  return curr.value ? curr.value : null;
                } else if (curr.fieldType === 'dateRange') {
                  // Ensure that date ranges are saved as an array of ISO strings
                  const validRange: (any[] | [Date, Date]) = Array.isArray(curr.value) ? curr.value : [null, null];
                  return validRange.map((date) => (date ? date : null));
                } else if (curr.fieldType === 'dateTime') {
                  // Handle date-time fields similarly to single dates
                  return curr.value ? curr.value : null;
                }
                // For other types (e.g., checkboxes), just return the value
                return curr.value;
              })(),
            });
          }

          return acc;
        }, [] as any), // Initialize accumulator as an empty array
      };

      // Generate a unique id using Date.now()
      const newFilter = {
        id: Date.now(), // Assign a unique ID
        name: isFilterMenuInputValue, // Use the provided filter name
        filters: filtersToSave, // Save the current state of selected filters
      };

      console.log('newFilter', newFilter);

      // Save the filter in the saved filters list
      setSavedFilters((prev) => [...prev, newFilter]);

      // Clear the input field after saving
      setFilterMenuInputValue('');
    };

    const handleApplyViewedFilter = () => {
      const currentFilters = {
        categories: filterCategories.reduce((acc, curr) => {
          const normalizedKey = normalizeCategoryName(curr.name);
          // Only save categories with checked items or valid value
          const checkedItems = curr?.items
            ?.filter((item) => item.checked)
            .map((item) => item.label);
          // Add the category to the accumulator only if it has checked items or a valid value
          if ((checkedItems && checkedItems.length > 0) || curr.value !== null) {
            acc.push({
              name: curr.name,
              items: checkedItems,
              value: (() => {
                // Handle date fields, date ranges, and date-time fields
                if (curr.fieldType === 'date') {
                  // Ensure that single dates are saved correctly
                  return curr.value ? curr.value : null;
                } else if (curr.fieldType === 'dateRange') {
                  // Ensure that date ranges are saved as an array of ISO strings
                  const validRange: (any[] | [Date, Date]) = Array.isArray(curr.value) ? curr.value : [null, null];
                  return validRange.map((date) => (date ? date : null));
                } else if (curr.fieldType === 'dateTime') {
                  // Handle date-time fields similarly to single dates
                  return curr.value ? curr.value : null;
                }
                // For other types (e.g., checkboxes), just return the value
                return curr.value;
              })(),
            });
          }
          return acc;
        }, [] as any), // Initialize accumulator as an empty array
      };
      // Apply the saved filters
      applySavedFilter(currentFilters);
      // Reset and close the view filter mode
      setIsView(false);
      clearSearch();
      setInitialFilterTabvalue(0);
      onClose(); // Close the panel
    };
    const handleSaveEditedFilters = () => {
      if (selectedFilter) {
        const filterIndex = savedFilters.findIndex((filter) => filter.id === selectedFilter.id);
        if (filterIndex !== -1) {
          // Prepare the filters to save, similar to how you apply filters
          const filtersToSave = {
            categories: filterCategories.reduce((acc, curr) => {
              const normalizedKey = normalizeCategoryName(curr.name);
              // Only save categories with checked items or a value
              const checkedItems = curr?.items
                ?.filter((item) => item.checked)
                .map((item) => item.label);
              // Add the category to the accumulator if it has checked items or a value
              if ((checkedItems && checkedItems.length > 0) || curr.value !== null) {
                acc.push({
                  name: curr.name,
                  items: checkedItems, // Save the checked items
                  value: (() => {
                    // Handle date fields, date ranges, and date-time fields
                    if (curr.fieldType === 'date') {
                      // Ensure that single dates are saved correctly
                      return curr.value ? curr.value : null;
                    } else if (curr.fieldType === 'dateRange') {
                      // Ensure that date ranges are saved as an array of ISO strings
                      const validRange: (any[] | [Date, Date]) = Array.isArray(curr.value) ? curr.value : [null, null];
                      return validRange.map((date) => (date ? date : null));
                    } else if (curr.fieldType === 'dateTime') {
                      // Handle date-time fields similarly to single dates
                      return curr.value ? curr.value : null;
                    }
                    // For other types (e.g., checkboxes), just return the value
                    return curr.value;
                  })(),
                });
              }
              return acc;
            }, [] as any), // Initialize accumulator as an empty array
          };
          // Create an updated filter with the saved filters and updated information
          const updatedFilters = {
            ...savedFilters[filterIndex], // Keep other properties of the saved filter
            name: selectedFilter.name, // Update the name field from selectedFilter
            filters: filtersToSave, // Save the current state of selected filters
          };
          console.log('updatedFilters', updatedFilters);
          // Update the saved filter in the list
          const updatedSavedFilters = [...savedFilters];
          updatedSavedFilters[filterIndex] = updatedFilters;
          // Update the state with the new filters
          setSavedFilters(updatedSavedFilters);
          // Optionally, reapply the saved filters after saving the edited filter
          applySavedFilter(updatedFilters.filters);
        }
        // Close editing mode, reset values, and show a success message
        setIsEdit(false);
        clearSearch();
        setInitialFilterTabvalue(0);
        onClose(); // Close the panel
        showSnackbar('success', 'Filter updated successfully.');
      }
    };
    const handleApplySavedFilter = () => {
      console.log('apply saved filter');
      if (selectedFilter) {
        const filterToApply = savedFilters.find((filter) => filter.id === selectedFilter.id);
        if (filterToApply) {
          applySavedFilter(filterToApply.filters); // Apply the selected filter
        }
      }
      onClose();
      setInitialFilterTabvalue(0);
    };

    const applySavedFilter = (filters: any) => {
      console.log('apply saved filters', filters);
      const { categories = [] } = filters;
      // Initialize selectedCategories as an empty object to store selected filters
      let selectedCategories: any = {};

      if (categories.length > 0) {
        // Update `filterCategories` with the saved filter state
        const updatedCategories = filterCategories.map((category) => {
          // Find matching saved category
          const matchingCategory = categories.find(
            (savedCategory: FilterCategoryMapping) =>
              normalizeCategoryName(savedCategory.name) === normalizeCategoryName(category.name)
          );

          if (matchingCategory) {
            if (
              Array.isArray(category?.items) &&
              category?.items?.length > 0 &&
              category.fieldType != 'dropdown'
            ) {
              // Update items based on the string labels in savedCategory.items
              const updatedItems = category.items.map((item) => ({
                ...item,
                checked: matchingCategory.items.includes(item.label), // Check if the saved category includes the label
              }));

              // Sort checked items to the top
              const sortedUpdatedItems = updatedItems.sort((a, b) => {
                return a.checked === b.checked ? 0 : a.checked ? -1 : 1;
              });

              // Store the checked items for each category
              const normalizedKey = normalizeCategoryName(category.name);
              selectedCategories[normalizedKey] =
                sortedUpdatedItems.filter((item) => item.checked).map((item) => item.label) || [];

              // Trigger the `onChange` handler for this category to update the filter state
              category.onChange(sortedUpdatedItems);

              return {
                ...category,
                items: sortedUpdatedItems, // Update with the new checked state
              };
            }

            if (
              category.fieldType === 'dropdown' &&
              Array.isArray(category?.items) &&
              category?.items?.length > 0
            ) {
              const updatedItems = category.items.map((item) => ({
                ...item,
                checked: matchingCategory.items.includes(item.label), // Check if saved category includes label
              }));

              const sortedUpdatedItems = updatedItems.sort((a, b) =>
                a.checked === b.checked ? 0 : a.checked ? -1 : 1
              );

              // Update selectedDropdownValue with checked items
              if (category?.setSelectedDropdownValue) {
                category?.setSelectedDropdownValue(
                  sortedUpdatedItems.filter((item) => item.checked)
                );
              }
              //setSelectedValue(sortedUpdatedItems.filter((item) => item.checked));

              const normalizedKey = normalizeCategoryName(category.name);
              selectedCategories[normalizedKey] =
                sortedUpdatedItems.filter((item) => item.checked).map((item) => item.label) || [];

              category.onChange(sortedUpdatedItems);
              return { ...category, items: sortedUpdatedItems };
            }

            // Handle date-based filters (e.g., Created On, Last Activity Performed)
            if (
              category.fieldType === 'date' ||
              category.fieldType === 'dateRange' ||
              category.fieldType === 'dateTime'
            ) {
              let dateValue = matchingCategory?.value ? matchingCategory.value : null;

              if (category.fieldType === 'date') {
                // Wrap the date value in an array, consistent with how single dates are handled
                selectedCategories[normalizeCategoryName(category.name)] = dateValue
                  ? [dateValue.toISOString()]
                  : [];
              } else if (category.fieldType === 'dateRange') {
                // Handle the date range, ensuring it's stored in an array of two dates
                selectedCategories[normalizeCategoryName(category.name)] = Array.isArray(dateValue)
                  ? dateValue.map((date) => (date ? date.toISOString() : null))
                  : [null, null];
              } else if (category.fieldType === 'dateTime') {
                selectedCategories[normalizeCategoryName(category.name)] = dateValue
                  ? [dateValue.toISOString()]
                  : [];
              }

              // Trigger the `onChange` handler for date filters
              category.onChange(dateValue);

              return {
                ...category,
                value: dateValue, // Update the value for date-based filters
              };
            }
          } else {
            // If no matching category, reset the category's items by unchecking all
            if (Array.isArray(category?.items) && category?.items?.length > 0) {
              const uncheckedItems = category.items.map((item) => ({
                ...item,
                checked: false, // Uncheck all items
              }));

              // Call onChange for each category to update the state
              category.onChange(uncheckedItems);

              // Return the category with the unchecked items
              return {
                ...category,
                items: uncheckedItems, // Ensure that the items are reset to unchecked
              };
            }
          }

          return category; // Return category as-is if there's no matching saved filter
        });

        // Apply the updated categories to the state
        setFilteredCategoryData(updatedCategories);
      }
      console.log('selectedCategories', selectedCategories);
      // Trigger filtering logic if needed
      onApplyFilters({
        ...selectedCategories, // Only the categories with checked items or empty arrays
      });
    };

    const handleClear = () => {
      if (selectedFilter) {
        setSelectedFilter(null); // Clear the selected filter by setting it to null
        handleClearAll();
      }
    };

    const handleQuickFilterChange = (event: any) => {
      setSelectedQuickFilter(event.target.value);
      const clearedFilters: any = {}; // To store cleared filters

      // Create a copy of filterCategories to avoid direct mutation
      const updatedCategories = filterCategories.map((category) => {
        const normalizedKey = normalizeCategoryName(category.name);

        if (
          Array.isArray(category?.items) &&
          category?.items?.length > 0 &&
          category.fieldType != 'dropdown'
        ) {
          // Uncheck all items
          const uncheckedItems = category?.items.map((item) => ({ ...item, checked: false }));

          // Sort alphabetically after unchecking all items
          const sortedUncheckedItems = sortAlphabetically(uncheckedItems);

          // Call onChange for each category to actually update the state tied to the checkboxes
          category.onChange(sortedUncheckedItems);

          // Store cleared filter for this category (empty array for items)
          clearedFilters[normalizedKey] = [];

          // Return updated category with sorted unchecked items
          return { ...category, items: sortedUncheckedItems };
        }
        // Reset date-based filters (e.g., Created On, Last Activity Performed)
        else if (category.fieldType === 'date') {
          category.onChange(null);

          // Store null in clearedFilters for this category
          clearedFilters[normalizedKey] = null;

          // Return the updated category with a null value
          return { ...category, value: null };
        } else if (category.fieldType === 'dateRange') {
          // Set the Last Activity Performed value to [null, null] (date range with no values)
          const dateRange: [null, null] = [null, null]; // Ensure it's always a tuple
          category.onChange(dateRange); // Trigger onChange with date range

          // Store [null, null] in clearedFilters for this category
          clearedFilters[normalizedKey] = dateRange;

          // Return the updated category with a null value
          return { ...category, value: dateRange }; // Ensure it's a tuple of [Date | null, Date | null]
        } else if (category.fieldType === 'dateTime') {
          // Reset the dateTime value to null
          category.onChange(null);

          // Store null in clearedFilters for this category
          clearedFilters[normalizedKey] = null;

          // Return the updated category with a null value
          return { ...category, value: null };
        } else if (
          Array.isArray(category?.items) &&
          category?.items?.length > 0 &&
          category.fieldType === 'dropdown'
        ) {
          if (category?.setSelectedDropdownValue) {
            category?.setSelectedDropdownValue([]);
          }
          //setSelectedValue([]);
          const uncheckedItems = category?.items.map((item) => ({ ...item, checked: false }));
          const sortedUpdatedItems = uncheckedItems.sort((a, b) =>
            a.checked === b.checked ? 0 : a.checked ? -1 : 1
          );

          category.onChange(sortedUpdatedItems);

          // Store null in clearedFilters for this category
          clearedFilters[normalizedKey] = [];

          // Return the updated category with a null value
          return { ...category, items: sortedUpdatedItems };
        }
        return category; // Return category unmodified if no changes are needed
      });

      // Apply the cleared filters (no filters)
      if (onApplyFilters) {
        onApplyFilters({
          ...clearedFilters,
        });
      }

      // Update the filterCategories state to reflect the changes
      setFilteredCategoryData(updatedCategories);
    };

    const clearSearch = () => {
      setSearchTerm('');
      if (quickFilterLabels && quickFilterLabels.length > 0) {
        setShowQuickFilterAccordion(true); // Show Quick Filter accordion if there are quick filters
      } else {
        setShowQuickFilterAccordion(false); // Hide if no quick filters are present
      }
      setFilteredCategoryData(filterCategories);
    };

    const handleCategoryToggle = (categoryName: string) => {
      // Toggle the specific category's isExpanded property
      filterCategories.forEach((category) => {
        if (category.name === categoryName) {
          category.isExpanded = !category.isExpanded; // Toggle the isExpanded property
        }
      });
      setFilteredCategoryData([...filterCategories]); // Update the state with the new expanded/collapsed status
    };

    // Expand all categories
    const handleExpandAll = () => {
      setIsExpanded(true);
      setIsQuickFilterExpanded(true);
      filterCategories.forEach((category) => {
        category.isExpanded = true; // Directly modify isExpanded
      });
      setFilteredCategoryData([...filterCategories]); // Update the state
    };

    // Collapse all categories
    const handleCollapseAll = () => {
      setIsExpanded(false);
      setIsQuickFilterExpanded(false);
      filterCategories.forEach((category) => {
        category.isExpanded = false; // Directly modify isExpanded
      });
      setFilteredCategoryData([...filterCategories]); // Update the state
    };
    const handleCloseView: any = () => {
      setIsView(false);
      clearSearch();
      setInitialFilterTabvalue(1);
      // handleClearAll();
    };

    return (
      <>
        {isDrawer ? (
          <>
            <Stack
              onClick={(e) => e.stopPropagation()}
              sx={{
                width: '350px',
                // height: 'calc(100vh - 127px)',
                 height: 'calc(100vh - 113px)',
               // height: 'calc(100vh - 33px)',
                position: isDrawer ? 'relative' : 'absolute',
                right: isDrawer ? 'auto' : '16px',
                bottom: isDrawer ? 'auto' : '16px',
              }}
            >
              <Card sx={{ height: '100%' }}>
                <CardContent sx={{ p: 2, '&:last-child': { py: '8px !important' } }}>
                  <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Stack
                      direction="row"
                      sx={{ width: '100%' }}
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Tabs
                        value={initialFilterTabvalue}
                        onChange={handleFilterTabsChange}
                        sx={{
                          '&.MuiTabs-root': {
                            minHeight: '42px',
                            '& .MuiTab-root': {
                              minHeight: '42px',
                            },
                          },
                        }}
                      >
                        <Tab
                          label="Filters"
                          {...filterTabsIndex(0)}
                        />
                        <Tab
                          label="Saved"
                          {...filterTabsIndex(1)}
                        />
                      </Tabs>
                      <CustomMenuButton
                        buttonIcon={faEllipsisStrokeVertical}
                        isIconButton={true}
                        iconButtonColor="text.secondary"
                        menuIconColor="inherit"
                        menuIconSizeLG={16}
                        menuIconSizeXS={16}
                        buttonIconSizeLG={20}
                        customMenuOpen={customMenuOpen} // Add this prop
                        menuItems={[
                          {
                            title: 'Dock to left',
                            icon: faThumbTack,
                            onClick: () => {
                              onDockChange(true);
                            },
                          },
                          // Check if the initialFilterTabvalue is 0, only then show Expand/Collapse All
                          ...(initialFilterTabvalue === 0
                            ? [
                                isExpanded
                                  ? {
                                      title: 'Collapse All',
                                      icon: faAnglesUp,
                                      onClick: () => {
                                        handleCollapseAll();
                                      },
                                    }
                                  : {
                                      title: 'Expand All',
                                      icon: faAnglesDown,
                                      onClick: () => {
                                        handleExpandAll();
                                      },
                                    },
                              ]
                            : []), // If condition is not met, return an empty array (no items)
                          {
                            title: 'divider',
                            onClick: () => {
                              console.log('Divider');
                              //setMenuOpen(false); // Close the menu
                            },
                          },
                          // Conditional rendering of the custom menu item
                          ...(!isEdit && !isView && initialFilterTabvalue !== 1
                            ? [
                                {
                                  title: 'custom',
                                  onClick: () => {
                                    console.log('Hello');
                                  },
                                  content: (
                                    <TextField
                                      size="small"
                                      label="Save Filter"
                                      placeholder="Filter Name"
                                      variant="outlined"
                                      value={isFilterMenuInputValue}
                                      onChange={handleInputChange}
                                      onKeyDown={(e) => {
                                        e.stopPropagation();  // Stop the event from propagating up to menu handlers
                                      }}
                                      sx={{
                                        mt: 1.5,
                                        mb: 1,
                                        mx: 1.5,
                                        '& .MuiOutlinedInput-root': {
                                          '& fieldset': {
                                            borderColor: 'transparent',
                                          },
                                          '&:hover fieldset': {
                                            borderColor: 'transparent',
                                          },
                                          '&.Mui-focused fieldset': {
                                            borderColor: 'transparent',
                                          },
                                        },
                                      }}
                                      InputProps={{
                                        endAdornment: (
                                          <InputAdornment position="end">
                                            <IconButton
                                              onClick={() => {
                                                handleIconClick();
                                              }}
                                            >
                                              <FontAwesomeIcon
                                                style={{ fontSize: '18px' }}
                                                icon={faArrowRight}
                                              />
                                            </IconButton>
                                          </InputAdornment>
                                        ),
                                      }}
                                    />
                                  ),
                                },
                              ]
                            : []), // Return an empty array if condition fails
                        ]}
                      />
                    </Stack>
                  </Box>

                  <FiltersTabPanel
                    value={initialFilterTabvalue}
                    index={0}
                  >
                    {!isEdit && !isView && (
                      <Stack>
                        <OutlinedInput
                          sx={{
                            width: '100%',
                            maxWidth: '100%',
                            minWidth: '285px',
                          }}
                          fullWidth
                          inputProps={{
                            ref: queryRef,
                            sx: { py: 1.375, ml: '4px' },
                          }}
                          placeholder="Search in filters"
                          startAdornment={
                            <InputAdornment position="start">
                              <FontAwesomeIcon
                                icon={faMagnifyingGlass}
                                color="palette.neutral[500]"
                              />
                            </InputAdornment>
                          }
                          endAdornment={
                            <InputAdornment position="end">
                              {searchTerm && (
                                <FontAwesomeIcon
                                  icon={faXmark}
                                  style={{ cursor: 'pointer' }}
                                  onClick={clearSearch}
                                />
                              )}
                            </InputAdornment>
                          }
                          value={searchTerm}
                          onChange={handleSearchChange}
                        />

                        <Scrollbar
                          sx={{
                            height: "calc(100vh - 290px)",
                            paddingRight: '10px',
                          }}
                        >
                          <Stack
                            pt={2}
                            spacing={2}
                          >
                            {/* Quick Filter Accordion */}
                            {showQuickFilterAccordion && (
                              <Accordion
                                expanded={isQuickFilterExpanded} // Controls expansion based on state
                                onChange={() => setIsQuickFilterExpanded(!isQuickFilterExpanded)}
                                className="FilterAccordian"
                              >
                                <AccordionSummary
                                  sx={{ px: '8px !important' }}
                                  expandIcon={
                                    <IconButton>
                                      <SvgIcon
                                        sx={{
                                          cursor: 'pointer',
                                          fontSize: '16px',
                                          fontStyle: 'normal',
                                          fontWeight: '400',
                                        }}
                                      >
                                        <FontAwesomeIcon icon={faAngleDown} />
                                      </SvgIcon>
                                    </IconButton>
                                  }
                                >
                                  <Typography
                                    color="primary"
                                    variant="button"
                                  >
                                    Quick Filters
                                  </Typography>
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <RadioGroup
                                    value={selectedQuickFilter}
                                    onChange={handleQuickFilterChange}
                                  >
                                    {(searchTerm
                                      ? filteredQuickFilterLabels
                                      : quickFilterLabels ?? []
                                    ).map(({ value, label }) => (
                                      <FormControlLabel
                                        key={value}
                                        value={value}
                                        control={<Radio />}
                                        label={
                                          <Typography
                                            variant="subtitle2"
                                            color={
                                              selectedQuickFilter === value
                                                ? 'primary'
                                                : 'text.primary'
                                            }
                                          >
                                            {label}
                                          </Typography>
                                        }
                                        sx={{
                                          backgroundColor:
                                            selectedQuickFilter === value
                                              ? 'primary.lightest'
                                              : 'transparent',
                                          borderRadius: '4px',
                                          height: '32px',
                                          pl: 1,
                                          pr: 1,
                                          mr: 0,
                                        }}
                                      />
                                    ))}
                                  </RadioGroup>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/* Category Accordion */}
                            {(searchTerm ? filteredCategoryData : filterCategories)
                              .filter(
                                (category) =>
                                  // Exclude date-based fields from being shown in the accordion
                                  category.fieldType !== 'date' &&
                                  category.fieldType !== 'dateRange' &&
                                  category.fieldType !== 'dateTime' &&
                                  category.fieldType !== 'dropdown'
                              )
                              .map(
                                (category, index) =>
                                  (category?.matchCategoryName ||
                                    (category?.items ?? []).length > 0) && ( // Fallback for category.items
                                    <Accordion
                                      key={index}
                                      expanded={category?.isExpanded} // Control expansion using the isExpanded property
                                      onChange={() => handleCategoryToggle(category?.name)} // Toggle accordion expansion
                                      sx={{
                                        '&.MuiAccordion-root': {
                                          border: 'none',
                                          boxShadow: 'none',
                                          marginBottom: '0px',
                                        },
                                        '&.MuiAccordion-root:before': {
                                          display: 'none',
                                        }, // Hide the default border line before the category
                                      }}
                                    >
                                      <AccordionSummary
                                        sx={{
                                          px: '8px !important',
                                          height: '30px',
                                          '&.MuiAccordionSummary-root.Mui-expanded': {
                                            minHeight: '48px',
                                          },
                                        }}
                                        expandIcon={
                                          <IconButton>
                                            <SvgIcon
                                              sx={{
                                                cursor: 'pointer',
                                                fontSize: '16px',
                                                fontStyle: 'normal',
                                                fontWeight: '400',
                                              }}
                                            >
                                              <FontAwesomeIcon icon={faAngleDown} />
                                            </SvgIcon>
                                          </IconButton>
                                        }
                                      >
                                        <FormControlLabel
                                          control={
                                            <Checkbox
                                              checked={
                                                (category?.items?.length ?? 0) > 0 &&
                                                (category?.items?.every((item) => item.checked) ??
                                                  false)
                                              } // Ensure category.items exists and is not empty before checking
                                              indeterminate={
                                                (category?.items?.length ?? 0) > 0 &&
                                                category?.items?.some((item) => item.checked) &&
                                                !category?.items?.every((item) => item.checked)
                                              } // Ensure indeterminate logic only runs when category.items exists
                                              onChange={handleMasterCheckboxChange(category)}
                                            />
                                          }
                                          label={
                                            <Typography
                                              color={
                                                category?.items?.some((item) => item.checked)
                                                  ? 'primary.main'
                                                  : 'text.primary'
                                              }
                                              variant="button"
                                            >
                                              {category.name}
                                            </Typography>
                                          }
                                        />
                                      </AccordionSummary>
                                      <AccordionDetails
                                        sx={{
                                          px: '0px !important',
                                          '&.MuiAccordionDetails-root': {
                                            borderTop: 'none',
                                            padding: '0px 16px',
                                          },
                                        }}
                                      >
                                        <Stack gap={1}>
                                          <Stack
                                            gap={0.5}
                                            sx={{
                                              overflow: 'hidden',
                                              maxHeight: '228px',
                                            }}
                                            pl={1}
                                          >
                                            {(category?.items ?? [])
                                              .slice(
                                                0,
                                                isShowMore[index] ? category?.items?.length : 5
                                              ) // Fallback for category.items
                                              .map((item) => (
                                                <Stack
                                                  key={item.id}
                                                  sx={{
                                                    position: 'relative',
                                                    width: '100%',
                                                  }}
                                                >
                                                  <FormControlLabel
                                                    control={
                                                      <Checkbox
                                                        checked={item.checked}
                                                        onChange={handleCategoryItemChange(
                                                          category
                                                        )(item.id)}
                                                      />
                                                    }
                                                    label={
                                                      <Typography
                                                        variant="subtitle2"
                                                        sx={{
                                                          color: item.checked
                                                            ? 'primary.main'
                                                            : 'text.primary',
                                                        }}
                                                      >
                                                        {item.label}
                                                      </Typography>
                                                    }
                                                    sx={{
                                                      backgroundColor: item.checked
                                                        ? 'primary.lightest'
                                                        : 'transparent',
                                                      marginRight: 0,
                                                      paddingRight: item.count != null ? '58px' : '8px',
                                                      borderRadius: '4px',
                                                      height: '32px',
                                                    }}
                                                  />
                                                  {item.count != null && (
                                                  <Stack
                                                    sx={{
                                                      position: 'absolute',
                                                      right: '8px',
                                                      top: '5px',
                                                    }}
                                                  >
                                                    <Chip
                                                      label={
                                                        <Typography
                                                          variant="caption"
                                                          sx={{
                                                            color: 'primary.main',
                                                            fontSize: '12px',
                                                          }}
                                                        >
                                                          {formatNumber(item.count ?? 0)}
                                                        </Typography>
                                                      }
                                                      variant="outlined"
                                                      sx={{
                                                        backgroundColor: 'common.white',
                                                        height: '24px',
                                                        width: '42px',
                                                        borderColor: 'primary.main',
                                                        color: 'primary.main',
                                                      }}
                                                    />
                                                  </Stack>
                                                  )}
                                                </Stack>
                                              ))}
                                          </Stack>
                                          {!searchTerm &&
                                            Array.isArray(category?.items) &&
                                            category.items.length > 5 && (
                                              <Link
                                                sx={{
                                                  cursor: 'pointer',
                                                  px: 1,
                                                }}
                                                onClick={handleSeeMoreClick(index)}
                                              >
                                                <Typography
                                                  variant="body2"
                                                  color="text.secondary"
                                                >
                                                  {isShowMore[index] ? 'Show less' : 'Show more'}
                                                </Typography>
                                              </Link>
                                            )}
                                        </Stack>
                                      </AccordionDetails>
                                    </Accordion>
                                  )
                              )}

                            {(searchTerm ? filteredCategoryData : filterCategories).map(
                              (category, index) => {
                                const categoryMatchesSearch =
                                  !searchTerm ||
                                  category.name.toLowerCase().includes(searchTerm.toLowerCase());
                                if (category.fieldType === 'dateRange' && categoryMatchesSearch) {
                                  // Use DateRangePicker if the value is a tuple (Date range)
                                  if (Array.isArray(category.value)) {
                                    return (
                                      <LocalizationProvider
                                        key={index}
                                        dateAdapter={AdapterDayjs}
                                      >
                                        <DateRangePicker
                                          slots={{
                                            field: SingleInputDateRangeField,
                                          }}
                                          value={
                                            Array.isArray(category.value)
                                              ? category.value // If it's already a tuple, use it
                                              : [category.value || null, null] // Otherwise, create a tuple
                                          }
                                          onChange={handleDateFieldChange(category)}
                                          slotProps={{
                                            textField: {
                                              label: category.name, // Use dynamic category name
                                              variant: 'outlined',
                                              InputProps: {
                                                endAdornment: (
                                                  <InputAdornment position="end">
                                                    <Calendar />
                                                  </InputAdornment>
                                                ),
                                              },
                                            },
                                          }}
                                        />
                                      </LocalizationProvider>
                                    );
                                  }
                                }
                                // Use DatePicker if the value is a single Date
                                else if (category.fieldType === 'date' && categoryMatchesSearch) {
                                  return (
                                    <LocalizationProvider
                                      key={index}
                                      dateAdapter={AdapterDayjs}
                                    >
                                      <DatePicker
                                        className="no-label-date-field"
                                        sx={{ width: '100%' }}
                                        value={Array.isArray(category?.value) ? null : category?.value}
                                        onChange={handleDateFieldChange(category)}
                                        slotProps={{
                                          textField: {
                                            label: category.name, // Use dynamic category name
                                            placeholder: category.name,
                                            variant: 'outlined',
                                          },
                                        }}
                                      />
                                    </LocalizationProvider>
                                  );
                                } else if (
                                  category.fieldType === 'dateTime' &&
                                  categoryMatchesSearch
                                ) {
                                  return (
                                    <LocalizationProvider
                                      key={index}
                                      dateAdapter={AdapterDayjs}
                                    >
                                      <DateTimePicker
                                        value={Array.isArray(category?.value) ? null : category?.value}
                                        onChange={handleDateFieldChange(category)} // Handle DateTime change with your dynamic method
                                        slotProps={{
                                          textField: {
                                            label: category.name, // Use dynamic category name
                                            placeholder: category.name,
                                            variant: 'outlined',
                                          },
                                        }}
                                      />
                                    </LocalizationProvider>
                                  );
                                } else if (
                                  category.fieldType === 'dropdown' &&
                                  categoryMatchesSearch
                                ) {
                                  return (
                                    <Autocomplete
                                      multiple
                                      key={category.name}
                                      options={
                                        category?.items?.filter((item) => !item.checked) ?? []
                                      } // Exclude already selected items
                                      getOptionLabel={(option: filterHeaderType) => option.label}
                                      // value={selectedValue}
                                      value={category?.selectedDropdownValue}
                                      onChange={handleDropdownItemChange(category)}
                                      filterSelectedOptions
                                      renderTags={(value, getTagProps) =>
                                        value.map((option, index) => (
                                          <Chip
                                            key={option.id ?? index}
                                            label={option.label}
                                            onDelete={() => {
                                              // Handle deletion by updating the selected value without the deleted item
                                              // const updatedValue = selectedValue.filter(
                                              //   (val) => val.label !== option.label
                                              // );
                                              const updatedValue =
                                                category?.selectedDropdownValue?.filter(
                                                  (val) => val.label !== option.label
                                                );
                                              handleDropdownItemChange(category)(
                                                null as any,
                                                updatedValue || []
                                              );
                                              // handleDropdownItemChange(category)(
                                              //   null as any,
                                              //   updatedValue
                                              // );
                                            }}
                                            sx={{
                                              backgroundColor: 'primary.light', // Light blue background for selected tags
                                              color: 'primary.main', // Primary color for the tag text
                                              borderRadius: '12px', // Rounded corners for the tag
                                              '& .MuiChip-deleteIcon': {
                                                color: 'primary.main', // Make the delete icon the same color as the text
                                                fontSize: '20px', // Set the font size for the delete icon
                                              },
                                              height: '25px', // height of the chip
                                            }}
                                          />
                                        ))
                                      }
                                      filterOptions={(options, { inputValue }) => {
                                        // Filter options based on the input and exclude selected values
                                        return options.filter((option) => {
                                          // return (
                                          //   option.label
                                          //     .toLowerCase()
                                          //     .includes(inputValue.toLowerCase()) &&
                                          //   !selectedValue.some(
                                          //     (selected) => selected.label === option.label
                                          //   )
                                          // );
                                          return (
                                            option.label
                                              .toLowerCase()
                                              .includes(inputValue.toLowerCase()) &&
                                            !category?.selectedDropdownValue?.some(
                                              (selected) => selected.label === option.label
                                            )
                                          );
                                        });
                                      }}
                                      renderInput={(params) => (
                                        <TextField
                                          {...params}
                                          fullWidth
                                          label={category.name}
                                          variant="outlined"
                                        />
                                      )}
                                    />
                                  );
                                }

                                return null; // Skip rendering if it doesn't match
                              }
                            )}
                          </Stack>
                        </Scrollbar>
                      </Stack>
                    )}
                    {isEdit && !isView && (
                      <Stack>
                        <OutlinedInput
                          sx={{
                            width: '100%',
                            maxWidth: '100%',
                            minWidth: '285px',
                          }}
                          defaultValue=""
                          fullWidth
                          inputProps={{
                            ref: queryRef,
                            sx: { py: 1.375, ml: '4px' },
                          }}
                          onChange={handleSearchChange}
                          placeholder="Search in filters"
                          startAdornment={
                            <InputAdornment position="start">
                              <FontAwesomeIcon
                                icon={faMagnifyingGlass}
                                color="palette.neutral[500]"
                              />
                            </InputAdornment>
                          }
                          endAdornment={
                            <InputAdornment position="end">
                              {searchTerm && (
                                <FontAwesomeIcon
                                  icon={faXmark}
                                  style={{ cursor: 'pointer' }}
                                  onClick={clearSearch}
                                />
                              )}
                            </InputAdornment>
                          }
                          value={searchTerm}
                        />
                        <FormControl
                          sx={{
                            width: '100%',
                            maxWidth: '100%',
                            minWidth: '285px',
                            mt: 2, // Add margin between filters and input
                          }}
                        >
                          <InputLabel htmlFor="filter-name-input">Filter Name</InputLabel>{' '}
                          {/* Add a label */}
                          <OutlinedInput
                            id="filter-name-input" // Connects the label to this input
                            label="Filter Name" // Needed for the label to work properly
                            value={selectedFilter?.name || ''} // Bind to selected filter's name (allow empty string when cleared)
                            onChange={(e) =>
                              setSelectedFilter((prev) =>
                                prev ? { ...prev, name: e.target.value } : null
                              )
                            } // Update the name in selected filter
                            placeholder="Edit filter name"
                            inputProps={{
                              ref: queryRef,
                              sx: {
                                py: 1.375,
                                ml: '4px',
                                fontSize: '14px',
                                fontStyle: 'normal',
                                fontFamily: 'Inter',
                                fontWeight: '600',
                              },
                            }}
                          />
                        </FormControl>

                        <Scrollbar
                          sx={{
                            height: "calc(100vh - 349px)",
                            paddingRight: '10px',
                          }}
                        >
                          <Stack
                            pt={2}
                            spacing={2}
                          >
                            {/* Quick Filter Accordion */}
                            {showQuickFilterAccordion && (
                              <Accordion
                                expanded={isQuickFilterExpanded} // Controls expansion based on state
                                onChange={() => setIsQuickFilterExpanded(!isQuickFilterExpanded)}
                                className="FilterAccordian"
                              >
                                <AccordionSummary
                                  sx={{ px: '8px !important' }}
                                  expandIcon={
                                    <IconButton>
                                      <SvgIcon
                                        sx={{
                                          cursor: 'pointer',
                                          fontSize: '16px',
                                          fontStyle: 'normal',
                                          fontWeight: '400',
                                        }}
                                      >
                                        <FontAwesomeIcon icon={faAngleDown} />
                                      </SvgIcon>
                                    </IconButton>
                                  }
                                >
                                  <Typography
                                    color="primary"
                                    variant="button"
                                  >
                                    Quick Filters
                                  </Typography>
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <RadioGroup
                                    value={selectedQuickFilter}
                                    onChange={handleQuickFilterChange}
                                  >
                                    {(searchTerm
                                      ? filteredQuickFilterLabels
                                      : quickFilterLabels ?? []
                                    ).map(({ value, label }) => (
                                      <FormControlLabel
                                        key={value}
                                        value={value}
                                        control={<Radio />}
                                        label={
                                          <Typography
                                            variant="subtitle2"
                                            color={
                                              selectedQuickFilter === value
                                                ? 'primary'
                                                : 'text.primary'
                                            }
                                          >
                                            {label}
                                          </Typography>
                                        }
                                        sx={{
                                          backgroundColor:
                                            selectedQuickFilter === value
                                              ? 'primary.lightest'
                                              : 'transparent',
                                          borderRadius: '4px',
                                          height: '32px',
                                          pl: 1,
                                          pr: 1,
                                          mr: 0,
                                        }}
                                      />
                                    ))}
                                  </RadioGroup>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/* Category Accordion */}
                            {(searchTerm ? filteredCategoryData : filterCategories)
                              .filter(
                                (category) =>
                                  // Exclude date-based fields from being shown in the accordion
                                  category.fieldType !== 'date' &&
                                  category.fieldType !== 'dateRange' &&
                                  category.fieldType !== 'dateTime' &&
                                  category.fieldType !== 'dropdown'
                              ) // Exclude the specific categories from showing as accordions
                              .map(
                                (category, index) =>
                                  (category?.matchCategoryName ||
                                    (category?.items ?? []).length > 0) && ( // Fallback for category.items
                                    <Accordion
                                      key={index}
                                      expanded={category?.isExpanded} // Control expansion using the isExpanded property
                                      onChange={() => handleCategoryToggle(category?.name)} // Toggle accordion expansion
                                      sx={{
                                        '&.MuiAccordion-root': {
                                          border: 'none',
                                          boxShadow: 'none',
                                          marginBottom: '0px',
                                        },
                                        '&.MuiAccordion-root:before': {
                                          display: 'none',
                                        }, // Hide the default border line before the category
                                      }}
                                    >
                                      <AccordionSummary
                                        sx={{
                                          px: '8px !important',
                                          height: '30px',
                                          '&.MuiAccordionSummary-root.Mui-expanded': {
                                            minHeight: '48px',
                                          },
                                        }}
                                        expandIcon={
                                          <IconButton>
                                            <SvgIcon
                                              sx={{
                                                cursor: 'pointer',
                                                fontSize: '16px',
                                                fontStyle: 'normal',
                                                fontWeight: '400',
                                              }}
                                            >
                                              <FontAwesomeIcon icon={faAngleDown} />
                                            </SvgIcon>
                                          </IconButton>
                                        }
                                      >
                                        <FormControlLabel
                                          control={
                                            <Checkbox
                                              checked={
                                                (category?.items?.length ?? 0) > 0 &&
                                                (category?.items?.every((item) => item.checked) ??
                                                  false)
                                              } // Ensure category.items exists and is not empty before checking
                                              indeterminate={
                                                (category?.items?.length ?? 0) > 0 &&
                                                category?.items?.some((item) => item.checked) &&
                                                !category?.items?.every((item) => item.checked)
                                              } // Ensure indeterminate logic only runs when category.items exists
                                              onChange={handleMasterCheckboxChange(category)}
                                            />
                                          }
                                          label={
                                            <Typography
                                              color={
                                                category?.items?.some((item) => item.checked)
                                                  ? 'primary.main'
                                                  : 'text.primary'
                                              }
                                              variant="button"
                                            >
                                              {category.name}
                                            </Typography>
                                          }
                                        />
                                      </AccordionSummary>
                                      <AccordionDetails
                                        sx={{
                                          px: '0px !important',
                                          '&.MuiAccordionDetails-root': {
                                            borderTop: 'none',
                                            padding: '0px 16px',
                                          },
                                        }}
                                      >
                                        <Stack gap={1}>
                                          <Stack
                                            gap={0.5}
                                            sx={{
                                              overflow: 'hidden',
                                              maxHeight: '228px',
                                            }}
                                            pl={1}
                                          >
                                            {(category?.items ?? [])
                                              .slice(
                                                0,
                                                isShowMore[index] ? category?.items?.length : 5
                                              ) // Fallback for category.items
                                              .map((item) => (
                                                <Stack
                                                  key={item.id}
                                                  sx={{
                                                    position: 'relative',
                                                    width: '100%',
                                                  }}
                                                >
                                                  <FormControlLabel
                                                    control={
                                                      <Checkbox
                                                        checked={item.checked}
                                                        onChange={handleCategoryItemChange(
                                                          category
                                                        )(item.id)}
                                                      />
                                                    }
                                                    label={
                                                      <Typography
                                                        variant="subtitle2"
                                                        sx={{
                                                          color: item.checked
                                                            ? 'primary.main'
                                                            : 'text.primary',
                                                        }}
                                                      >
                                                        {item.label}
                                                      </Typography>
                                                    }
                                                    sx={{
                                                      backgroundColor: item.checked
                                                        ? 'primary.lightest'
                                                        : 'transparent',
                                                      marginRight: 0,
                                                      paddingRight: item.count != null ? '58px' : '8px',
                                                      borderRadius: '4px',
                                                      height: '32px',
                                                    }}
                                                  />
                                                  {item.count != null && (
                                                  <Stack
                                                    sx={{
                                                      position: 'absolute',
                                                      right: '8px',
                                                      top: '5px',
                                                    }}
                                                  >
                                                    <Chip
                                                      label={
                                                        <Typography
                                                          variant="caption"
                                                          sx={{
                                                            color: 'primary.main',
                                                            fontSize: '12px',
                                                          }}
                                                        >
                                                          {formatNumber(item.count ?? 0)}
                                                        </Typography>
                                                      }
                                                      variant="outlined"
                                                      sx={{
                                                        backgroundColor: 'common.white',
                                                        height: '24px',
                                                        width: '42px',
                                                        borderColor: 'primary.main',
                                                        color: 'primary.main',
                                                      }}
                                                    />
                                                  </Stack>
                                                  )}
                                                </Stack>
                                              ))}
                                          </Stack>
                                          {!searchTerm &&
                                            Array.isArray(category?.items) &&
                                            category.items.length > 5 && (
                                              <Link
                                                sx={{
                                                  cursor: 'pointer',
                                                  px: 1,
                                                }}
                                                onClick={handleSeeMoreClick(index)}
                                              >
                                                <Typography
                                                  variant="body2"
                                                  color="text.secondary"
                                                >
                                                  {isShowMore[index] ? 'Show less' : 'Show more'}
                                                </Typography>
                                              </Link>
                                            )}
                                        </Stack>
                                      </AccordionDetails>
                                    </Accordion>
                                  )
                              )}

                            {(searchTerm ? filteredCategoryData : filterCategories).map(
                              (category, index) => {
                                const categoryMatchesSearch =
                                  !searchTerm ||
                                  category.name.toLowerCase().includes(searchTerm.toLowerCase());
                                // Check if the category is date range and matches the search term
                                if (category.fieldType === 'dateRange' && categoryMatchesSearch) {
                                  // Use DateRangePicker if the value is a tuple (Date range)
                                  if (Array.isArray(category.value)) {
                                    return (
                                      <LocalizationProvider
                                        key={index}
                                        dateAdapter={AdapterDayjs}
                                      >
                                        <DateRangePicker
                                          slots={{
                                            field: SingleInputDateRangeField,
                                          }}
                                          value={
                                            Array.isArray(category.value)
                                              ? category.value // If it's already a tuple, use it
                                              : [category.value || null, null] // Otherwise, create a tuple
                                          }
                                          onChange={handleDateFieldChange(category)}
                                          slotProps={{
                                            textField: {
                                              label: category.name, // Use dynamic category name
                                              variant: 'outlined',
                                              InputProps: {
                                                endAdornment: (
                                                  <InputAdornment position="end">
                                                    <Calendar />
                                                  </InputAdornment>
                                                ),
                                              },
                                            },
                                          }}
                                        />
                                      </LocalizationProvider>
                                    );
                                  }
                                }

                                // Check if the category is simple date and matches the search term
                                else if (category.fieldType === 'date' && categoryMatchesSearch) {
                                  return (
                                    <LocalizationProvider
                                      key={index}
                                      dateAdapter={AdapterDayjs}
                                    >
                                      <DatePicker
                                        className="no-label-date-field"
                                        sx={{ width: '100%' }}
                                        value={Array.isArray(category?.value) ? null : category?.value}
                                        // value={category.value || null}
                                        onChange={handleDateFieldChange(category)}
                                        slotProps={{
                                          textField: {
                                            label: category.name, // Use dynamic category name
                                            placeholder: category.name,
                                            variant: 'outlined',
                                          },
                                        }}
                                      />
                                    </LocalizationProvider>
                                  );
                                } else if (
                                  category.fieldType === 'dateTime' &&
                                  categoryMatchesSearch
                                ) {
                                  return (
                                    <LocalizationProvider
                                      key={index}
                                      dateAdapter={AdapterDayjs}
                                    >
                                      <DateTimePicker
                                        value={Array.isArray(category?.value) ? null : category?.value}
                                        onChange={handleDateFieldChange(category)} // Handle DateTime change with your dynamic method
                                        slotProps={{
                                          textField: {
                                            label: category.name, // Use dynamic category name
                                            placeholder: category.name,
                                            variant: 'outlined',
                                          },
                                        }}
                                      />
                                    </LocalizationProvider>
                                  );
                                } else if (
                                  category.fieldType === 'dropdown' &&
                                  categoryMatchesSearch
                                ) {
                                  return (
                                    <Autocomplete
                                      multiple
                                      key={category.name}
                                      options={
                                        category?.items?.filter((item) => !item.checked) ?? []
                                      } // Exclude already selected items
                                      getOptionLabel={(option: filterHeaderType) => option.label}
                                      // value={selectedValue}
                                      value={category?.selectedDropdownValue}
                                      onChange={handleDropdownItemChange(category)}
                                      filterSelectedOptions
                                      renderTags={(value, getTagProps) =>
                                        value.map((option, index) => (
                                          <Chip
                                            key={option.id ?? index}
                                            label={option.label}
                                            onDelete={() => {
                                              // Handle deletion by updating the selected value without the deleted item
                                              // const updatedValue = selectedValue.filter(
                                              //   (val) => val.label !== option.label
                                              // );
                                              const updatedValue =
                                                category?.selectedDropdownValue?.filter(
                                                  (val) => val.label !== option.label
                                                );
                                              handleDropdownItemChange(category)(
                                                null as any,
                                                updatedValue || []
                                              );
                                              // handleDropdownItemChange(category)(
                                              //   null as any,
                                              //   updatedValue
                                              // );
                                            }}
                                            sx={{
                                              backgroundColor: 'primary.light', // Light blue background for selected tags
                                              color: 'primary.main', // Primary color for the tag text
                                              borderRadius: '12px', // Rounded corners for the tag
                                              '& .MuiChip-deleteIcon': {
                                                color: 'primary.main', // Make the delete icon the same color as the text
                                                fontSize: '20px', // Set the font size for the delete icon
                                              },
                                              height: '25px', // height of the chip
                                            }}
                                          />
                                        ))
                                      }
                                      filterOptions={(options, { inputValue }) => {
                                        // Filter options based on the input and exclude selected values
                                        return options.filter((option) => {
                                          // return (
                                          //   option.label
                                          //     .toLowerCase()
                                          //     .includes(inputValue.toLowerCase()) &&
                                          //   !selectedValue.some(
                                          //     (selected) => selected.label === option.label
                                          //   )
                                          // );
                                          return (
                                            option.label
                                              .toLowerCase()
                                              .includes(inputValue.toLowerCase()) &&
                                            !category?.selectedDropdownValue?.some(
                                              (selected) => selected.label === option.label
                                            )
                                          );
                                        });
                                      }}
                                      renderInput={(params) => (
                                        <TextField
                                          {...params}
                                          fullWidth
                                          label={category.name}
                                          variant="outlined"
                                        />
                                      )}
                                    />
                                  );
                                }

                                return null; // Skip rendering if it doesn't match
                              }
                            )}
                          </Stack>
                        </Scrollbar>
                      </Stack>
                    )}
                    {isView && (
                      <Stack>
                        <OutlinedInput
                          sx={{
                            width: '100%',
                            maxWidth: '100%',
                            minWidth: '285px',
                          }}
                          defaultValue=""
                          fullWidth
                          inputProps={{
                            ref: queryRef,
                            sx: { py: 1.375, ml: '4px' },
                          }}
                          onChange={handleSearchChange}
                          placeholder="Search in filters"
                          startAdornment={
                            <InputAdornment position="start">
                              <FontAwesomeIcon
                                icon={faMagnifyingGlass}
                                color="palette.neutral[500]"
                              />
                            </InputAdornment>
                          }
                          endAdornment={
                            <InputAdornment position="end">
                              {searchTerm && (
                                <FontAwesomeIcon
                                  icon={faXmark}
                                  style={{ cursor: 'pointer' }}
                                  onClick={clearSearch}
                                />
                              )}
                            </InputAdornment>
                          }
                          value={searchTerm}
                        />
                        <Typography
                          sx={{
                            width: '100%',
                            maxWidth: '100%',
                            minWidth: '285px',
                            ml: '4px',
                            paddingTop: '16px',
                            backgroundColor: 'background.paper', // Optional: similar to the TextField background
                            paddingLeft: '8px', // Optional: padding inside the box
                            color: 'text.primary',
                            fontSize: '14px',
                            fontStyle: 'normal',
                            fontFamily: 'Inter',
                            fontWeight: '600',
                          }}
                        >
                          {selectedFilter?.name || 'Selected filter name'}
                        </Typography>

                        <Scrollbar
                          sx={{
                            height: "calc(100vh - 327px)",
                            paddingRight: '10px',
                          }}
                        >
                          <Stack
                            pt={2}
                            spacing={2}
                          >
                            {/* Category Accordion */}
                            {savedFilter?.filters?.categories
                              ?.filter((savedCategory: any) => {
                                // Ensure savedCategory.items exists and is an array
                                if (!Array.isArray(savedCategory.items)) {
                                  return false; // Skip if items don't exist or aren't an array
                                }

                                // Check if the category name or any of its items match the search term
                                const matchesCategoryName =
                                  !searchTerm ||
                                  savedCategory.name
                                    .toLowerCase()
                                    .includes(searchTerm.toLowerCase());

                                const matchesItemLabels = savedCategory.items.some((item: any) =>
                                  item.toLowerCase().includes(searchTerm.toLowerCase())
                                );

                                // Ensure savedCategory.items has a length > 0
                                const hasItems = savedCategory.items.length > 0;

                                // Return the category only if it has matching search criteria and has items
                                return (matchesCategoryName || matchesItemLabels) && hasItems;
                              })
                              ?.map((savedCategory: any, index: number) => {
                                const category = filterCategories.find(
                                  (filterCategory: any) =>
                                    filterCategory.name === savedCategory.name
                                );

                                if (!category) return null;

                                const allItemsChecked = savedCategory.items?.every(
                                  (label: string) =>
                                    category.items?.some(
                                      (item: any) => item.label === label && item.checked
                                    )
                                );

                                const someItemsChecked = savedCategory.items?.some(
                                  (label: string) =>
                                    category.items?.some(
                                      (item: any) => item.label === label && item.checked
                                    )
                                );
                                return (
                                  <Accordion
                                    key={index}
                                    expanded={category?.isExpanded || !!searchTerm} // Control expansion using the isExpanded property or when searching
                                    onChange={() => handleCategoryToggle(category?.name)} // Toggle accordion expansion
                                    sx={{
                                      '&.MuiAccordion-root': {
                                        border: 'none',
                                        boxShadow: 'none',
                                        marginBottom: '0px',
                                      },
                                      '&.MuiAccordion-root:before': {
                                        display: 'none',
                                      }, // Hide the default border line before the category
                                    }}
                                  >
                                    <AccordionSummary
                                      sx={{
                                        px: '8px !important',
                                        height: '30px',
                                        '&.MuiAccordionSummary-root.Mui-expanded': {
                                          minHeight: '48px',
                                        },
                                      }}
                                      expandIcon={
                                        <IconButton>
                                          <SvgIcon
                                            sx={{
                                              cursor: 'pointer',
                                              fontSize: '16px',
                                              fontStyle: 'normal',
                                              fontWeight: '400',
                                            }}
                                          >
                                            <FontAwesomeIcon icon={faAngleDown} />
                                          </SvgIcon>
                                        </IconButton>
                                      }
                                    >
                                      <FormControlLabel
                                        control={
                                          <Checkbox
                                            checked={allItemsChecked} // All items are checked
                                            indeterminate={someItemsChecked && !allItemsChecked} // Some items checked, but not all
                                            onChange={handleMasterCheckboxChangeForView(
                                              category,
                                              savedCategory.items
                                            )}
                                          />
                                        }
                                        label={
                                          <Typography
                                            color={
                                              someItemsChecked ? 'primary.main' : 'text.primary'
                                            }
                                            variant="button"
                                          >
                                            {category.name}
                                          </Typography>
                                        }
                                      />
                                    </AccordionSummary>
                                    <AccordionDetails
                                      sx={{
                                        px: '0px !important',
                                        '&.MuiAccordionDetails-root': {
                                          borderTop: 'none',
                                          padding: '0px 16px',
                                        },
                                      }}
                                    >
                                      <Stack gap={1}>
                                        <Stack
                                          gap={0.5}
                                          sx={{
                                            overflow: 'hidden',
                                            maxHeight: '228px',
                                          }}
                                          pl={1}
                                        >
                                          {(category?.items ?? [])
                                            .filter((item: any) => {
                                              // Filter items that are included in the savedCategory items and match the search term
                                              const isIncludedInSavedCategory =
                                                savedCategory?.items?.includes(item.label);
                                              const matchesSearchTerm =
                                                !searchTerm ||
                                                item.label
                                                  .toLowerCase()
                                                  .includes(searchTerm.toLowerCase());

                                              return isIncludedInSavedCategory && matchesSearchTerm; // Show only those matching both conditions
                                            })
                                            .slice(
                                              0,
                                              isShowMore[index] ? category?.items?.length : 5
                                            ) // Optionally show more items
                                            .map((item: any) => (
                                              <Stack
                                                key={item.id}
                                                sx={{
                                                  position: 'relative',
                                                  width: '100%',
                                                }}
                                              >
                                                <FormControlLabel
                                                  control={
                                                    <Checkbox
                                                      checked={item.checked}
                                                      onChange={handleCategoryItemChange(category)(
                                                        item.id
                                                      )}
                                                    />
                                                  }
                                                  label={
                                                    <Typography
                                                      variant="subtitle2"
                                                      sx={{
                                                        color: item.checked
                                                          ? 'primary.main'
                                                          : 'text.primary',
                                                      }}
                                                    >
                                                      {item.label}
                                                    </Typography>
                                                  }
                                                  sx={{
                                                    backgroundColor: item.checked
                                                      ? 'primary.lightest'
                                                      : 'transparent',
                                                    marginRight: 0,
                                                    paddingRight: item.count != null ? '58px' : '8px',
                                                    borderRadius: '4px',
                                                    height: '32px',
                                                  }}
                                                />
                                                {item.count != null && (
                                                <Stack
                                                  sx={{
                                                    position: 'absolute',
                                                    right: '8px',
                                                    top: '5px',
                                                  }}
                                                >
                                                  <Chip
                                                    label={
                                                      <Typography
                                                        variant="caption"
                                                        sx={{
                                                          color: 'primary.main',
                                                          fontSize: '12px',
                                                        }}
                                                      >
                                                        {item.count}
                                                      </Typography>
                                                    }
                                                    variant="outlined"
                                                    sx={{
                                                      backgroundColor: 'common.white',
                                                      height: '24px',
                                                      width: '42px',
                                                      borderColor: 'primary.main',
                                                      color: 'primary.main',
                                                    }}
                                                  />
                                                </Stack>
                                                )}
                                              </Stack>
                                            ))}
                                        </Stack>
                                        {!searchTerm && savedCategory?.items?.length > 5 && (
                                          <Link
                                            sx={{
                                              cursor: 'pointer',
                                              px: 1,
                                            }}
                                            onClick={handleSeeMoreClick(index)}
                                          >
                                            <Typography
                                              variant="body2"
                                              color="text.secondary"
                                            >
                                              {isShowMore[index] ? 'Show less' : 'Show more'}
                                            </Typography>
                                          </Link>
                                        )}
                                      </Stack>
                                    </AccordionDetails>
                                  </Accordion>
                                );
                              })}

                            {(searchTerm ? filteredCategoryData : filterCategories).map(
                              (category, index) => {
                                // Check if the savedFilter has data for the current category
                                const normalizedKey = normalizeCategoryName(category.name);
                                const savedFilterData = savedFilter?.filters?.[normalizedKey];
                                console.log('savedFilterData', savedFilterData);
                                const categoryMatchesSearch =
                                  !searchTerm ||
                                  category.name.toLowerCase().includes(searchTerm.toLowerCase());
                                // Show date range picker if it's in the savedFilter
                                if (
                                  category.fieldType === 'dateRange' &&
                                  Array.isArray(category?.value) &&
                                  (category.value[0] !== null || category.value[1] !== null) &&
                                  categoryMatchesSearch
                                ) {
                                  return (
                                    <LocalizationProvider
                                      key={index}
                                      dateAdapter={AdapterDayjs}
                                    >
                                      <DateRangePicker
                                        slots={{
                                          field: SingleInputDateRangeField,
                                        }}
                                        value={(() => {
                                          const raw = category.value ?? savedFilterData;
                                          return Array.isArray(raw) ? raw : undefined;
                                        })()} // Use saved filter value if available
                                        onChange={handleDateFieldChange(category)}
                                        slotProps={{
                                          textField: {
                                            label: category.name, // Dynamic category name
                                            variant: 'outlined',
                                            InputProps: {
                                              endAdornment: (
                                                <InputAdornment position="end">
                                                  <Calendar />
                                                </InputAdornment>
                                              ),
                                            },
                                          },
                                        }}
                                      />
                                    </LocalizationProvider>
                                  );
                                }

                                // Show simple date if it's in the savedFilter
                                else if (
                                  category.fieldType === 'date' &&
                                  category?.value &&
                                  categoryMatchesSearch
                                ) {
                                  return (
                                    <LocalizationProvider
                                      key={index}
                                      dateAdapter={AdapterDayjs}
                                    >
                                      <DatePicker
                                        className="no-label-date-field"
                                        sx={{ width: '100%' }}
                                        value={(() => {
                                          const raw = category.value ?? savedFilterData;
                                          return Array.isArray(raw) ? undefined : raw;
                                        })()} // Use saved filter value if available
                                        onChange={handleDateFieldChange(category)}
                                        slotProps={{
                                          textField: {
                                            label: category.name, // Dynamic category name
                                            placeholder: category.name,
                                            variant: 'outlined',
                                          },
                                        }}
                                      />
                                    </LocalizationProvider>
                                  );
                                }
                                // Show date time if it's in the savedFilter
                                else if (
                                  category.fieldType === 'dateTime' &&
                                  category?.value &&
                                  categoryMatchesSearch
                                ) {
                                  return (
                                    <LocalizationProvider
                                      key={index}
                                      dateAdapter={AdapterDayjs}
                                    >
                                      <DateTimePicker
                                        value={(() => {
                                          const raw = category?.value ?? savedFilterData;
                                          return Array.isArray(raw) ? undefined : raw;
                                        })()}
                                        onChange={handleDateFieldChange(category)} // Handle DateTime change with your dynamic method
                                        slotProps={{
                                          textField: {
                                            label: category.name, // Use dynamic category name
                                            placeholder: category.name,
                                            variant: 'outlined',
                                          },
                                        }}
                                      />
                                    </LocalizationProvider>
                                  );
                                }

                                return null; // Skip rendering if it doesn't match
                              }
                            )}
                          </Stack>
                        </Scrollbar>
                      </Stack>
                    )}
                    <CardActions
                      sx={{
                        width: '100%',
                      }}
                    >
                      <Stack
                        flexDirection="row"
                        justifyContent="flex-end"
                        gap={2}
                        pt={1}
                        sx={{
                          borderTop: 1,
                          borderColor: 'divider',
                          width: '100%',
                        }}
                      >
                        {!isEdit && !isView && (
                          <>
                            <Button
                              size="small"
                              variant="text"
                              color="inherit"
                              onClick={handleClearAll}
                            >
                              Clear All
                            </Button>
                            <Button
                              size="small"
                              variant="contained"
                              color="primary"
                              onClick={handleApplyFilters}
                            >
                              Apply
                            </Button>
                          </>
                        )}
                        {isEdit && !isView && (
                          <>
                            <Button
                              size="small"
                              variant="text"
                              color="inherit"
                              onClick={handleClearAll}
                            >
                              Clear All
                            </Button>
                            <Button
                              size="small"
                              variant="contained"
                              color="primary"
                              onClick={handleSaveEditedFilters}
                            >
                              Save
                            </Button>
                          </>
                        )}
                        {isView && (
                          <>
                            <Button
                              size="small"
                              variant="text"
                              color="inherit"
                              onClick={handleCloseView}
                            >
                              Cancel
                            </Button>
                            <Button
                              size="small"
                              variant="contained"
                              color="primary"
                              onClick={handleApplyViewedFilter}
                            >
                              Apply
                            </Button>
                          </>
                        )}
                      </Stack>
                    </CardActions>
                  </FiltersTabPanel>

                  <FiltersTabPanel
                    value={initialFilterTabvalue}
                    index={1}
                  >
                    <Stack>
                      {savedFilters.length === 0 ? (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                        >
                          No saved filters
                        </Typography>
                      ) : (
                        <>
                          <OutlinedInput
                            sx={{
                              width: '100%',
                              maxWidth: '100%',
                              minWidth: '285px',
                              marginBottom: '16px',
                            }}
                            fullWidth
                            inputProps={{
                              ref: queryRef,
                              sx: { py: 1.375, ml: '4px' },
                            }}
                            onChange={handleSavedSearchChange}
                            placeholder="Search"
                            startAdornment={
                              <InputAdornment position="start">
                                <FontAwesomeIcon
                                  icon={faMagnifyingGlass}
                                  color="palette.neutral[500]"
                                />
                              </InputAdornment>
                            }
                            endAdornment={
                              <InputAdornment position="end">
                                {savedSearchTerm && (
                                  <FontAwesomeIcon
                                    icon={faXmark}
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => setSavedSearchTerm('')}
                                  />
                                )}
                              </InputAdornment>
                            }
                            value={savedSearchTerm}
                          />
                          <Scrollbar
                            sx={{
                              height: "calc(100vh - 306px)",
                              paddingRight: '10px',
                            }}
                          >
                            {filteredSavedFilters.map((saveFilter, index) => (
                              <Stack
                                key={index}
                                direction="row"
                                alignItems="center"
                                justifyContent="space-between"
                                sx={{
                                  backgroundColor:
                                    selectedFilter?.id === saveFilter.id
                                      ? 'primary.lightest'
                                      : 'transparent',
                                  borderRadius: '4px',
                                  mr: 0,
                                  width: '100%',
                                  mb: 1, // Add margin between filters
                                  height: '32px',
                                  padding: '8px',
                                }}
                              >
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={selectedFilter?.id === saveFilter.id}
                                      onChange={() => {
                                        if (selectedFilter?.id === saveFilter.id) {
                                          // If the same filter is checked, uncheck it (deselect)
                                          setSelectedFilter(null);
                                          handleClear(); // Call handleClear when unchecking
                                        } else {
                                          // If a new filter is selected without unchecking the previous one
                                          if (selectedFilter) {
                                            // Call handleClear for the previous filter before applying the new one
                                            handleClear();
                                          }
                                          // Then select the clicked filter
                                          setSelectedFilter(saveFilter);
                                        }
                                      }}
                                    />
                                  }
                                  label={
                                    <Typography
                                      variant="subtitle2"
                                      color={
                                        selectedFilter?.id === saveFilter.id
                                          ? 'primary'
                                          : 'text.primary'
                                      }
                                    >
                                      {saveFilter.name}
                                    </Typography>
                                  }
                                  sx={{
                                    width: '100%',
                                    marginBottom: '0',
                                    fontSize: '14px',
                                  }}
                                />

                                {selectedFilter?.id === saveFilter.id && (
                                  <CustomMenuButton
                                    buttonIcon={faEllipsisH}
                                    isIconButton={true}
                                    iconButtonColor="text.secondary"
                                    menuIconColor="inherit"
                                    menuIconSizeLG={16}
                                    menuIconSizeXS={16}
                                    buttonIconSizeLG={18}
                                    menuItems={[
                                      {
                                        title: 'View',
                                        onClick: () => {
                                          handleViewClicked();
                                        },
                                      },
                                      {
                                        title: 'Edit',
                                        onClick: () => {
                                          handleEditClicked();
                                        },
                                      },
                                      {
                                        title: 'Clone',
                                        onClick: () => {
                                          handleCloneFilter(saveFilter);
                                          showSnackbar('info', 'Filter successfully cloned!');
                                        },
                                      },
                                      {
                                        title: 'Delete',
                                        onClick: () => {
                                          handleDeleteFilter(saveFilter.id);
                                          showSnackbar(
                                            'error',
                                            'Selected saved filter has been deleted!'
                                          );
                                        },
                                      },
                                    ]}
                                  />
                                )}
                              </Stack>
                            ))}
                          </Scrollbar>
                          {filteredSavedFilters.length > 0 && (
                            <CardActions sx={{ width: '100%' }}>
                              <Stack
                                flexDirection="row"
                                justifyContent="flex-end"
                                gap={2}
                                pt={1}
                                sx={{
                                  borderTop: 1,
                                  borderColor: 'divider',
                                  width: '100%',
                                }}
                              >
                                <Button
                                  size="small"
                                  variant="text"
                                  color="inherit"
                                  onClick={handleClear}
                                >
                                  Clear
                                </Button>
                                <Button
                                  size="small"
                                  variant="contained"
                                  color="primary"
                                  onClick={handleApplySavedFilter}
                                >
                                  Apply
                                </Button>
                              </Stack>
                            </CardActions>
                          )}
                        </>
                      )}
                    </Stack>
                  </FiltersTabPanel>
                </CardContent>
              </Card>
            </Stack>
          </>
        ) : (
          <>
            <Backdrop
              className="lighter"
              sx={{ color: '#fff', zIndex: (theme) => theme.zIndex.drawer + 1 }}
              open={open}
              onClick={onClose}
            >
              <Stack
                onClick={(e) => e.stopPropagation()}
                sx={{
                  width: '350px',
                  // height: 'calc(100vh - 127px)',
                  height: 'calc(100vh - 33px)',
                  position: 'absolute',
                  right: '16px',
                  bottom: '16px',
                }}
              >
                <Slide
                  direction="left"
                  in={open}
                >
                  <Card sx={{ height: '100%' }}>
                    <CardContent sx={{ p: 2, '&:last-child': { py: '8px !important' } }}>
                      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                        <Stack
                          direction="row"
                          sx={{ width: '100%' }}
                          justifyContent="space-between"
                          alignItems="center"
                        >
                          <Tabs
                            value={initialFilterTabvalue}
                            onChange={handleFilterTabsChange}
                            sx={{
                              '&.MuiTabs-root': {
                                minHeight: '42px',
                                '& .MuiTab-root': {
                                  minHeight: '42px',
                                },
                              },
                            }}
                          >
                            <Tab
                              label="Filters"
                              {...filterTabsIndex(0)}
                            />
                            <Tab
                              label="Saved"
                              {...filterTabsIndex(1)}
                            />
                          </Tabs>
                          <CustomMenuButton
                            buttonIcon={faEllipsisStrokeVertical}
                            isIconButton={true}
                            iconButtonColor="text.secondary"
                            menuIconColor="inherit"
                            menuIconSizeLG={16}
                            menuIconSizeXS={16}
                            buttonIconSizeLG={20}
                            customMenuOpen={customMenuOpen} // Add this prop
                            menuItems={[
                              {
                                title: 'Dock to left',
                                icon: faThumbTack,
                                onClick: () => {
                                  onDockChange(true);
                                },
                              },
                              // Check if the initialFilterTabvalue is 0, only then show Expand/Collapse All
                              ...(initialFilterTabvalue === 0
                                ? [
                                    isExpanded
                                      ? {
                                          title: 'Collapse All',
                                          icon: faAnglesUp,
                                          onClick: () => {
                                            handleCollapseAll();
                                          },
                                        }
                                      : {
                                          title: 'Expand All',
                                          icon: faAnglesDown,
                                          onClick: () => {
                                            handleExpandAll();
                                          },
                                        },
                                  ]
                                : []), // If condition is not met, return an empty array (no items)
                              {
                                title: 'divider',
                                onClick: () => {
                                  console.log('Divider');
                                  //setMenuOpen(false); // Close the menu
                                },
                              },
                              // Conditional rendering of the custom menu item
                              ...(!isEdit && !isView && initialFilterTabvalue !== 1
                                ? [
                                    {
                                      title: 'custom',
                                      onClick: () => {
                                        console.log('Hello');
                                      },
                                      content: (
                                        <TextField
                                          size="small"
                                          label="Save Filter"
                                          placeholder="Filter Name"
                                          variant="outlined"
                                          value={isFilterMenuInputValue}
                                          onChange={handleInputChange}
                                          onKeyDown={(e) => {
                                            e.stopPropagation();  // Stop the event from propagating up to menu handlers
                                          }}
                                          sx={{
                                            mt: 1.5,
                                            mb: 1,
                                            mx: 1.5,
                                            '& .MuiOutlinedInput-root': {
                                              '& fieldset': {
                                                borderColor: 'transparent',
                                              },
                                              '&:hover fieldset': {
                                                borderColor: 'transparent',
                                              },
                                              '&.Mui-focused fieldset': {
                                                borderColor: 'transparent',
                                              },
                                            },
                                          }}
                                          InputProps={{
                                            endAdornment: (
                                              <InputAdornment position="end">
                                                <IconButton
                                                  onClick={() => {
                                                    handleIconClick();
                                                  }}
                                                >
                                                  <FontAwesomeIcon
                                                    style={{ fontSize: '18px' }}
                                                    icon={faArrowRight}
                                                  />
                                                </IconButton>
                                              </InputAdornment>
                                            ),
                                          }}
                                        />
                                      ),
                                    },
                                  ]
                                : []), // Return an empty array if condition fails
                            ]}
                          />
                        </Stack>
                      </Box>

                      <FiltersTabPanel
                        value={initialFilterTabvalue}
                        index={0}
                      >
                        {!isEdit && !isView && (
                          <Stack>
                            <OutlinedInput
                              sx={{
                                width: '100%',
                                maxWidth: '100%',
                                minWidth: '285px',
                              }}
                              fullWidth
                              inputProps={{
                                ref: queryRef,
                                sx: { py: 1.375, ml: '4px' },
                              }}
                              placeholder="Search in filters"
                              startAdornment={
                                <InputAdornment position="start">
                                  <FontAwesomeIcon
                                    icon={faMagnifyingGlass}
                                    color="palette.neutral[500]"
                                  />
                                </InputAdornment>
                              }
                              endAdornment={
                                <InputAdornment position="end">
                                  {searchTerm && (
                                    <FontAwesomeIcon
                                      icon={faXmark}
                                      style={{ cursor: 'pointer' }}
                                      onClick={clearSearch}
                                    />
                                  )}
                                </InputAdornment>
                              }
                              value={searchTerm}
                              onChange={handleSearchChange}
                            />

                            <Scrollbar
                              sx={{
                                height: 'calc(100vh - 216px)',
                                paddingRight: '10px',
                              }}
                            >
                              <Stack
                                pt={2}
                                spacing={2}
                              >
                                {/* Quick Filter Accordion */}
                                {showQuickFilterAccordion && (
                                  <Accordion
                                    expanded={isQuickFilterExpanded} // Controls expansion based on state
                                    onChange={() =>
                                      setIsQuickFilterExpanded(!isQuickFilterExpanded)
                                    }
                                    className="FilterAccordian"
                                  >
                                    <AccordionSummary
                                      sx={{ px: '8px !important' }}
                                      expandIcon={
                                        <IconButton>
                                          <SvgIcon
                                            sx={{
                                              cursor: 'pointer',
                                              fontSize: '16px',
                                              fontStyle: 'normal',
                                              fontWeight: '400',
                                            }}
                                          >
                                            <FontAwesomeIcon icon={faAngleDown} />
                                          </SvgIcon>
                                        </IconButton>
                                      }
                                    >
                                      <Typography
                                        color="primary"
                                        variant="button"
                                      >
                                        Quick Filters
                                      </Typography>
                                    </AccordionSummary>
                                    <AccordionDetails sx={{ px: '0px !important' }}>
                                      <RadioGroup
                                        value={selectedQuickFilter}
                                        onChange={handleQuickFilterChange}
                                      >
                                        {(searchTerm
                                          ? filteredQuickFilterLabels
                                          : quickFilterLabels ?? []
                                        ).map(({ value, label }) => (
                                          <FormControlLabel
                                            key={value}
                                            value={value}
                                            control={<Radio />}
                                            label={
                                              <Typography
                                                variant="subtitle2"
                                                color={
                                                  selectedQuickFilter === value
                                                    ? 'primary'
                                                    : 'text.primary'
                                                }
                                              >
                                                {label}
                                              </Typography>
                                            }
                                            sx={{
                                              backgroundColor:
                                                selectedQuickFilter === value
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                              borderRadius: '4px',
                                              height: '32px',
                                              pl: 1,
                                              pr: 1,
                                              mr: 0,
                                            }}
                                          />
                                        ))}
                                      </RadioGroup>
                                    </AccordionDetails>
                                  </Accordion>
                                )}
                                {/* Category Accordion */}
                                {(searchTerm ? filteredCategoryData : filterCategories)
                                  .filter(
                                    (category) =>
                                      // Exclude date-based fields from being shown in the accordion
                                      category.fieldType !== 'date' &&
                                      category.fieldType !== 'dateRange' &&
                                      category.fieldType !== 'dateTime' &&
                                      category.fieldType !== 'dropdown'
                                  )
                                  .map(
                                    (category, index) =>
                                      (category?.matchCategoryName ||
                                        (category?.items ?? []).length > 0) && ( // Fallback for category.items
                                        <Accordion
                                          key={index}
                                          expanded={category?.isExpanded} // Control expansion using the isExpanded property
                                          onChange={() => handleCategoryToggle(category?.name)} // Toggle accordion expansion
                                          sx={{
                                            '&.MuiAccordion-root': {
                                              border: 'none',
                                              boxShadow: 'none',
                                              marginBottom: '0px',
                                            },
                                            '&.MuiAccordion-root:before': {
                                              display: 'none',
                                            }, // Hide the default border line before the category
                                          }}
                                        >
                                          <AccordionSummary
                                            sx={{
                                              px: '8px !important',
                                              height: '30px',
                                              '&.MuiAccordionSummary-root.Mui-expanded': {
                                                minHeight: '48px',
                                              },
                                            }}
                                            expandIcon={
                                              <IconButton>
                                                <SvgIcon
                                                  sx={{
                                                    cursor: 'pointer',
                                                    fontSize: '16px',
                                                    fontStyle: 'normal',
                                                    fontWeight: '400',
                                                  }}
                                                >
                                                  <FontAwesomeIcon icon={faAngleDown} />
                                                </SvgIcon>
                                              </IconButton>
                                            }
                                          >
                                            <FormControlLabel
                                              control={
                                                <Checkbox
                                                  checked={
                                                    (category?.items?.length ?? 0) > 0 &&
                                                    (category?.items?.every(
                                                      (item) => item.checked
                                                    ) ??
                                                      false)
                                                  } // Ensure category.items exists and is not empty before checking
                                                  indeterminate={
                                                    (category?.items?.length ?? 0) > 0 &&
                                                    category?.items?.some((item) => item.checked) &&
                                                    !category?.items?.every((item) => item.checked)
                                                  } // Ensure indeterminate logic only runs when category.items exists
                                                  onChange={handleMasterCheckboxChange(category)}
                                                />
                                              }
                                              label={
                                                <Typography
                                                  color={
                                                    category?.items?.some((item) => item.checked)
                                                      ? 'primary.main'
                                                      : 'text.primary'
                                                  }
                                                  variant="button"
                                                >
                                                  {category.name}
                                                </Typography>
                                              }
                                            />
                                          </AccordionSummary>
                                          <AccordionDetails
                                            sx={{
                                              px: '0px !important',
                                              '&.MuiAccordionDetails-root': {
                                                borderTop: 'none',
                                                padding: '0px 16px',
                                              },
                                            }}
                                          >
                                            <Stack gap={1}>
                                              <Stack
                                                gap={0.5}
                                                sx={{
                                                  overflow: 'hidden',
                                                  maxHeight: '228px',
                                                }}
                                                pl={1}
                                              >
                                                {(category?.items ?? [])
                                                  .slice(
                                                    0,
                                                    isShowMore[index] ? category?.items?.length : 5
                                                  ) // Fallback for category.items
                                                  .map((item) => (
                                                    <Stack
                                                      key={item.id}
                                                      sx={{
                                                        position: 'relative',
                                                        width: '100%',
                                                      }}
                                                    >
                                                      <FormControlLabel
                                                        control={
                                                          <Checkbox
                                                            checked={item.checked}
                                                            onChange={handleCategoryItemChange(
                                                              category
                                                            )(item.id)}
                                                          />
                                                        }
                                                        label={
                                                          <Typography
                                                            variant="subtitle2"
                                                            sx={{
                                                              color: item.checked
                                                                ? 'primary.main'
                                                                : 'text.primary',
                                                            }}
                                                          >
                                                            {item.label}
                                                          </Typography>
                                                        }
                                                        sx={{
                                                          backgroundColor: item.checked
                                                            ? 'primary.lightest'
                                                            : 'transparent',
                                                          marginRight: 0,
                                                          paddingRight: item.count != null ? '58px' : '8px',
                                                          borderRadius: '4px',
                                                          height: '32px',
                                                        }}
                                                      />
                                                      {item.count != null && (
                                                      <Stack
                                                        sx={{
                                                          position: 'absolute',
                                                          right: '8px',
                                                          top: '5px',
                                                        }}
                                                      >
                                                        <Chip
                                                          label={
                                                            <Typography
                                                              variant="caption"
                                                              sx={{
                                                                color: 'primary.main',
                                                                fontSize: '12px',
                                                              }}
                                                            >
                                                              {formatNumber(item.count ?? 0)}
                                                            </Typography>
                                                          }
                                                          variant="outlined"
                                                          sx={{
                                                            backgroundColor: 'common.white',
                                                            height: '24px',
                                                            width: '42px',
                                                            borderColor: 'primary.main',
                                                            color: 'primary.main',
                                                          }}
                                                        />
                                                      </Stack>
                                                      )}
                                                    </Stack>
                                                  ))}
                                              </Stack>
                                              {!searchTerm &&
                                                Array.isArray(category?.items) &&
                                                category.items.length > 5 && (
                                                  <Link
                                                    sx={{
                                                      cursor: 'pointer',
                                                      px: 1,
                                                    }}
                                                    onClick={handleSeeMoreClick(index)}
                                                  >
                                                    <Typography
                                                      variant="body2"
                                                      color="text.secondary"
                                                    >
                                                      {isShowMore[index]
                                                        ? 'Show less'
                                                        : 'Show more'}
                                                    </Typography>
                                                  </Link>
                                                )}
                                            </Stack>
                                          </AccordionDetails>
                                        </Accordion>
                                      )
                                  )}

                                {(searchTerm ? filteredCategoryData : filterCategories).map(
                                  (category, index) => {
                                    const categoryMatchesSearch =
                                      !searchTerm ||
                                      category.name
                                        .toLowerCase()
                                        .includes(searchTerm.toLowerCase());
                                    if (
                                      category.fieldType === 'dateRange' &&
                                      categoryMatchesSearch
                                    ) {
                                      // Use DateRangePicker if the value is a tuple (Date range)
                                      if (Array.isArray(category.value)) {
                                        return (
                                          <LocalizationProvider
                                            key={index}
                                            dateAdapter={AdapterDayjs}
                                          >
                                            <DateRangePicker
                                              slots={{
                                                field: SingleInputDateRangeField,
                                              }}
                                              value={
                                                Array.isArray(category.value)
                                                  ? category.value // If it's already a tuple, use it
                                                  : [category.value || null, null] // Otherwise, create a tuple
                                              }
                                              onChange={handleDateFieldChange(category)}
                                              slotProps={{
                                                textField: {
                                                  label: category.name, // Use dynamic category name
                                                  variant: 'outlined',
                                                  InputProps: {
                                                    endAdornment: (
                                                      <InputAdornment position="end">
                                                        <Calendar />
                                                      </InputAdornment>
                                                    ),
                                                  },
                                                },
                                              }}
                                            />
                                          </LocalizationProvider>
                                        );
                                      }
                                    }
                                    // Use DatePicker if the value is a single Date
                                    else if (
                                      category.fieldType === 'date' &&
                                      categoryMatchesSearch
                                    ) {
                                      return (
                                        <LocalizationProvider
                                          key={index}
                                          dateAdapter={AdapterDayjs}
                                        >
                                          <DatePicker
                                            className="no-label-date-field"
                                            sx={{ width: '100%' }}
                                            value={Array.isArray(category?.value) ? null : category?.value}
                                            onChange={handleDateFieldChange(category)}
                                            slotProps={{
                                              textField: {
                                                label: category.name, // Use dynamic category name
                                                placeholder: category.name,
                                                variant: 'outlined',
                                              },
                                            }}
                                          />
                                        </LocalizationProvider>
                                      );
                                    } else if (
                                      category.fieldType === 'dateTime' &&
                                      categoryMatchesSearch
                                    ) {
                                      return (
                                        <LocalizationProvider
                                          key={index}
                                          dateAdapter={AdapterDayjs}
                                        >
                                          <DateTimePicker
                                            value={Array.isArray(category?.value) ? null : category?.value}
                                            onChange={handleDateFieldChange(category)} // Handle DateTime change with your dynamic method
                                            slotProps={{
                                              textField: {
                                                label: category.name, // Use dynamic category name
                                                placeholder: category.name,
                                                variant: 'outlined',
                                              },
                                            }}
                                          />
                                        </LocalizationProvider>
                                      );
                                    } else if (
                                      category.fieldType === 'dropdown' &&
                                      categoryMatchesSearch
                                    ) {
                                      return (
                                        <Autocomplete
                                          multiple
                                          key={category.name}
                                          options={
                                            category?.items?.filter((item) => !item.checked) ?? []
                                          } // Exclude already selected items
                                          getOptionLabel={(option: filterHeaderType) => option.label}
                                          // value={selectedValue}
                                          value={category?.selectedDropdownValue}
                                          onChange={handleDropdownItemChange(category)}
                                          filterSelectedOptions
                                          renderTags={(value, getTagProps) =>
                                            value.map((option, index) => (
                                              <Chip
                                                key={option.id ?? index}
                                                label={option.label}
                                                onDelete={() => {
                                                  // Handle deletion by updating the selected value without the deleted item
                                                  // const updatedValue = selectedValue.filter(
                                                  //   (val) => val.label !== option.label
                                                  // );
                                                  const updatedValue =
                                                    category?.selectedDropdownValue?.filter(
                                                      (val) => val.label !== option.label
                                                    );
                                                  handleDropdownItemChange(category)(
                                                    null as any,
                                                    updatedValue || []
                                                  );
                                                  // handleDropdownItemChange(category)(
                                                  //   null as any,
                                                  //   updatedValue
                                                  // );
                                                }}
                                                sx={{
                                                  backgroundColor: 'primary.light', // Light blue background for selected tags
                                                  color: 'primary.main', // Primary color for the tag text
                                                  borderRadius: '12px', // Rounded corners for the tag
                                                  '& .MuiChip-deleteIcon': {
                                                    color: 'primary.main', // Make the delete icon the same color as the text
                                                    fontSize: '20px', // Set the font size for the delete icon
                                                  },
                                                  height: '25px', // height of the chip
                                                }}
                                              />
                                            ))
                                          }
                                          filterOptions={(options, { inputValue }) => {
                                            // Filter options based on the input and exclude selected values
                                            return options.filter((option) => {
                                              // return (
                                              //   option.label
                                              //     .toLowerCase()
                                              //     .includes(inputValue.toLowerCase()) &&
                                              //   !selectedValue.some(
                                              //     (selected) => selected.label === option.label
                                              //   )
                                              // );
                                              return (
                                                option.label
                                                  .toLowerCase()
                                                  .includes(inputValue.toLowerCase()) &&
                                                !category?.selectedDropdownValue?.some(
                                                  (selected) => selected.label === option.label
                                                )
                                              );
                                            });
                                          }}
                                          renderInput={(params) => (
                                            <TextField
                                              {...params}
                                              fullWidth
                                              label={category.name}
                                              variant="outlined"
                                            />
                                          )}
                                        />
                                      );
                                    }

                                    return null; // Skip rendering if it doesn't match
                                  }
                                )}
                              </Stack>
                            </Scrollbar>
                          </Stack>
                        )}
                        {isEdit && !isView && (
                          <Stack>
                            <OutlinedInput
                              sx={{
                                width: '100%',
                                maxWidth: '100%',
                                minWidth: '285px',
                              }}
                              defaultValue=""
                              fullWidth
                              inputProps={{
                                ref: queryRef,
                                sx: { py: 1.375, ml: '4px' },
                              }}
                              onChange={handleSearchChange}
                              placeholder="Search in filters"
                              startAdornment={
                                <InputAdornment position="start">
                                  <FontAwesomeIcon
                                    icon={faMagnifyingGlass}
                                    color="palette.neutral[500]"
                                  />
                                </InputAdornment>
                              }
                              endAdornment={
                                <InputAdornment position="end">
                                  {searchTerm && (
                                    <FontAwesomeIcon
                                      icon={faXmark}
                                      style={{ cursor: 'pointer' }}
                                      onClick={clearSearch}
                                    />
                                  )}
                                </InputAdornment>
                              }
                              value={searchTerm}
                            />
                            <FormControl
                              sx={{
                                width: '100%',
                                maxWidth: '100%',
                                minWidth: '285px',
                                mt: 2, // Add margin between filters and input
                              }}
                            >
                              <InputLabel htmlFor="filter-name-input">Filter Name</InputLabel>{' '}
                              {/* Add a label */}
                              <OutlinedInput
                                id="filter-name-input" // Connects the label to this input
                                label="Filter Name" // Needed for the label to work properly
                                value={selectedFilter?.name || ''} // Bind to selected filter's name (allow empty string when cleared)
                                onChange={(e) =>
                                  setSelectedFilter((prev) =>
                                    prev ? { ...prev, name: e.target.value } : null
                                  )
                                } // Update the name in selected filter
                                placeholder="Edit filter name"
                                inputProps={{
                                  ref: queryRef,
                                  sx: {
                                    py: 1.375,
                                    ml: '4px',
                                    fontSize: '14px',
                                    fontStyle: 'normal',
                                    fontFamily: 'Inter',
                                    fontWeight: '600',
                                  },
                                }}
                              />
                            </FormControl>

                            <Scrollbar
                              sx={{
                                height: 'calc(100vh - 268px)',
                                paddingRight: '10px',
                              }}
                            >
                              <Stack
                                pt={2}
                                spacing={2}
                              >
                                {/* Quick Filter Accordion */}
                                {showQuickFilterAccordion && (
                                  <Accordion
                                    expanded={isQuickFilterExpanded} // Controls expansion based on state
                                    onChange={() =>
                                      setIsQuickFilterExpanded(!isQuickFilterExpanded)
                                    }
                                    className="FilterAccordian"
                                  >
                                    <AccordionSummary
                                      sx={{ px: '8px !important' }}
                                      expandIcon={
                                        <IconButton>
                                          <SvgIcon
                                            sx={{
                                              cursor: 'pointer',
                                              fontSize: '16px',
                                              fontStyle: 'normal',
                                              fontWeight: '400',
                                            }}
                                          >
                                            <FontAwesomeIcon icon={faAngleDown} />
                                          </SvgIcon>
                                        </IconButton>
                                      }
                                    >
                                      <Typography
                                        color="primary"
                                        variant="button"
                                      >
                                        Quick Filters
                                      </Typography>
                                    </AccordionSummary>
                                    <AccordionDetails sx={{ px: '0px !important' }}>
                                      <RadioGroup
                                        value={selectedQuickFilter}
                                        onChange={handleQuickFilterChange}
                                      >
                                        {(searchTerm
                                          ? filteredQuickFilterLabels
                                          : quickFilterLabels ?? []
                                        ).map(({ value, label }) => (
                                          <FormControlLabel
                                            key={value}
                                            value={value}
                                            control={<Radio />}
                                            label={
                                              <Typography
                                                variant="subtitle2"
                                                color={
                                                  selectedQuickFilter === value
                                                    ? 'primary'
                                                    : 'text.primary'
                                                }
                                              >
                                                {label}
                                              </Typography>
                                            }
                                            sx={{
                                              backgroundColor:
                                                selectedQuickFilter === value
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                              borderRadius: '4px',
                                              height: '32px',
                                              pl: 1,
                                              pr: 1,
                                              mr: 0,
                                            }}
                                          />
                                        ))}
                                      </RadioGroup>
                                    </AccordionDetails>
                                  </Accordion>
                                )}
                                {/* Category Accordion */}
                                {(searchTerm ? filteredCategoryData : filterCategories)
                                  .filter(
                                    (category) =>
                                      // Exclude date-based fields from being shown in the accordion
                                      category.fieldType !== 'date' &&
                                      category.fieldType !== 'dateRange' &&
                                      category.fieldType !== 'dateTime' &&
                                      category.fieldType !== 'dropdown'
                                  ) // Exclude the specific categories from showing as accordions
                                  .map(
                                    (category, index) =>
                                      (category?.matchCategoryName ||
                                        (category?.items ?? []).length > 0) && ( // Fallback for category.items
                                        <Accordion
                                          key={index}
                                          expanded={category?.isExpanded} // Control expansion using the isExpanded property
                                          onChange={() => handleCategoryToggle(category?.name)} // Toggle accordion expansion
                                          sx={{
                                            '&.MuiAccordion-root': {
                                              border: 'none',
                                              boxShadow: 'none',
                                              marginBottom: '0px',
                                            },
                                            '&.MuiAccordion-root:before': {
                                              display: 'none',
                                            }, // Hide the default border line before the category
                                          }}
                                        >
                                          <AccordionSummary
                                            sx={{
                                              px: '8px !important',
                                              height: '30px',
                                              '&.MuiAccordionSummary-root.Mui-expanded': {
                                                minHeight: '48px',
                                              },
                                            }}
                                            expandIcon={
                                              <IconButton>
                                                <SvgIcon
                                                  sx={{
                                                    cursor: 'pointer',
                                                    fontSize: '16px',
                                                    fontStyle: 'normal',
                                                    fontWeight: '400',
                                                  }}
                                                >
                                                  <FontAwesomeIcon icon={faAngleDown} />
                                                </SvgIcon>
                                              </IconButton>
                                            }
                                          >
                                            <FormControlLabel
                                              control={
                                                <Checkbox
                                                  checked={
                                                    (category?.items?.length ?? 0) > 0 &&
                                                    (category?.items?.every(
                                                      (item) => item.checked
                                                    ) ??
                                                      false)
                                                  } // Ensure category.items exists and is not empty before checking
                                                  indeterminate={
                                                    (category?.items?.length ?? 0) > 0 &&
                                                    category?.items?.some((item) => item.checked) &&
                                                    !category?.items?.every((item) => item.checked)
                                                  } // Ensure indeterminate logic only runs when category.items exists
                                                  onChange={handleMasterCheckboxChange(category)}
                                                />
                                              }
                                              label={
                                                <Typography
                                                  color={
                                                    category?.items?.some((item) => item.checked)
                                                      ? 'primary.main'
                                                      : 'text.primary'
                                                  }
                                                  variant="button"
                                                >
                                                  {category.name}
                                                </Typography>
                                              }
                                            />
                                          </AccordionSummary>
                                          <AccordionDetails
                                            sx={{
                                              px: '0px !important',
                                              '&.MuiAccordionDetails-root': {
                                                borderTop: 'none',
                                                padding: '0px 16px',
                                              },
                                            }}
                                          >
                                            <Stack gap={1}>
                                              <Stack
                                                gap={0.5}
                                                sx={{
                                                  overflow: 'hidden',
                                                  maxHeight: '228px',
                                                }}
                                                pl={1}
                                              >
                                                {(category?.items ?? [])
                                                  .slice(
                                                    0,
                                                    isShowMore[index] ? category?.items?.length : 5
                                                  ) // Fallback for category.items
                                                  .map((item) => (
                                                    <Stack
                                                      key={item.id}
                                                      sx={{
                                                        position: 'relative',
                                                        width: '100%',
                                                      }}
                                                    >
                                                      <FormControlLabel
                                                        control={
                                                          <Checkbox
                                                            checked={item.checked}
                                                            onChange={handleCategoryItemChange(
                                                              category
                                                            )(item.id)}
                                                          />
                                                        }
                                                        label={
                                                          <Typography
                                                            variant="subtitle2"
                                                            sx={{
                                                              color: item.checked
                                                                ? 'primary.main'
                                                                : 'text.primary',
                                                            }}
                                                          >
                                                            {item.label}
                                                          </Typography>
                                                        }
                                                        sx={{
                                                          backgroundColor: item.checked
                                                            ? 'primary.lightest'
                                                            : 'transparent',
                                                          marginRight: 0,
                                                          paddingRight: item.count != null ? '58px' : '8px',
                                                          borderRadius: '4px',
                                                          height: '32px',
                                                        }}
                                                      />
                                                      {item.count != null && (
                                                      <Stack
                                                        sx={{
                                                          position: 'absolute',
                                                          right: '8px',
                                                          top: '5px',
                                                        }}
                                                      >
                                                        <Chip
                                                          label={
                                                            <Typography
                                                              variant="caption"
                                                              sx={{
                                                                color: 'primary.main',
                                                                fontSize: '12px',
                                                              }}
                                                            >
                                                              {formatNumber(item.count ?? 0)}
                                                            </Typography>
                                                          }
                                                          variant="outlined"
                                                          sx={{
                                                            backgroundColor: 'common.white',
                                                            height: '24px',
                                                            width: '42px',
                                                            borderColor: 'primary.main',
                                                            color: 'primary.main',
                                                          }}
                                                        />
                                                      </Stack>
                                                      )}
                                                    </Stack>
                                                  ))}
                                              </Stack>
                                              {!searchTerm &&
                                                Array.isArray(category?.items) &&
                                                category.items.length > 5 && (
                                                  <Link
                                                    sx={{
                                                      cursor: 'pointer',
                                                      px: 1,
                                                    }}
                                                    onClick={handleSeeMoreClick(index)}
                                                  >
                                                    <Typography
                                                      variant="body2"
                                                      color="text.secondary"
                                                    >
                                                      {isShowMore[index]
                                                        ? 'Show less'
                                                        : 'Show more'}
                                                    </Typography>
                                                  </Link>
                                                )}
                                            </Stack>
                                          </AccordionDetails>
                                        </Accordion>
                                      )
                                  )}

                                {(searchTerm ? filteredCategoryData : filterCategories).map(
                                  (category, index) => {
                                    const categoryMatchesSearch =
                                      !searchTerm ||
                                      category.name
                                        .toLowerCase()
                                        .includes(searchTerm.toLowerCase());
                                    // Check if the category is date range and matches the search term
                                    if (
                                      category.fieldType === 'dateRange' &&
                                      categoryMatchesSearch
                                    ) {
                                      // Use DateRangePicker if the value is a tuple (Date range)
                                      if (Array.isArray(category.value)) {
                                        return (
                                          <LocalizationProvider
                                            key={index}
                                            dateAdapter={AdapterDayjs}
                                          >
                                            <DateRangePicker
                                              slots={{
                                                field: SingleInputDateRangeField,
                                              }}
                                              value={
                                                Array.isArray(category.value)
                                                  ? category.value // If it's already a tuple, use it
                                                  : [category.value || null, null] // Otherwise, create a tuple
                                              }
                                              onChange={handleDateFieldChange(category)}
                                              slotProps={{
                                                textField: {
                                                  label: category.name, // Use dynamic category name
                                                  variant: 'outlined',
                                                  InputProps: {
                                                    endAdornment: (
                                                      <InputAdornment position="end">
                                                        <Calendar />
                                                      </InputAdornment>
                                                    ),
                                                  },
                                                },
                                              }}
                                            />
                                          </LocalizationProvider>
                                        );
                                      }
                                    }

                                    // Check if the category is simple date and matches the search term
                                    else if (
                                      category.fieldType === 'date' &&
                                      categoryMatchesSearch
                                    ) {
                                      return (
                                        <LocalizationProvider
                                          key={index}
                                          dateAdapter={AdapterDayjs}
                                        >
                                          <DatePicker
                                            className="no-label-date-field"
                                            sx={{ width: '100%' }}
                                            value={Array.isArray(category?.value) ? null : category?.value}
                                            // value={category.value || null}
                                            onChange={handleDateFieldChange(category)}
                                            slotProps={{
                                              textField: {
                                                label: category.name, // Use dynamic category name
                                                placeholder: category.name,
                                                variant: 'outlined',
                                              },
                                            }}
                                          />
                                        </LocalizationProvider>
                                      );
                                    } else if (
                                      category.fieldType === 'dateTime' &&
                                      categoryMatchesSearch
                                    ) {
                                      return (
                                        <LocalizationProvider
                                          key={index}
                                          dateAdapter={AdapterDayjs}
                                        >
                                          <DateTimePicker
                                            value={Array.isArray(category?.value) ? null : category?.value}
                                            onChange={handleDateFieldChange(category)} // Handle DateTime change with your dynamic method
                                            slotProps={{
                                              textField: {
                                                label: category.name, // Use dynamic category name
                                                placeholder: category.name,
                                                variant: 'outlined',
                                              },
                                            }}
                                          />
                                        </LocalizationProvider>
                                      );
                                    } else if (
                                      category.fieldType === 'dropdown' &&
                                      categoryMatchesSearch
                                    ) {
                                      return (
                                        <Autocomplete
                                          multiple
                                          key={category.name}
                                          options={
                                            category?.items?.filter((item) => !item.checked) ?? []
                                          } // Exclude already selected items
                                          getOptionLabel={(option: filterHeaderType) => option.label}
                                          // value={selectedValue}
                                          value={category?.selectedDropdownValue}
                                          onChange={handleDropdownItemChange(category)}
                                          filterSelectedOptions
                                          renderTags={(value, getTagProps) =>
                                            value.map((option, index) => (
                                              <Chip
                                                key={option.id ?? index}
                                                label={option.label}
                                                onDelete={() => {
                                                  // Handle deletion by updating the selected value without the deleted item
                                                  // const updatedValue = selectedValue.filter(
                                                  //   (val) => val.label !== option.label
                                                  // );
                                                  const updatedValue =
                                                    category?.selectedDropdownValue?.filter(
                                                      (val) => val.label !== option.label
                                                    );
                                                  handleDropdownItemChange(category)(
                                                    null as any,
                                                    updatedValue || []
                                                  );
                                                  // handleDropdownItemChange(category)(
                                                  //   null as any,
                                                  //   updatedValue
                                                  // );
                                                }}
                                                sx={{
                                                  backgroundColor: 'primary.light', // Light blue background for selected tags
                                                  color: 'primary.main', // Primary color for the tag text
                                                  borderRadius: '12px', // Rounded corners for the tag
                                                  '& .MuiChip-deleteIcon': {
                                                    color: 'primary.main', // Make the delete icon the same color as the text
                                                    fontSize: '20px', // Set the font size for the delete icon
                                                  },
                                                  height: '25px', // height of the chip
                                                }}
                                              />
                                            ))
                                          }
                                          filterOptions={(options, { inputValue }) => {
                                            // Filter options based on the input and exclude selected values
                                            return options.filter((option) => {
                                              // return (
                                              //   option.label
                                              //     .toLowerCase()
                                              //     .includes(inputValue.toLowerCase()) &&
                                              //   !selectedValue.some(
                                              //     (selected) => selected.label === option.label
                                              //   )
                                              // );
                                              return (
                                                option.label
                                                  .toLowerCase()
                                                  .includes(inputValue.toLowerCase()) &&
                                                !category?.selectedDropdownValue?.some(
                                                  (selected) => selected.label === option.label
                                                )
                                              );
                                            });
                                          }}
                                          renderInput={(params) => (
                                            <TextField
                                              {...params}
                                              fullWidth
                                              label={category.name}
                                              variant="outlined"
                                            />
                                          )}
                                        />
                                      );
                                    }

                                    return null; // Skip rendering if it doesn't match
                                  }
                                )}
                              </Stack>
                            </Scrollbar>
                          </Stack>
                        )}
                        {isView && (
                          <Stack>
                            <OutlinedInput
                              sx={{
                                width: '100%',
                                maxWidth: '100%',
                                minWidth: '285px',
                              }}
                              defaultValue=""
                              fullWidth
                              inputProps={{
                                ref: queryRef,
                                sx: { py: 1.375, ml: '4px' },
                              }}
                              onChange={handleSearchChange}
                              placeholder="Search in filters"
                              startAdornment={
                                <InputAdornment position="start">
                                  <FontAwesomeIcon
                                    icon={faMagnifyingGlass}
                                    color="palette.neutral[500]"
                                  />
                                </InputAdornment>
                              }
                              endAdornment={
                                <InputAdornment position="end">
                                  {searchTerm && (
                                    <FontAwesomeIcon
                                      icon={faXmark}
                                      style={{ cursor: 'pointer' }}
                                      onClick={clearSearch}
                                    />
                                  )}
                                </InputAdornment>
                              }
                              value={searchTerm}
                            />
                            <Typography
                              sx={{
                                width: '100%',
                                maxWidth: '100%',
                                minWidth: '285px',
                                ml: '4px',
                                paddingTop: '16px',
                                backgroundColor: 'background.paper', // Optional: similar to the TextField background
                                paddingLeft: '8px', // Optional: padding inside the box
                                color: 'text.primary',
                                fontSize: '14px',
                                fontStyle: 'normal',
                                fontFamily: 'Inter',
                                fontWeight: '600',
                              }}
                            >
                              {selectedFilter?.name || 'Selected filter name'}
                            </Typography>

                            <Scrollbar
                              sx={{
                                height: 'calc(100vh - 247px)',
                                paddingRight: '10px',
                              }}
                            >
                              <Stack
                                pt={2}
                                spacing={2}
                              >
                                {/* Category Accordion */}
                                {savedFilter?.filters?.categories
                                  ?.filter((savedCategory: any) => {
                                    // Ensure savedCategory.items exists and is an array
                                    if (!Array.isArray(savedCategory.items)) {
                                      return false; // Skip if items don't exist or aren't an array
                                    }

                                    // Check if the category name or any of its items match the search term
                                    const matchesCategoryName =
                                      !searchTerm ||
                                      savedCategory.name
                                        .toLowerCase()
                                        .includes(searchTerm.toLowerCase());

                                    const matchesItemLabels = savedCategory.items.some(
                                      (item: any) =>
                                        item.toLowerCase().includes(searchTerm.toLowerCase())
                                    );

                                    // Ensure savedCategory.items has a length > 0
                                    const hasItems = savedCategory.items.length > 0;

                                    // Return the category only if it has matching search criteria and has items
                                    return (matchesCategoryName || matchesItemLabels) && hasItems;
                                  })
                                  ?.map((savedCategory: any, index: number) => {
                                    const category = filterCategories.find(
                                      (filterCategory: any) =>
                                        filterCategory.name === savedCategory.name
                                    );

                                    if (!category) return null;

                                    const allItemsChecked = savedCategory.items?.every(
                                      (label: string) =>
                                        category.items?.some(
                                          (item: any) => item.label === label && item.checked
                                        )
                                    );

                                    const someItemsChecked = savedCategory.items?.some(
                                      (label: string) =>
                                        category.items?.some(
                                          (item: any) => item.label === label && item.checked
                                        )
                                    );
                                    return (
                                      <Accordion
                                        key={index}
                                        expanded={category?.isExpanded || !!searchTerm} // Control expansion using the isExpanded property or when searching
                                        onChange={() => handleCategoryToggle(category?.name)} // Toggle accordion expansion
                                        sx={{
                                          '&.MuiAccordion-root': {
                                            border: 'none',
                                            boxShadow: 'none',
                                            marginBottom: '0px',
                                          },
                                          '&.MuiAccordion-root:before': {
                                            display: 'none',
                                          }, // Hide the default border line before the category
                                        }}
                                      >
                                        <AccordionSummary
                                          sx={{
                                            px: '8px !important',
                                            height: '30px',
                                            '&.MuiAccordionSummary-root.Mui-expanded': {
                                              minHeight: '48px',
                                            },
                                          }}
                                          expandIcon={
                                            <IconButton>
                                              <SvgIcon
                                                sx={{
                                                  cursor: 'pointer',
                                                  fontSize: '16px',
                                                  fontStyle: 'normal',
                                                  fontWeight: '400',
                                                }}
                                              >
                                                <FontAwesomeIcon icon={faAngleDown} />
                                              </SvgIcon>
                                            </IconButton>
                                          }
                                        >
                                          <FormControlLabel
                                            control={
                                              <Checkbox
                                                checked={allItemsChecked} // All items are checked
                                                indeterminate={someItemsChecked && !allItemsChecked} // Some items checked, but not all
                                                onChange={handleMasterCheckboxChangeForView(
                                                  category,
                                                  savedCategory.items
                                                )}
                                              />
                                            }
                                            label={
                                              <Typography
                                                color={
                                                  someItemsChecked ? 'primary.main' : 'text.primary'
                                                }
                                                variant="button"
                                              >
                                                {category.name}
                                              </Typography>
                                            }
                                          />
                                        </AccordionSummary>
                                        <AccordionDetails
                                          sx={{
                                            px: '0px !important',
                                            '&.MuiAccordionDetails-root': {
                                              borderTop: 'none',
                                              padding: '0px 16px',
                                            },
                                          }}
                                        >
                                          <Stack gap={1}>
                                            <Stack
                                              gap={0.5}
                                              sx={{
                                                overflow: 'hidden',
                                                maxHeight: '228px',
                                              }}
                                              pl={1}
                                            >
                                              {(category?.items ?? [])
                                                .filter((item: any) => {
                                                  // Filter items that are included in the savedCategory items and match the search term
                                                  const isIncludedInSavedCategory =
                                                    savedCategory?.items?.includes(item.label);
                                                  const matchesSearchTerm =
                                                    !searchTerm ||
                                                    item.label
                                                      .toLowerCase()
                                                      .includes(searchTerm.toLowerCase());

                                                  return (
                                                    isIncludedInSavedCategory && matchesSearchTerm
                                                  ); // Show only those matching both conditions
                                                })
                                                .slice(
                                                  0,
                                                  isShowMore[index] ? category?.items?.length : 5
                                                ) // Optionally show more items
                                                .map((item: any) => (
                                                  <Stack
                                                    key={item.id}
                                                    sx={{
                                                      position: 'relative',
                                                      width: '100%',
                                                    }}
                                                  >
                                                    <FormControlLabel
                                                      control={
                                                        <Checkbox
                                                          checked={item.checked}
                                                          onChange={handleCategoryItemChange(
                                                            category
                                                          )(item.id)}
                                                        />
                                                      }
                                                      label={
                                                        <Typography
                                                          variant="subtitle2"
                                                          sx={{
                                                            color: item.checked
                                                              ? 'primary.main'
                                                              : 'text.primary',
                                                          }}
                                                        >
                                                          {item.label}
                                                        </Typography>
                                                      }
                                                      sx={{
                                                        backgroundColor: item.checked
                                                          ? 'primary.lightest'
                                                          : 'transparent',
                                                        marginRight: 0,
                                                        paddingRight: item.count != null ? '58px' : '8px',
                                                        borderRadius: '4px',
                                                        height: '32px',
                                                      }}
                                                    />
                                                    {item.count != null && (
                                                    <Stack
                                                      sx={{
                                                        position: 'absolute',
                                                        right: '8px',
                                                        top: '5px',
                                                      }}
                                                    >
                                                      <Chip
                                                        label={
                                                          <Typography
                                                            variant="caption"
                                                            sx={{
                                                              color: 'primary.main',
                                                              fontSize: '12px',
                                                            }}
                                                          >
                                                            {formatNumber(item.count ?? 0)}
                                                          </Typography>
                                                        }
                                                        variant="outlined"
                                                        sx={{
                                                          backgroundColor: 'common.white',
                                                          height: '24px',
                                                          width: '42px',
                                                          borderColor: 'primary.main',
                                                          color: 'primary.main',
                                                        }}
                                                      />
                                                    </Stack>
                                                    )}
                                                  </Stack>
                                                ))}
                                            </Stack>
                                            {!searchTerm && savedCategory?.items?.length > 5 && (
                                              <Link
                                                sx={{
                                                  cursor: 'pointer',
                                                  px: 1,
                                                }}
                                                onClick={handleSeeMoreClick(index)}
                                              >
                                                <Typography
                                                  variant="body2"
                                                  color="text.secondary"
                                                >
                                                  {isShowMore[index] ? 'Show less' : 'Show more'}
                                                </Typography>
                                              </Link>
                                            )}
                                          </Stack>
                                        </AccordionDetails>
                                      </Accordion>
                                    );
                                  })}

                                {(searchTerm ? filteredCategoryData : filterCategories).map(
                                  (category, index) => {
                                    // Check if the savedFilter has data for the current category
                                    const normalizedKey = normalizeCategoryName(category.name);
                                    const savedFilterData = savedFilter?.filters?.[normalizedKey];
                                    console.log('savedFilterData', savedFilterData);
                                    const categoryMatchesSearch =
                                      !searchTerm ||
                                      category.name
                                        .toLowerCase()
                                        .includes(searchTerm.toLowerCase());
                                    // Show date range picker if it's in the savedFilter
                                    if (
                                      category.fieldType === 'dateRange' &&
                                      Array.isArray(category?.value) &&
                                      (category.value[0] !== null || category.value[1] !== null) &&
                                      categoryMatchesSearch
                                    ) {
                                      return (
                                        <LocalizationProvider
                                          key={index}
                                          dateAdapter={AdapterDayjs}
                                        >
                                          <DateRangePicker
                                            slots={{
                                              field: SingleInputDateRangeField,
                                            }}
                                            value={(() => {
                                              const raw = category.value ?? savedFilterData;
                                              return Array.isArray(raw) ? raw : undefined;
                                            })()} // Use saved filter value if available
                                            onChange={handleDateFieldChange(category)}
                                            slotProps={{
                                              textField: {
                                                label: category.name, // Dynamic category name
                                                variant: 'outlined',
                                                InputProps: {
                                                  endAdornment: (
                                                    <InputAdornment position="end">
                                                      <Calendar />
                                                    </InputAdornment>
                                                  ),
                                                },
                                              },
                                            }}
                                          />
                                        </LocalizationProvider>
                                      );
                                    }

                                    // Show simple date if it's in the savedFilter
                                    else if (
                                      category.fieldType === 'date' &&
                                      category?.value &&
                                      categoryMatchesSearch
                                    ) {
                                      return (
                                        <LocalizationProvider
                                          key={index}
                                          dateAdapter={AdapterDayjs}
                                        >
                                          <DatePicker
                                            className="no-label-date-field"
                                            sx={{ width: '100%' }}
                                            value={(() => {
                                              const raw = category.value ?? savedFilterData;
                                              return Array.isArray(raw) ? undefined : raw;
                                            })()} // Use saved filter value if available
                                            onChange={handleDateFieldChange(category)}
                                            slotProps={{
                                              textField: {
                                                label: category.name, // Dynamic category name
                                                placeholder: category.name,
                                                variant: 'outlined',
                                              },
                                            }}
                                          />
                                        </LocalizationProvider>
                                      );
                                    }
                                    // Show date time if it's in the savedFilter
                                    else if (
                                      category.fieldType === 'dateTime' &&
                                      category?.value &&
                                      categoryMatchesSearch
                                    ) {
                                      return (
                                        <LocalizationProvider
                                          key={index}
                                          dateAdapter={AdapterDayjs}
                                        >
                                          <DateTimePicker
                                            value={(() => {
                                              const raw = category?.value ?? savedFilterData;
                                              return Array.isArray(raw) ? undefined : raw;
                                            })()}
                                            onChange={handleDateFieldChange(category)} // Handle DateTime change with your dynamic method
                                            slotProps={{
                                              textField: {
                                                label: category.name, // Use dynamic category name
                                                placeholder: category.name,
                                                variant: 'outlined',
                                              },
                                            }}
                                          />
                                        </LocalizationProvider>
                                      );
                                    }

                                    return null; // Skip rendering if it doesn't match
                                  }
                                )}
                              </Stack>
                            </Scrollbar>
                          </Stack>
                        )}
                        <CardActions
                          sx={{
                            width: '100%',
                          }}
                        >
                          <Stack
                            flexDirection="row"
                            justifyContent="flex-end"
                            gap={2}
                            py={1}
                            sx={{
                              borderTop: 1,
                              borderColor: 'divider',
                              width: '100%',
                            }}
                          >
                            {!isEdit && !isView && (
                              <>
                                <Button
                                  size="small"
                                  variant="text"
                                  color="inherit"
                                  onClick={handleClearAll}
                                >
                                  Clear All
                                </Button>
                                <Button
                                  size="small"
                                  variant="contained"
                                  color="primary"
                                  onClick={handleApplyFilters}
                                >
                                  Apply
                                </Button>
                              </>
                            )}
                            {isEdit && !isView && (
                              <>
                                <Button
                                  size="small"
                                  variant="text"
                                  color="inherit"
                                  onClick={handleClearAll}
                                >
                                  Clear All
                                </Button>
                                <Button
                                  size="small"
                                  variant="contained"
                                  color="primary"
                                  onClick={handleSaveEditedFilters}
                                >
                                  Save
                                </Button>
                              </>
                            )}
                            {isView && (
                              <>
                                <Button
                                  size="small"
                                  variant="text"
                                  color="inherit"
                                  onClick={handleCloseView}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="small"
                                  variant="contained"
                                  color="primary"
                                  onClick={handleApplyViewedFilter}
                                >
                                  Apply
                                </Button>
                              </>
                            )}
                          </Stack>
                        </CardActions>
                      </FiltersTabPanel>

                      <FiltersTabPanel
                        value={initialFilterTabvalue}
                        index={1}
                      >
                        <Stack>
                          {savedFilters.length === 0 ? (
                            <Typography
                              variant="body2"
                              color="text.secondary"
                            >
                              No saved filters
                            </Typography>
                          ) : (
                            <>
                              <OutlinedInput
                                sx={{
                                  width: '100%',
                                  maxWidth: '100%',
                                  minWidth: '285px',
                                  marginBottom: '16px',
                                }}
                                fullWidth
                                inputProps={{
                                  ref: queryRef,
                                  sx: { py: 1.375, ml: '4px' },
                                }}
                                onChange={handleSavedSearchChange}
                                placeholder="Search"
                                startAdornment={
                                  <InputAdornment position="start">
                                    <FontAwesomeIcon
                                      icon={faMagnifyingGlass}
                                      color="palette.neutral[500]"
                                    />
                                  </InputAdornment>
                                }
                                endAdornment={
                                  <InputAdornment position="end">
                                    {savedSearchTerm && (
                                      <FontAwesomeIcon
                                        icon={faXmark}
                                        style={{ cursor: 'pointer' }}
                                        onClick={() => setSavedSearchTerm('')}
                                      />
                                    )}
                                  </InputAdornment>
                                }
                                value={savedSearchTerm}
                              />
                              <Scrollbar
                                sx={{
                                  height: 'calc(100vh - 226px)',
                                  paddingRight: '10px',
                                }}
                              >
                                {filteredSavedFilters.map((saveFilter, index) => (
                                  <Stack
                                    key={index}
                                    direction="row"
                                    alignItems="center"
                                    justifyContent="space-between"
                                    sx={{
                                      backgroundColor:
                                        selectedFilter?.id === saveFilter.id
                                          ? 'primary.lightest'
                                          : 'transparent',
                                      borderRadius: '4px',
                                      mr: 0,
                                      width: '100%',
                                      mb: 1, // Add margin between filters
                                      height: '32px',
                                      padding: '8px',
                                    }}
                                  >
                                    <FormControlLabel
                                      control={
                                        <Checkbox
                                          checked={selectedFilter?.id === saveFilter.id}
                                          onChange={() => {
                                            if (selectedFilter?.id === saveFilter.id) {
                                              // If the same filter is checked, uncheck it (deselect)
                                              setSelectedFilter(null);
                                              handleClear(); // Call handleClear when unchecking
                                            } else {
                                              // If a new filter is selected without unchecking the previous one
                                              if (selectedFilter) {
                                                // Call handleClear for the previous filter before applying the new one
                                                handleClear();
                                              }
                                              // Then select the clicked filter
                                              setSelectedFilter(saveFilter);
                                            }
                                          }}
                                        />
                                      }
                                      label={
                                        <Typography
                                          variant="subtitle2"
                                          color={
                                            selectedFilter?.id === saveFilter.id
                                              ? 'primary'
                                              : 'text.primary'
                                          }
                                        >
                                          {saveFilter.name}
                                        </Typography>
                                      }
                                      sx={{
                                        width: '100%',
                                        marginBottom: '0',
                                        fontSize: '14px',
                                      }}
                                    />

                                    {selectedFilter?.id === saveFilter.id && (
                                      <CustomMenuButton
                                        buttonIcon={faEllipsisH}
                                        isIconButton={true}
                                        iconButtonColor="text.secondary"
                                        menuIconColor="inherit"
                                        menuIconSizeLG={16}
                                        menuIconSizeXS={16}
                                        buttonIconSizeLG={18}
                                        menuItems={[
                                          {
                                            title: 'View',
                                            onClick: () => {
                                              handleViewClicked();
                                            },
                                          },
                                          {
                                            title: 'Edit',
                                            onClick: () => {
                                              handleEditClicked();
                                            },
                                          },
                                          {
                                            title: 'Clone',
                                            onClick: () => {
                                              handleCloneFilter(saveFilter);
                                              showSnackbar('info', 'Filter successfully cloned!');
                                            },
                                          },
                                          {
                                            title: 'Delete',
                                            onClick: () => {
                                              handleDeleteFilter(saveFilter.id);
                                              showSnackbar(
                                                'error',
                                                'Selected saved filter has been deleted!'
                                              );
                                            },
                                          },
                                        ]}
                                      />
                                    )}
                                  </Stack>
                                ))}
                              </Scrollbar>
                              {filteredSavedFilters.length > 0 && (
                                <CardActions sx={{ width: '100%' }}>
                                  <Stack
                                    flexDirection="row"
                                    justifyContent="flex-end"
                                    gap={2}
                                    pt={1}
                                    sx={{
                                      borderTop: 1,
                                      borderColor: 'divider',
                                      width: '100%',
                                    }}
                                  >
                                    <Button
                                      size="small"
                                      variant="text"
                                      color="inherit"
                                      onClick={handleClear}
                                    >
                                      Clear
                                    </Button>
                                    <Button
                                      size="small"
                                      variant="contained"
                                      color="primary"
                                      onClick={handleApplySavedFilter}
                                    >
                                      Apply
                                    </Button>
                                  </Stack>
                                </CardActions>
                              )}
                            </>
                          )}
                        </Stack>
                      </FiltersTabPanel>
                    </CardContent>
                  </Card>
                </Slide>
              </Stack>
            </Backdrop>
          </>
        )}
      </>
    );
  }
);
// Assign a display name
AdvancedFiltersPanel.displayName = 'AdvancedFiltersPanel';

export default AdvancedFiltersPanel;
