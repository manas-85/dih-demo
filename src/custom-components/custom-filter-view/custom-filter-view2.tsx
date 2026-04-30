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
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { Dayjs } from 'dayjs';
import { DateRangePicker } from '@mui/x-date-pickers-pro/DateRangePicker';
import { SingleInputDateRangeField } from '@mui/x-date-pickers-pro/SingleInputDateRangeField';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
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
// export interface FilterCategory {
//   name: string;
//   items?: filterHeaderType[]; // Optional for categories like 'Created On' or 'Last Activity Performed'
//   value?: Date | null; // For date categories like 'Created On' or 'Last Activity Performed'
//   onChange: (updatedItems: filterHeaderType[] | Date | null) => void; // Function for handling updates
// }
export interface FilterCategoryMapping {
  name: string;
  items?: filterHeaderType[];
  value?: Date | [Date | null, Date | null] | null;
  onChange: (updatedItems: any) => void;
  matchCategoryName?: boolean;
  isExpanded?: boolean;
}

export interface QuickFilterType {
  id: number;
  value: string;
  label: string;
}

const tagsList: filterHeaderType[] = [
  { id: 1, label: 'Filter Option 1' },
  { id: 2, label: 'RRH Power' },
  { id: 3, label: 'Leasing Options' },
  { id: 4, label: 'Active Alarms' },
  { id: 5, label: 'Sensor Issue' },
  { id: 6, label: 'Wiring Issue' },
];

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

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

export interface AdvancedFiltersPanelRef2 {
  handleClearAll: () => void;
  resetTabValue: () => void;
}

interface AdvancedFiltersPanelProps {
  open: boolean;
  onClose: () => void;
  onApplyFilters: (filters: any) => void;
  filterCategories: FilterCategoryMapping[];
  //setFilterCategories: (categories: FilterCategoryMapping[]) => void;
  onClearAll?: () => void;
  onDockChange: (isDockedToLeft: boolean) => void;
  quickFilterLabels?: QuickFilterType[];
  //isDocktToLeft: boolean;
}

const AdvancedFiltersPanel2 = forwardRef<AdvancedFiltersPanelRef2, AdvancedFiltersPanelProps>(
  (
    {
      open,
      onClose,
      onApplyFilters,
      filterCategories,
      // setFilterCategories,
      onClearAll,
      onDockChange,
      quickFilterLabels,
      // isDocktToLeft,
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
    const [filters, setFilters] = useState<Record<string, filterHeaderType[]>>({});
    const [createdOn, setCreatedOn] = useState<Date | null>(null);
    const [lastActivityPerformed, setLastActivityPerformed] = useState<[Date | null, Date | null]>([
      null,
      null,
    ]);
    const [tags, setTags] = useState<filterHeaderType[]>([]); // Tags can be multi-select
    const queryRef = useRef<HTMLInputElement | null>(null);
    const [isEdit, setIsEdit] = useState(false);
    const [isView, setIsView] = useState(false);
    const [isExpanded, setIsExpanded] = useState<boolean>(true);
    const [isQuickFilterExpanded, setIsQuickFilterExpanded] = useState<boolean>(true);
    const [savedFilters, setSavedFilters] = useState<{ id: number; name: string; filters: any }[]>(
      []
    );

    const savedFilter = savedFilters.find((filter) => filter.id === selectedFilter?.id);

    const normalizeCategoryName = (categoryName: string) => {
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

      console.log('Filtered Data', filteredData);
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

    useEffect(() => {
      console.log('filteredCategoryData:', filteredCategoryData);
      console.log('filterCategories:', filterCategories);
      console.log('savedFilter:', savedFilter);
      const filteredItems = savedFilter?.filters?.categories?.filter(
        (category: any) => category.items?.some((item: any) => item.checked)
      );
      console.log(' filteredItems', filteredItems);
      console.log(' isShowMore', isShowMore);
      // filterCategories.forEach((category) => {
      //   if (category.items && Array.isArray(category.items)) {
      //     console.log('category', category.items.length);
      //   } else {
      //     console.warn('category does not have a valid items array', category);
      //   }
      // });
    }, [filteredCategoryData, filterCategories, savedFilter, isShowMore]);

    const handleMasterCheckboxChange =
      (category: FilterCategoryMapping) => (event: React.ChangeEvent<HTMLInputElement>) => {
        const isChecked = event.target.checked;

        // Ensure updatedItems is never undefined by providing a fallback of an empty array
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
        // Update the category state and apply filters in the same action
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
        console.log('checked', checked);
        // Update the items for the given category
        const updatedItems = category.items.map((item) =>
          item.id === id ? { ...item, checked } : item
        );
        console.log('updatedItems', updatedItems);

        // // Sort checked items to the top
        // const sortedUpdatedItems = updatedItems.sort((a, b) => {
        //   return a.checked === b.checked ? 0 : a.checked ? -1 : 1;
        // });

        // Update the category's items in the main category list
        const updatedCategoryList = filterCategories.map((cat) =>
          cat.name === category.name ? { ...cat, items: updatedItems } : cat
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

    const handleDateChange =
      (category: FilterCategoryMapping) => (date: [Date | null, Date | null] | Date | Dayjs | null) => {
        console.log('date', date);
        // category.onChange(date);
        // // Trigger filtering logic
        // applyFiltersImmediatelyDate(date, category.name);
        // Update the state based on the category
        setSelectedQuickFilter('');
        if (category.name === 'Created On') {
          // Handle the single date for "Created On" - convert Dayjs to Date if needed
          const dateValue = date && typeof date === 'object' && 'toDate' in date 
            ? (date as Dayjs).toDate() 
            : date as Date | null;
          setCreatedOn(dateValue); // Explicitly cast to `Date | null` since "Created On" is not a date range
          category.onChange(dateValue); // Update the category's date

          console.log('date filter', dateValue);
          // Trigger filtering logic for "Created On"
          applyFiltersImmediatelyDate(dateValue, category.name);
        } else if (category.name === 'Last Activity Performed') {
          // Handle date range for "Last Activity Performed"
          setLastActivityPerformed(date as [Date | null, Date | null]); // Cast to `[Date | null, Date | null]`
          category.onChange(date); // Update the category's date range

          // Trigger filtering logic for "Last Activity Performed"
          applyFiltersImmediatelyDate(date as [Date | null, Date | null], category.name);
        }
      };

    const applyFiltersImmediately = (updatedItems: filterHeaderType[], categoryName: string) => {
      const selectedFilters = filterCategories.reduce((acc, curr) => {
        const normalizedKey = normalizeCategoryName(curr.name);

        if (curr.name === categoryName) {
          // Apply the new updated items to the correct category
          acc[normalizedKey] = updatedItems
            .filter((item) => item.checked)
            .map((item) => item.label);
        } else {
          // Apply existing items for the unchanged categories
          acc[normalizedKey] = (curr?.items ?? [])
            .filter((item) => item.checked)
            .map((item) => item.label);
        }
        return acc;
      }, {} as any);
      console.log('selectedFilters', selectedFilters);
      applyFilters({
        ...selectedFilters,
        createdOn: createdOn ?? null,
        lastActivityPerformed: lastActivityPerformed.every((date) => date === null)
          ? null
          : lastActivityPerformed, // Handle null values for date range,
        tags: tags,
      });
    };
    const applyFiltersImmediatelyDate = (
      date: [Date | null, Date | null] | Date | null,
      categoryName: string
    ) => {
      const selectedFilters = filterCategories.reduce((acc, curr) => {
        const normalizedKey = normalizeCategoryName(curr.name);

        if (curr.name === categoryName) {
          if (Array.isArray(date)) {
            // For date ranges (e.g., "Last Activity Performed")
            const [startDate, endDate] = date;
            acc[normalizedKey] =
              startDate && endDate ? [startDate.toISOString(), endDate.toISOString()] : []; // If both dates are null, return an empty array
          } else {
            // For single dates (e.g., "Created On")
            acc[normalizedKey] = date ? [date.toISOString()] : [];
          }
        } else {
          // Apply existing items for unchanged categories
          acc[normalizedKey] = (curr?.items ?? [])
            .filter((item) => item.checked)
            .map((item) => item.label);
        }

        return acc;
      }, {} as any);

      // Call the `applyFilters` function with the updated filters, including the new date or date range
      applyFilters({ ...selectedFilters });
    };

    // const applyFiltersImmediatelyDate = (date: Date | null, categoryName: string) => {
    //   const selectedFilters = filterCategories.reduce((acc, curr) => {
    //     const normalizedKey = normalizeCategoryName(curr.name);

    //     if (curr.name === categoryName) {
    //       // Apply the new updated date value
    //       acc[normalizedKey] = date ? [date.toISOString()] : [];
    //     } else {
    //       // Apply existing items for unchanged categories
    //       acc[normalizedKey] = (curr?.items ?? [])
    //         .filter((item) => item.checked)
    //         .map((item) => item.label);
    //     }
    //     return acc;
    //   }, {} as any);

    //   // Call the `applyFilters` function with the updated filters, including the new date
    //   applyFilters({ ...selectedFilters });
    // };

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

      // Generate selectedFilters based on the current state of filterCategories
      const selectedFilters = filterCategories.reduce((acc, curr) => {
        const normalizedKey = normalizeCategoryName(curr.name);

        // Get checked items for each category and add to the accumulator
        acc[normalizedKey] = curr?.items?.filter((item) => item.checked).map((item) => item.label);

        return acc;
      }, {} as any);

      console.log('selectedFilters', selectedFilters);
      // Apply filters including the selected date
      onApplyFilters({
        ...selectedFilters,
        createdOn: createdOn ?? null, // Include the 'Created On' filter or null if not set
        lastActivityPerformed: lastActivityPerformed.every((date: any) => date === null)
          ? null
          : lastActivityPerformed,
        tags: tags,
      });
      onClose(); // Close the panel
    };

    const handleClearAll = () => {
      const clearedFilters: any = {}; // To store cleared filters

      // Create a copy of filterCategories to avoid direct mutation
      const updatedCategories = filterCategories.map((category) => {
        const normalizedKey = normalizeCategoryName(category.name);
        if (Array.isArray(category?.items) && category?.items?.length > 0) {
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
        else if (category.name === 'Created On') {
          // Set the Created On value to null
          setCreatedOn(null);
          category.onChange(null);

          // Store null in clearedFilters for this category
          clearedFilters[normalizedKey] = null;

          // Return the updated category with a null value
          return { ...category, value: null };
        } else if (category.name === 'Last Activity Performed') {
          // Set the Last Activity Performed value to [null, null] (date range with no values)
          setLastActivityPerformed([null, null]); // Use array to represent date range
          category.onChange([null, null]); // Trigger onChange with date range

          // Store [null, null] in clearedFilters for this category
          clearedFilters[normalizedKey] = [null, null];

          // Return the updated category with a null value
          return { ...category, value: [null, null] as any[] }; // Reflect the date range as an array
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
          createdOn: null, // Clearing any stored dates as well
          lastActivityPerformed: null,
          tags: [], // Clearing the tags as well
        });
      }
      // setFilterCategories(updatedCategories); // Update the filterCategories directly here
      setFilteredCategoryData(filterCategories);

      // Update the filterCategories state to reflect the changes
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
          applySavedFilter(filterToApply.filters); // Apply the selected filter
          // checkAppliedFilterCheckboxes(filterToApply.filters); // Apply the selected filter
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

    // const handleSaveFilter = () => {
    //   if (!isFilterMenuInputValue) return;

    //   const filtersToSave = {
    //     categories: filterCategories, // The current filters for all categories
    //     // selectedQuickFilter, // If you have a quick filter applied
    //     createdOn, // Date filter
    //     lastActivityPerformed, // Another date filter
    //     // Add any other filter state here...
    //   };

    //   // Generate a unique id using Date.now()
    //   const newFilter = {
    //     id: Date.now(), // Assign a unique ID
    //     name: isFilterMenuInputValue,
    //     filters: filtersToSave,
    //   };
    //   console.log('newFilter', newFilter);
    //   setSavedFilters((prev) => [...prev, newFilter]);
    //   setFilterMenuInputValue(''); // Clear the input field after saving
    // };
    const handleSaveFilter = () => {
      if (!isFilterMenuInputValue) return;

      // Prepare the filters to save similar to how you apply filters
      const filtersToSave = {
        categories: filterCategories.reduce((acc, curr) => {
          const normalizedKey = normalizeCategoryName(curr.name);

          // Only save categories with checked items
          const checkedItems = curr?.items
            ?.filter((item) => item.checked)
            .map((item) => item.label);

          // Add the category to the accumulator only if it has checked items
          if (checkedItems && checkedItems.length > 0) {
            acc.push({
              name: curr.name,
              items: checkedItems,
            });
          }

          return acc;
        }, [] as any), // Initialize accumulator as an empty array

        // Include the 'Created On' and 'Last Activity Performed' filters
        createdOn: createdOn ?? null, // Save the 'Created On' filter or null if not set
        lastActivityPerformed: lastActivityPerformed.every((date: any) => date === null)
          ? null
          : lastActivityPerformed,
        tags: tags, // Include tags if applicable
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
        categories: filterCategories,
        createdOn,
        lastActivityPerformed,
      };
      applySavedFilter(currentFilters);

      setIsView(false);
      clearSearch();
      setInitialFilterTabvalue(0);
      onClose(); // Close the panel
    };
    const handleSaveEditedFilters = () => {
      if (selectedFilter) {
        const filterIndex = savedFilters.findIndex((filter) => filter.id === selectedFilter.id);

        if (filterIndex !== -1) {
          // Gather the updated filters to save, similar to how you apply filters
          const updatedFilters = {
            ...savedFilters[filterIndex], // Keep other properties of the saved filter
            name: selectedFilter.name, // Update the name field from selectedFilter
            filters: {
              categories: filterCategories.reduce((acc, curr) => {
                const normalizedKey = normalizeCategoryName(curr.name);

                // Only save categories with checked items
                const checkedItems = curr?.items
                  ?.filter((item) => item.checked)
                  .map((item) => item.label);

                // Add the category to the accumulator only if it has checked items
                if (checkedItems && checkedItems.length > 0) {
                  acc.push({
                    name: curr.name,
                    items: checkedItems,
                  });
                }

                return acc;
              }, [] as any), // Initialize accumulator as an empty array

              // Include the 'Created On' and 'Last Activity Performed' filters
              createdOn: createdOn ?? null, // Save the 'Created On' filter or null if not set
              lastActivityPerformed: lastActivityPerformed.every((date: any) => date === null)
                ? null
                : lastActivityPerformed,
              tags: tags, // Include tags if applicable
            },
          };

          // Create a copy of the savedFilters and update the selected one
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

    // const handleSaveEditedFilters = () => {
    //   if (selectedFilter) {
    //     const filterIndex = savedFilters.findIndex((filter) => filter.id === selectedFilter.id);

    //     if (filterIndex !== -1) {
    //       // Gather current state of the filters
    //       const updatedFilters = {
    //         ...savedFilters[filterIndex], // Keep other properties of the saved filter
    //         name: selectedFilter.name, // Update the name field from selectedFilter
    //         filters: {
    //           categories: filterCategories, // Use current filter categories
    //           createdOn, // Use current 'Created On' date
    //           lastActivityPerformed, // Use current 'Last Activity Performed' date
    //           tags,
    //         },
    //       };

    //       // Create a copy of the savedFilters and update the selected one
    //       const updatedSavedFilters = [...savedFilters];
    //       updatedSavedFilters[filterIndex] = updatedFilters;

    //       // Update the state with the new filters
    //       setSavedFilters(updatedSavedFilters);

    //       // Optionally, reapply the saved filters after saving the edited filter
    //       applySavedFilter(updatedFilters.filters);
    //     }

    //     setIsEdit(false);
    //     clearSearch();
    //     setInitialFilterTabvalue(0);
    //     onClose(); // Close the panel
    //     showSnackbar('success', 'Filter updated successfully.');
    //   }
    // };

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
      const { categories = [], createdOn, lastActivityPerformed } = filters;

      // Initialize selectedCategories as an empty object to store selected filters
      let selectedCategories: any = {};

      if (categories.length > 0) {
        // Update `filterCategories` with the saved filter state
        const updatedCategories = filterCategories.map((category) => {
          const matchingCategory = categories.find(
            (savedCategory: FilterCategoryMapping) =>
              normalizeCategoryName(savedCategory.name) === normalizeCategoryName(category.name)
          );

          if (matchingCategory) {
            console.log('category.name ', category.name);
            if (Array.isArray(category?.items) && category?.items?.length > 0) {
              // Update items to reflect saved filter for checkbox-based categories

              const updatedItems = category.items.map((item) => ({
                ...item,
                checked: matchingCategory.items?.some(
                  (savedItem: any) => savedItem.label === item.label && savedItem.checked
                ), // Check if the saved filter has this item checked
              }));

              // Sort checked items to the top
              const sortedUpdatedItems = updatedItems.sort((a, b) => {
                return a.checked === b.checked ? 0 : a.checked ? -1 : 1;
              });

              // Store the checked items or empty array for each category
              const normalizedKey = normalizeCategoryName(category.name);
              selectedCategories[normalizedKey] =
                sortedUpdatedItems?.filter((item) => item.checked).map((item) => item.label) || [];

              // Trigger the `onChange` handler for this category to update the filter state
              category.onChange(sortedUpdatedItems);

              return {
                ...category,
                items: sortedUpdatedItems, // Update with new checked state
              };
            }

            // Handle date-based filters
            if (category.name === 'Created On' || category.name === 'Last Activity Performed') {
              console.log('this runs');
              const dateValue = category.name === 'Created On' ? createdOn : lastActivityPerformed;
              console.log('dateValu', dateValue);

              // Trigger the `onChange` handler for date filters
              category.onChange(dateValue);

              // Store the date value in the selected categories
              selectedCategories[normalizeCategoryName(category.name)] =
                dateValue || (category.name === 'Last Activity Performed' ? [null, null] : null);

              return {
                ...category,
                value: dateValue, // Update the value for date-based filters
              };
            }
          }

          return category; // Return category as-is if there's no matching saved filter
        });

        // Apply the updated categories to the state
        setFilteredCategoryData(updatedCategories);
      }

      // Apply date filters
      setCreatedOn(createdOn ?? null); // Apply the 'Created On' date or clear it
      // Ensure lastActivityPerformed is an array before calling .every()
      const validLastActivityPerformed: [Date | null, Date | null] = Array.isArray(lastActivityPerformed) && lastActivityPerformed.length === 2
      ? lastActivityPerformed as [Date | null, Date | null]
      : [null, null];
    
      setLastActivityPerformed(validLastActivityPerformed); // Apply 'Last Activity Performed' or clear it

      // Trigger filtering logic if needed
      onApplyFilters({
        ...selectedCategories, // Only the categories with checked items or empty arrays
        createdOn: createdOn ?? null, // Include the 'Created On' filter or null if not set
        lastActivityPerformed: validLastActivityPerformed.every((date: any) => date === null)
          ? null
          : validLastActivityPerformed,
        tags: tags, // Include tags if applicable
      });
    };

    // const handleSaveEditedFilters = () => {
    //   if (selectedFilter) {
    //     const filterIndex = savedFilters.findIndex((filter) => filter.id === selectedFilter.id);

    //     if (filterIndex !== -1) {
    //       // Gather current state of the filters
    //       const updatedFilters = {
    //         ...savedFilters[filterIndex], // Keep other properties of the saved filter
    //         name: selectedFilter.name, // Update the name field from selectedFilter
    //         filters: {
    //           categories: filterCategories, // Use current filter categories
    //           createdOn, // Use current 'Created On' date
    //           lastActivityPerformed, // Use current 'Last Activity Performed' date
    //           tags,
    //         },
    //       };

    //       // Create a copy of the savedFilters and update the selected one
    //       const updatedSavedFilters = [...savedFilters];
    //       updatedSavedFilters[filterIndex] = updatedFilters;

    //       // Update the state with the new filters
    //       setSavedFilters(updatedSavedFilters);

    //       // Optionally, reapply the saved filters after saving the edited filter
    //       applySavedFilter(updatedFilters.filters);
    //     }

    //     setIsEdit(false);
    //     clearSearch();
    //     setInitialFilterTabvalue(0);
    //     onClose(); // Close the panel
    //     showSnackbar('success', 'Filter updated successfully.');
    //   }
    // };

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
    
        if (Array.isArray(category?.items) && category?.items?.length > 0) {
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
        else if (category.name === 'Created On') {
          setCreatedOn(null);
          category.onChange(null);
    
          // Store null in clearedFilters for this category
          clearedFilters[normalizedKey] = null;
    
          // Return the updated category with a null value
          return { ...category, value: null };
        } else if (category.name === 'Last Activity Performed') {
          // Set the Last Activity Performed value to [null, null] (date range with no values)
          const dateRange: [null, null] = [null, null]; // Ensure it's always a tuple
          setLastActivityPerformed(dateRange); // Use array to represent date range
          category.onChange(dateRange); // Trigger onChange with date range

          // Store [null, null] in clearedFilters for this category
          clearedFilters[normalizedKey] = dateRange;

          // Return the updated category with a null value
          return { ...category, value: dateRange }; // Ensure it's a tuple of [Date | null, Date | null]
        }
        return category; // Return category unmodified if no changes are needed
      });
    
      // Apply the cleared filters (no filters)
      if (onApplyFilters) {
        onApplyFilters({
          ...clearedFilters,
          createdOn: null, // Clearing any stored dates as well
          lastActivityPerformed: [null, null], // Clearing the date range for Last Activity Performed
          tags: [], // Clearing the tags as well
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
      // const updatedCategories = filterCategories.map((category) =>
      //   category.name === categoryName
      //     ? { ...category, isExpanded: !category.isExpanded }
      //     : category
      // );
      setFilteredCategoryData([...filterCategories]); // Update the state with the new expanded/collapsed status
    };

    // const handleExpandAll = () => {
    //   const expandedCategories = filterCategories.map((category) => ({
    //     ...category,
    //     isExpanded: true, // Set all categories to expanded
    //   }));
    //   setFilterCategories(expandedCategories); // Update the state
    // };

    // const handleCollapseAll = () => {
    //   const collapsedCategories = filterCategories.map((category) => ({
    //     ...category,
    //     isExpanded: false, // Set all categories to collapsed
    //   }));
    //   setFilterCategories(collapsedCategories); // Update the state
    // };

    // Expand all categories
    const handleExpandAll = () => {
      setIsExpanded(true);
      setIsQuickFilterExpanded(true);
      filterCategories.forEach((category) => {
        category.isExpanded = true; // Directly modify isExpanded
      });
      // const expandedCategories = filterCategories.map((category) => ({
      //   ...category,
      //   isExpanded: true, // Set all categories to expanded
      // }));
      // setFilterCategories(expandedCategories);
      setFilteredCategoryData([...filterCategories]); // Update the state
    };

    // Collapse all categories
    const handleCollapseAll = () => {
      setIsExpanded(false);
      setIsQuickFilterExpanded(false);
      filterCategories.forEach((category) => {
        category.isExpanded = false; // Directly modify isExpanded
      });
      //    const collapsedCategories = filterCategories.map((category) => ({
      //   ...category,
      //   isExpanded: false, // Set all categories to collapsed
      // }));
      // setFilterCategories(collapsedCategories);
      setFilteredCategoryData([...filterCategories]); // Update the state
    };
    const handleCloseView: any = () => {
      setIsView(false);
      clearSearch();
      setInitialFilterTabvalue(1);
      // handleClearAll();
    };

    return (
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
                        inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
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

                      <Scrollbar sx={{ height: 'calc(100vh - 210px)' }}>
                        <Stack
                          pt={2}
                          spacing={2}
                        >
                          {/* Quick Filter Accordion */}
                          {showQuickFilterAccordion && (
                            <Accordion
                              expanded={isQuickFilterExpanded} // Controls expansion based on state
                              onChange={() => setIsQuickFilterExpanded(!isQuickFilterExpanded)}
                              // expanded={isExpanded[0]}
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
                                  Quick filter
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
                                !['Created On', 'Last Activity Performed', 'Tags'].includes(
                                  category.name
                                )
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
                                      '&.MuiAccordion-root:before': { display: 'none' }, // Hide the default border line before the category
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
                                          sx={{ overflow: 'hidden', maxHeight: '228px' }}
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
                                                sx={{ position: 'relative', width: '100%' }}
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
                                                    paddingRight: '58px',
                                                    borderRadius: '4px',
                                                    height: '32px',
                                                  }}
                                                />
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
                                                        {formatNumber(item.count || 0)}
                                                      </Typography>
                                                    }
                                                    variant="outlined"
                                                    sx={{
                                                      backgroundColor: 'common.white', // Ensure it's white inside
                                                      height: '24px',
                                                      width: '42px',
                                                      borderColor: 'primary.main', // Add a blue border
                                                      color: 'primary.main', // Blue text color
                                                    }}
                                                  />
                                                </Stack>
                                              </Stack>
                                            ))}
                                        </Stack>
                                        {!searchTerm && category?.items?.length && (
                                          <Link
                                            sx={{ cursor: 'pointer', px: 1 }}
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
                              // Check if the category is "Last Activity Performed" and matches the search term
                              if (
                                category.name === 'Last Activity Performed' &&
                                (!searchTerm ||
                                  'Last Activity Performed'
                                    .toLowerCase()
                                    .includes(searchTerm.toLowerCase()))
                              ) {
                                return (
                                  <LocalizationProvider
                                    key={index}
                                    dateAdapter={AdapterDayjs}
                                  >
                                    <DateRangePicker
                                      slots={{ field: SingleInputDateRangeField }}
                                      value={
                                        Array.isArray(category.value)
                                          ? category.value // If it's already a tuple, use it
                                          : [category.value || null, null] // Otherwise, create a tuple
                                      }
                                      onChange={handleDateChange(category)}
                                      slotProps={{
                                        textField: {
                                          label: 'Last Activity Performed',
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

                              // Check if the category is "Created On" and matches the search term
                              if (
                                category.name === 'Created On' &&
                                (!searchTerm ||
                                  'Created On'.toLowerCase().includes(searchTerm.toLowerCase()))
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
                                      onChange={handleDateChange(category)}
                                      slotProps={{
                                        textField: {
                                          label: 'Created On',
                                          placeholder: 'Created On',
                                          variant: 'outlined',
                                        },
                                      }}
                                    />
                                  </LocalizationProvider>
                                );
                              }

                              // Check if the category is "Tags" and matches the search term
                              if (
                                category.name === 'Tags' &&
                                (!searchTerm ||
                                  'Tags'.toLowerCase().includes(searchTerm.toLowerCase()))
                              ) {
                                return (
                                  <Autocomplete
                                    key={index}
                                    multiple
                                    id="tags-outlined"
                                    options={tagsList} // Assuming `tagsList` is the list of available tags
                                    getOptionLabel={(option) => option.label} // Access label for display
                                    value={value} // Bind Autocomplete value to the state `value`
                                    onChange={(event, newValue) => {
                                      setValue(newValue as filterHeaderType[]); // Update selected tags in `value`
                                      category.onChange(newValue as filterHeaderType[]); // Update the tags state
                                    }}
                                    renderTags={(value, getTagProps) => (
                                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {value.map((option, index) => (
                                          <Chip
                                            key={option.id ?? index} // Provide unique key, ideally option.id or fallback to index
                                            label={option.label}
                                            onDelete={() => {
                                              // Remove the tag from the value array
                                              const newValues = [...value];
                                              newValues.splice(index, 1);
                                              setValue(newValues);
                                              // Also update the tags state after deletion
                                              category.onChange(newValues);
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
                                        ))}
                                      </Box>
                                    )}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        fullWidth
                                        label="Tags"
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
                        inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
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

                      <Scrollbar sx={{ height: 'calc(100vh - 268px)' }}>
                        <Stack
                          pt={2}
                          spacing={2}
                        >
                          {/* Quick Filter Accordion */}
                          {showQuickFilterAccordion && (
                            <Accordion
                              expanded={isQuickFilterExpanded} // Controls expansion based on state
                              onChange={() => setIsQuickFilterExpanded(!isQuickFilterExpanded)}
                              // expanded={isExpanded[0]}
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
                                  Quick filter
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
                                !['Created On', 'Last Activity Performed', 'Tags'].includes(
                                  category.name
                                )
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
                                      '&.MuiAccordion-root:before': { display: 'none' }, // Hide the default border line before the category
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
                                          sx={{ overflow: 'hidden', maxHeight: '228px' }}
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
                                                sx={{ position: 'relative', width: '100%' }}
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
                                                    paddingRight: '58px',
                                                    borderRadius: '4px',
                                                    height: '32px',
                                                  }}
                                                />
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
                                                        {formatNumber(item.count || 0)}
                                                      </Typography>
                                                    }
                                                    variant="outlined"
                                                    sx={{
                                                      backgroundColor: 'common.white', // Ensure it's white inside
                                                      height: '24px',
                                                      width: '42px',
                                                      borderColor: 'primary.main', // Add a blue border
                                                      color: 'primary.main', // Blue text color
                                                    }}
                                                  />
                                                </Stack>
                                              </Stack>
                                            ))}
                                        </Stack>
                                        {!searchTerm && category?.items?.length && (
                                          <Link
                                            sx={{ cursor: 'pointer', px: 1 }}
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
                              // Check if the category is "Last Activity Performed" and matches the search term
                              if (
                                category.name === 'Last Activity Performed' &&
                                (!searchTerm ||
                                  'Last Activity Performed'
                                    .toLowerCase()
                                    .includes(searchTerm.toLowerCase()))
                              ) {
                                return (
                                  <LocalizationProvider
                                    key={index}
                                    dateAdapter={AdapterDayjs}
                                  >
                                    <DateRangePicker
                                      slots={{ field: SingleInputDateRangeField }}
                                      value={
                                        Array.isArray(category.value)
                                          ? category.value // If it's already a tuple, use it
                                          : [category.value || null, null] // Otherwise, create a tuple
                                      }
                                      onChange={handleDateChange(category)}
                                      slotProps={{
                                        textField: {
                                          label: 'Last Activity Performed',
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

                              // Check if the category is "Created On" and matches the search term
                              if (
                                category.name === 'Created On' &&
                                (!searchTerm ||
                                  'Created On'.toLowerCase().includes(searchTerm.toLowerCase()))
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
                                      onChange={handleDateChange(category)}
                                      slotProps={{
                                        textField: {
                                          label: 'Created On',
                                          placeholder: 'Created On',
                                          variant: 'outlined',
                                        },
                                      }}
                                    />
                                  </LocalizationProvider>
                                );
                              }

                              // Check if the category is "Tags" and matches the search term
                              if (
                                category.name === 'Tags' &&
                                (!searchTerm ||
                                  'Tags'.toLowerCase().includes(searchTerm.toLowerCase()))
                              ) {
                                return (
                                  <Autocomplete
                                    key={index}
                                    multiple
                                    id="tags-outlined"
                                    options={tagsList} // Assuming `tagsList` is the list of available tags
                                    getOptionLabel={(option) => option.label} // Access label for display
                                    value={value} // Bind Autocomplete value to the state `value`
                                    onChange={(event, newValue) => {
                                      setValue(newValue as filterHeaderType[]); // Update selected tags in `value`
                                      category.onChange(newValue as filterHeaderType[]); // Update the tags state
                                    }}
                                    renderTags={(value, getTagProps) => (
                                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {value.map((option, index) => (
                                          <Chip
                                            key={option.id ?? index} // Provide unique key, ideally option.id or fallback to index
                                            label={option.label}
                                            onDelete={() => {
                                              // Remove the tag from the value array
                                              const newValues = [...value];
                                              newValues.splice(index, 1);
                                              setValue(newValues);
                                              // Also update the tags state after deletion
                                              category.onChange(newValues);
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
                                        ))}
                                      </Box>
                                    )}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        fullWidth
                                        label="Tags"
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
                        inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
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
                          // mt: 1,
                          // py: 1.375, // Adjust vertical padding to match the height of the previous TextField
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

                      <Scrollbar sx={{ height: 'calc(100vh - 247px)' }}>
                        <Stack
                          pt={2}
                          spacing={2}
                        >
                          {/* Category Accordion */}
                          {savedFilter?.filters?.categories
                            ?.filter((category: any) => {
                              // Filter categories with at least one checked item
                              // const hasCheckedItems = category.items?.some(
                              //   (item: any) => item.checked
                              // );

                              // Filter based on search term - match the category name or the label of checked items
                              const matchesSearchTerm =
                                !searchTerm ||
                                category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                category.items?.some((item: any) =>
                                  // item.checked &&
                                  item.label.toLowerCase().includes(searchTerm.toLowerCase())
                                );

                              // Show the category only if it has checked items and matches the search term
                              // return hasCheckedItems && matchesSearchTerm;
                              return matchesSearchTerm;
                            })
                            .map((category: any, index: number) => (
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
                                  '&.MuiAccordion-root:before': { display: 'none' }, // Hide the default border line before the category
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
                                          (category?.items?.every((item: any) => item.checked) ??
                                            false)
                                        } // Ensure category.items exists and is not empty before checking
                                        indeterminate={
                                          (category?.items?.length ?? 0) > 0 &&
                                          category?.items?.some((item: any) => item.checked) &&
                                          !category?.items?.every((item: any) => item.checked)
                                        } // Ensure indeterminate logic only runs when category.items exists
                                        onChange={handleMasterCheckboxChange(category)}
                                      />
                                    }
                                    label={
                                      <Typography
                                        color={
                                          category?.items?.some((item: any) => item.checked)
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
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {(category?.items ?? [])
                                        // Filter to show only checked items and match the search term
                                        .filter((item: any) => {
                                          if (searchTerm) {
                                            return (
                                              item.checked &&
                                              item.label
                                                .toLowerCase()
                                                .includes(searchTerm.toLowerCase()) // Search only within checked items
                                            );
                                          }
                                          return item.checked; // Otherwise, just return checked items
                                        })
                                        .slice(0, isShowMore[index] ? category?.items?.length : 5) // Optionally show more items
                                        .map((item: any) => (
                                          <Stack
                                            key={item.id}
                                            sx={{ position: 'relative', width: '100%' }}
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
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
                                            />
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
                                          </Stack>
                                        ))}
                                    </Stack>
                                    {!searchTerm &&
                                      category?.items?.filter((item: any) => item.checked).length >
                                        5 && (
                                        <Link
                                          sx={{ cursor: 'pointer', px: 1 }}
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
                            ))}

                          {(searchTerm ? filteredCategoryData : filterCategories).map(
                            (category, index) => {
                              // Check if the savedFilter has data for the current category
                              const normalizedKey = normalizeCategoryName(category.name);
                              const savedFilterData = savedFilter?.filters?.[normalizedKey];

                              // Show "Last Activity Performed" if it's in the savedFilter
                              if (
                                category.name === 'Last Activity Performed' &&
                                savedFilterData &&
                                (!searchTerm ||
                                  'Last Activity Performed'
                                    .toLowerCase()
                                    .includes(searchTerm.toLowerCase()))
                              ) {
                                return (
                                  <LocalizationProvider
                                    key={index}
                                    dateAdapter={AdapterDayjs}
                                  >
                                    <DateRangePicker
                                      slots={{ field: SingleInputDateRangeField }}
                                      value={category?.value || savedFilterData} // Use the saved filter value if available
                                      onChange={handleDateChange(category)}
                                      slotProps={{
                                        textField: {
                                          label: 'Last Activity Performed',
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

                              // Show "Created On" if it's in the savedFilter
                              if (
                                category.name === 'Created On' &&
                                savedFilterData &&
                                (!searchTerm ||
                                  'Created On'.toLowerCase().includes(searchTerm.toLowerCase()))
                              ) {
                                return (
                                  <LocalizationProvider
                                    key={index}
                                    dateAdapter={AdapterDayjs}
                                  >
                                    <DatePicker
                                      className="no-label-date-field"
                                      sx={{ width: '100%' }}
                                      value={category?.value || savedFilterData} // Use the saved filter value if available
                                      onChange={handleDateChange(category)}
                                      slotProps={{
                                        textField: {
                                          label: 'Created On',
                                          placeholder: 'Created On',
                                          variant: 'outlined',
                                        },
                                      }}
                                    />
                                  </LocalizationProvider>
                                );
                              }

                              // Show "Tags" if it's in the savedFilter
                              if (
                                category.name === 'Tags' &&
                                savedFilterData &&
                                (!searchTerm ||
                                  'Tags'.toLowerCase().includes(searchTerm.toLowerCase()))
                              ) {
                                return (
                                  <Autocomplete
                                    key={index}
                                    multiple
                                    id="tags-outlined"
                                    options={tagsList} // Assuming `tagsList` is the list of available tags
                                    getOptionLabel={(option) => option.label} // Access label for display
                                    value={savedFilterData || []} // Bind Autocomplete value to the saved filter or empty array
                                    onChange={(event, newValue) => {
                                      setValue(newValue as filterHeaderType[]); // Update selected tags in `value`
                                      category.onChange(newValue as filterHeaderType[]); // Update the tags state
                                    }}
                                    renderTags={(value, getTagProps) => (
                                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                        {value.map((option, index) => (
                                          <Chip
                                            key={option.id ?? index} // Provide unique key, ideally option.id or fallback to index
                                            label={option.label}
                                            onDelete={() => {
                                              // Remove the tag from the value array
                                              const newValues = [...value];
                                              newValues.splice(index, 1);
                                              setValue(newValues);
                                              // Also update the tags state after deletion
                                              category.onChange(newValues);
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
                                        ))}
                                      </Box>
                                    )}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        fullWidth
                                        label="Tags"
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
                      sx={{ borderTop: 1, borderColor: 'divider', width: '100%' }}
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
                          inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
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
                          }}
                        >
                          <RadioGroup
                            value={selectedFilter?.id?.toString() || ''} // Ensure selectedFilter is defined
                            onChange={(e) => {
                              const selected = savedFilters.find(
                                (filter) => filter.id.toString() === e.target.value
                              );
                              if (selected) {
                                setSelectedFilter(selected); // Set the selected filter object
                              }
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
                                  value={saveFilter.id.toString()}
                                  control={<Radio />}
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
                                  sx={{ width: '100%', marginBottom: '0', fontSize: '14px' }}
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
                          </RadioGroup>
                        </Scrollbar>
                        {filteredSavedFilters.length > 0 && (
                          <CardActions sx={{ width: '100%' }}>
                            <Stack
                              flexDirection="row"
                              justifyContent="flex-end"
                              gap={2}
                              pt={1}
                              sx={{ borderTop: 1, borderColor: 'divider', width: '100%' }}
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
    );
  }
);
// Assign a display name
AdvancedFiltersPanel2.displayName = 'AdvancedFiltersPanel2';

export default AdvancedFiltersPanel2;
