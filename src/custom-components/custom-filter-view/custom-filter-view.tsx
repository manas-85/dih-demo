import React, {
  useState,
  useRef,
  useCallback,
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
  SvgIcon,
  useTheme,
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
import {
  executiveAdvancedFiltersTabsSx,
  getExecutiveAdvancedFiltersPanelSx,
  getExecutiveAdvancedFiltersSearchInputSx,
} from '@/components/dashboard/page-layout/executive-dashboard-theme';
import { dashboardElevatedCardSx } from '@/components/dashboard/page-layout/tokens';
import type { Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';

/**
 * Module: CustomComponents/CustomFilterView
 *
 * Multi-mode advanced filter panel used across 45+ pages for server-side data
 * filtering. Supports checkbox, date, dateRange, dateTime, and dropdown field
 * types, with quick-filter presets and persistent saved-filter management.
 *
 * Renders in two wrapper modes controlled by `isDrawer`:
 *  - Drawer: inline sidebar panel (used when docked to the page layout)
 *  - Backdrop: slide-in overlay anchored to the right edge
 *
 * Parent communicates via `onApplyFilters` (receives normalized filter map)
 * and a forwarded ref exposing `handleClearAll` / `resetTabValue`.
 *
 * @see {@link @/custom-hooks/useFilterPanel} for the standard state harness
 */

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

/** Single selectable item within a filter category (e.g., one ticket status). */
export interface filterHeaderType {
  id: number;
  label: string;
  /** Optional count badge shown beside the label (e.g., matching record count). */
  count?: number;
  checked?: boolean;
}

/** Simple checkbox-only filter category (legacy shape — prefer FilterCategoryMapping). */
export interface FilterCategory {
  name: string;
  items: filterHeaderType[];
  onChange: (updatedItems: filterHeaderType[]) => void;
  /** Set by search logic — true when the category heading itself matches the search term. */
  matchCategoryName?: boolean;
}

/**
 * Unified filter category supporting multiple field types.
 * The panel renders each category differently based on `fieldType`:
 *  - text (default) / no fieldType → checkbox accordion
 *  - date / dateTime → MUI DatePicker / DateTimePicker
 *  - dateRange → MUI DateRangePicker with SingleInputDateRangeField
 *  - dropdown → MUI Autocomplete multi-select
 */
export interface FilterCategoryMapping {
  name: string;
  /** Checkbox / dropdown options. Not used for date-based fieldTypes. */
  items?: filterHeaderType[];
  /** Controlled value for dropdown fieldType — kept in sync externally. */
  selectedDropdownValue?: filterHeaderType[];
  setSelectedDropdownValue?: (value: filterHeaderType[]) => void;
  /** Current value for date-based fieldTypes. */
  value?: Date | [Date | null, Date | null] | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onChange: (updatedItems: any) => void;
  /** Set by search logic — true when the category heading itself matches the search term. */
  matchCategoryName?: boolean;
  isExpanded?: boolean;
  fieldType?: 'text' | 'date' | 'dateRange' | 'dateTime' | 'dropdown';
}

/** Preset radio-button filter option shown in the "Quick Filters" accordion. */
export interface QuickFilterType {
  id: number;
  /** Unique value used as the RadioGroup value (matched against selectedQuickFilter). */
  value: string;
  label: string;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

/**
 * Normalized filter payload passed to `onApplyFilters`.
 * Keys are camelCased category names (via `normalizeCategoryName`),
 * values are arrays of selected labels, ISO date strings, or null.
 */
type AppliedFilters = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
};

/** Shape of a user-saved filter preset stored in component-local state. */
interface SavedFilter {
  id: number;
  name: string;
  filters: {
    /** Snapshot of each category's checked labels and/or date value at save time. */
    categories: {
      name: string;
      items?: string[];
      value?: Date | [Date | null, Date | null] | null;
    }[];
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function FiltersTabPanel(props: TabPanelProps & { compactTypography?: boolean }) {
  const { children, value, index, compactTypography = false, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ px: 0, py: compactTypography ? 1 : 2 }}>{children}</Box>}
    </div>
  );
}

function filterTabsIndex(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

function sortAlphabetically(items: filterHeaderType[]) {
  return [...items].sort((a, b) => a.label.localeCompare(b.label));
}

/** Converts a display name like "Ticket Type" → "ticketType" for use as an AppliedFilters key. */
function normalizeCategoryName(categoryName: string): string {
  return categoryName
    .replace(/\s+/g, '')
    .replace(/^./, (str) => str.toLowerCase());
}

/**
 * Snapshots the current checked/date state of all categories into a
 * portable format suitable for SavedFilter persistence.
 * Used by handleSaveFilter, handleApplyViewedFilter, and handleSaveEditedFilters.
 */
function serializeFilterCategories(filterCategories: FilterCategoryMapping[]): SavedFilter['filters'] {
  return {
    categories: filterCategories.reduce<SavedFilter['filters']['categories']>((acc, curr) => {
      const checkedItems = curr?.items
        ?.filter((item) => item.checked)
        .map((item) => item.label);

      if ((checkedItems && checkedItems.length > 0) || curr.value !== null) {
        acc.push({
          name: curr.name,
          items: checkedItems,
          value: (() => {
            if (curr.fieldType === 'date' || curr.fieldType === 'dateTime') {
              return curr.value ? curr.value : null;
            }
            if (curr.fieldType === 'dateRange') {
              const validRange = Array.isArray(curr.value)
                ? curr.value
                : [null, null] as [null, null];
              return validRange.map((date) => (date ? date : null)) as [Date | null, Date | null];
            }
            return curr.value ?? null;
          })(),
        });
      }
      return acc;
    }, []),
  };
}

/**
 * Resets all categories to unchecked/null and returns the cleared filters object.
 */
function clearAllCategories(
  filterCategories: FilterCategoryMapping[],
): { updatedCategories: FilterCategoryMapping[]; clearedFilters: AppliedFilters } {
  const clearedFilters: AppliedFilters = {};

  const updatedCategories = filterCategories.map((category) => {
    const normalizedKey = normalizeCategoryName(category.name);

    if (
      Array.isArray(category?.items) &&
      category.items.length > 0 &&
      category.fieldType !== 'dropdown'
    ) {
      const uncheckedItems = category.items.map((item) => ({ ...item, checked: false }));
      const sortedUncheckedItems = sortAlphabetically(uncheckedItems);
      category.onChange(sortedUncheckedItems);
      clearedFilters[normalizedKey] = [];
      return { ...category, items: sortedUncheckedItems };
    }

    if (category.fieldType === 'date' || category.fieldType === 'dateTime') {
      category.onChange(null);
      clearedFilters[normalizedKey] = null;
      return { ...category, value: null };
    }

    if (category.fieldType === 'dateRange') {
      const dateRange: [null, null] = [null, null];
      category.onChange(dateRange);
      clearedFilters[normalizedKey] = dateRange;
      return { ...category, value: dateRange as [Date | null, Date | null] };
    }

    if (
      Array.isArray(category?.items) &&
      category.items.length > 0 &&
      category.fieldType === 'dropdown'
    ) {
      category?.setSelectedDropdownValue?.([]);
      const uncheckedItems = category.items.map((item) => ({ ...item, checked: false }));
      const sortedItems = uncheckedItems.sort((a, b) =>
        a.checked === b.checked ? 0 : a.checked ? -1 : 1
      );
      category.onChange(sortedItems);
      clearedFilters[normalizedKey] = [];
      return { ...category, items: sortedItems };
    }

    return category;
  });

  return { updatedCategories, clearedFilters };
}

// ---------------------------------------------------------------------------
// Shared sub-components
// ---------------------------------------------------------------------------

// ── Shared MUI Overrides ──────────────────────────────────────────────────

const expandIconButton = (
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
);

const accordionRootSx = {
  '&.MuiAccordion-root': {
    border: 'none',
    boxShadow: 'none',
    marginBottom: '0px',
  },
  '&.MuiAccordion-root:before': {
    display: 'none',
  },
};

const accordionSummarySx = {
  px: '8px !important',
  height: '30px',
  '&.MuiAccordionSummary-root.Mui-expanded': {
    minHeight: '48px',
  },
};

const accordionDetailsSx = {
  px: '0px !important',
  '&.MuiAccordionDetails-root': {
    borderTop: 'none',
    padding: '0px 16px',
  },
};

// ── Atomic UI Pieces ──────────────────────────────────────────────────────

interface FilterItemRowProps {
  item: filterHeaderType;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

/** Single checkbox row with optional count badge, reused in every accordion body. */
function FilterItemRow({ item, onChange }: FilterItemRowProps) {
  return (
    <Stack
      key={item.id}
      sx={{ position: 'relative', width: '100%' }}
    >
      <FormControlLabel
        control={<Checkbox checked={item.checked} onChange={onChange} />}
        label={
          <Typography
            variant="subtitle2"
            sx={{ color: item.checked ? 'primary.main' : 'text.primary' }}
          >
            {item.label}
          </Typography>
        }
        sx={{
          backgroundColor: item.checked ? 'primary.lightest' : 'transparent',
          marginRight: 0,
          paddingRight: item.count != null ? '58px' : '8px',
          borderRadius: '4px',
          height: '32px',
        }}
      />
      {item.count != null && (
        <Stack sx={{ position: 'absolute', right: '8px', top: '5px' }}>
          <Chip
            label={
              <Typography
                variant="caption"
                sx={{ color: 'primary.main', fontSize: '12px' }}
              >
                {formatNumber(item.count ?? 0)}
              </Typography>
            }
            variant="outlined"
            sx={{
              backgroundColor: 'common.white',
              height: '24px',
              minWidth: '42px',
              borderColor: 'primary.main',
              color: 'primary.main',
              '& .MuiChip-label': {
                px: 1,
              },
            }}
          />
        </Stack>
      )}
    </Stack>
  );
}

interface QuickFilterAccordionProps {
  expanded: boolean;
  onToggle: () => void;
  quickFilterLabels: QuickFilterType[];
  filteredQuickFilterLabels: QuickFilterType[];
  searchTerm: string;
  selectedQuickFilter: string;
  onQuickFilterChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

/** Radio-button preset accordion rendered at the top of the Filters tab. */
function QuickFilterAccordion({
  expanded,
  onToggle,
  quickFilterLabels,
  filteredQuickFilterLabels,
  searchTerm,
  selectedQuickFilter,
  onQuickFilterChange,
}: QuickFilterAccordionProps) {
  return (
    <Accordion
      expanded={expanded}
      onChange={onToggle}
      className="FilterAccordian"
    >
      <AccordionSummary
        sx={{ px: '8px !important' }}
        expandIcon={expandIconButton}
      >
        <Typography color="primary" variant="button">
          Quick Filters
        </Typography>
      </AccordionSummary>
      <AccordionDetails sx={{ px: '0px !important' }}>
        <RadioGroup value={selectedQuickFilter} onChange={onQuickFilterChange}>
          {(searchTerm ? filteredQuickFilterLabels : quickFilterLabels).map(
            ({ value, label }) => (
              <FormControlLabel
                key={value}
                value={value}
                control={<Radio />}
                label={
                  <Typography
                    variant="subtitle2"
                    color={selectedQuickFilter === value ? 'primary' : 'text.primary'}
                  >
                    {label}
                  </Typography>
                }
                sx={{
                  backgroundColor:
                    selectedQuickFilter === value ? 'primary.lightest' : 'transparent',
                  borderRadius: '4px',
                  height: '32px',
                  pl: 1,
                  pr: 1,
                  mr: 0,
                }}
              />
            )
          )}
        </RadioGroup>
      </AccordionDetails>
    </Accordion>
  );
}

interface CategoryAccordionProps {
  category: FilterCategoryMapping;
  index: number;
  isShowMore: boolean;
  onToggle: () => void;
  onMasterCheckboxChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onItemChange: (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSeeMore: (event: React.MouseEvent<HTMLElement>) => void;
  searchTerm: string;
}

/**
 * Expandable accordion for a single checkbox-based filter category.
 * Features a tri-state master checkbox (all/some/none) in the header
 * and a "Show more/less" toggle when items exceed 5.
 */
function CategoryAccordion({
  category,
  index,
  isShowMore,
  onToggle,
  onMasterCheckboxChange,
  onItemChange,
  onSeeMore,
  searchTerm,
}: CategoryAccordionProps) {
  const items = category?.items ?? [];
  if (!category?.matchCategoryName && items.length === 0) return null;

  return (
    <Accordion
      key={index}
      expanded={category?.isExpanded}
      onChange={onToggle}
      sx={accordionRootSx}
    >
      <AccordionSummary sx={accordionSummarySx} expandIcon={expandIconButton}>
        <FormControlLabel
          control={
            <Checkbox
              checked={items.length > 0 && (items.every((item) => item.checked) ?? false)}
              indeterminate={
                items.length > 0 &&
                items.some((item) => item.checked) &&
                !items.every((item) => item.checked)
              }
              onChange={onMasterCheckboxChange}
            />
          }
          label={
            <Typography
              color={items.some((item) => item.checked) ? 'primary.main' : 'text.primary'}
              variant="button"
            >
              {category.name}
            </Typography>
          }
        />
      </AccordionSummary>
      <AccordionDetails sx={accordionDetailsSx}>
        <Stack gap={1}>
          <Stack
            gap={0.5}
            sx={{
              overflowY: isShowMore ? 'auto' : 'hidden',
              maxHeight: isShowMore ? 'none' : '228px',
            }}
            pl={1}
          >
            {items
              .slice(0, isShowMore ? items.length : 5)
              .map((item) => (
                <FilterItemRow
                  key={item.id}
                  item={item}
                  onChange={onItemChange(item.id)}
                />
              ))}
          </Stack>
          {!searchTerm && items.length > 5 && (
            <Link sx={{ cursor: 'pointer', px: 1 }} onClick={onSeeMore}>
              <Typography variant="body2" color="text.secondary">
                {isShowMore ? 'Show less' : 'Show more'}
              </Typography>
            </Link>
          )}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}

interface ViewCategoryAccordionProps {
  category: FilterCategoryMapping;
  savedCategory: { name: string; items?: string[] };
  index: number;
  isShowMore: boolean;
  searchTerm: string;
  onToggle: () => void;
  onMasterCheckboxChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onItemChange: (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSeeMore: (event: React.MouseEvent<HTMLElement>) => void;
}

/**
 * Read-only variant of CategoryAccordion used in "View saved filter" mode.
 * Only displays items that exist in the saved filter snapshot, while still
 * allowing temporary check/uncheck before the user applies.
 */
function ViewCategoryAccordion({
  category,
  savedCategory,
  index,
  isShowMore,
  searchTerm,
  onToggle,
  onMasterCheckboxChange,
  onItemChange,
  onSeeMore,
}: ViewCategoryAccordionProps) {
  const allItemsChecked = savedCategory.items?.every((label) =>
    category.items?.some((item) => item.label === label && item.checked)
  );
  const someItemsChecked = savedCategory.items?.some((label) =>
    category.items?.some((item) => item.label === label && item.checked)
  );

  return (
    <Accordion
      key={index}
      expanded={category?.isExpanded || !!searchTerm}
      onChange={onToggle}
      sx={accordionRootSx}
    >
      <AccordionSummary sx={accordionSummarySx} expandIcon={expandIconButton}>
        <FormControlLabel
          control={
            <Checkbox
              checked={allItemsChecked}
              indeterminate={someItemsChecked && !allItemsChecked}
              onChange={onMasterCheckboxChange}
            />
          }
          label={
            <Typography
              color={someItemsChecked ? 'primary.main' : 'text.primary'}
              variant="button"
            >
              {category.name}
            </Typography>
          }
        />
      </AccordionSummary>
      <AccordionDetails sx={accordionDetailsSx}>
        <Stack gap={1}>
          <Stack
            gap={0.5}
            sx={{
              overflowY: isShowMore ? 'auto' : 'hidden',
              maxHeight: isShowMore ? 'none' : '228px',
            }}
            pl={1}
          >
            {(category?.items ?? [])
              .filter((item) => {
                const isIncluded = savedCategory?.items?.includes(item.label);
                const matchesSearch =
                  !searchTerm || item.label.toLowerCase().includes(searchTerm.toLowerCase());
                return isIncluded && matchesSearch;
              })
              .slice(0, isShowMore ? category?.items?.length : 5)
              .map((item) => (
                <FilterItemRow
                  key={item.id}
                  item={item}
                  onChange={onItemChange(item.id)}
                />
              ))}
          </Stack>
          {!searchTerm && (savedCategory?.items?.length ?? 0) > 5 && (
            <Link sx={{ cursor: 'pointer', px: 1 }} onClick={onSeeMore}>
              <Typography variant="body2" color="text.secondary">
                {isShowMore ? 'Show less' : 'Show more'}
              </Typography>
            </Link>
          )}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
}

interface DateFieldsRendererProps {
  categories: FilterCategoryMapping[];
  searchTerm: string;
  onDateFieldChange: (category: FilterCategoryMapping) => (date: Date | Dayjs | [Date | null, Date | null] | null) => void;
  onDropdownItemChange: (
    category: FilterCategoryMapping
  ) => (event: React.SyntheticEvent, newValue: filterHeaderType[]) => void;
  /** In "view" mode, only show date fields that have a value */
  viewMode?: boolean;
}

/**
 * Renders date, dateTime, dateRange, and dropdown field-type categories.
 * Iterates over all categories and skips those without a matching fieldType.
 * In `viewMode`, date fields without a value are hidden.
 */
function DateFieldsRenderer({
  categories,
  searchTerm,
  onDateFieldChange,
  onDropdownItemChange,
  viewMode = false,
}: DateFieldsRendererProps) {
  return (
    <>
      {categories.map((category, index) => {
        const categoryMatchesSearch =
          !searchTerm || category.name.toLowerCase().includes(searchTerm.toLowerCase());
        if (!categoryMatchesSearch) return null;

        if (category.fieldType === 'dateRange') {
          if (viewMode && !(Array.isArray(category?.value) && (category.value[0] !== null || category.value[1] !== null))) {
            return null;
          }
          if (!Array.isArray(category.value) && !viewMode) return null;
          return (
            <LocalizationProvider key={index} dateAdapter={AdapterDayjs}>
              <DateRangePicker
                slots={{ field: SingleInputDateRangeField }}
                value={Array.isArray(category.value) ? category.value : [category.value || null, null]}
                onChange={onDateFieldChange(category)}
                slotProps={{
                  textField: {
                    label: category.name,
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

        if (category.fieldType === 'date') {
          if (viewMode && !category?.value) return null;
          return (
            <LocalizationProvider key={index} dateAdapter={AdapterDayjs}>
              <DatePicker
                className="no-label-date-field"
                sx={{ width: '100%' }}
                value={Array.isArray(category?.value) ? null : category?.value}
                onChange={onDateFieldChange(category)}
                slotProps={{
                  textField: {
                    label: category.name,
                    placeholder: category.name,
                    variant: 'outlined',
                  },
                }}
              />
            </LocalizationProvider>
          );
        }

        if (category.fieldType === 'dateTime') {
          if (viewMode && !category?.value) return null;
          return (
            <LocalizationProvider key={index} dateAdapter={AdapterDayjs}>
              <DateTimePicker
                value={Array.isArray(category?.value) ? null : category?.value}
                onChange={onDateFieldChange(category)}
                slotProps={{
                  textField: {
                    label: category.name,
                    placeholder: category.name,
                    variant: 'outlined',
                  },
                }}
              />
            </LocalizationProvider>
          );
        }

        if (category.fieldType === 'dropdown' && !viewMode) {
          return (
            <Autocomplete
              multiple
              key={category.name}
              options={category?.items?.filter((item) => !item.checked) ?? []}
              getOptionLabel={(option: filterHeaderType) => option.label}
              value={category?.selectedDropdownValue}
              onChange={onDropdownItemChange(category)}
              filterSelectedOptions
              renderTags={(tagValue) =>
                tagValue.map((option, tagIndex) => (
                  <Chip
                    key={option.id ?? tagIndex}
                    label={option.label}
                    onDelete={() => {
                      const updatedValue = category?.selectedDropdownValue?.filter(
                        (val) => val.label !== option.label
                      );
                      onDropdownItemChange(category)(null as unknown as React.SyntheticEvent, updatedValue || []);
                    }}
                    sx={{
                      backgroundColor: 'primary.light',
                      color: 'primary.main',
                      borderRadius: '12px',
                      '& .MuiChip-deleteIcon': {
                        color: 'primary.main',
                        fontSize: '20px',
                      },
                      height: '25px',
                    }}
                  />
                ))
              }
              filterOptions={(options, { inputValue }) =>
                options.filter(
                  (option) =>
                    option.label.toLowerCase().includes(inputValue.toLowerCase()) &&
                    !category?.selectedDropdownValue?.some(
                      (selected) => selected.label === option.label
                    )
                )
              }
              renderInput={(params) => (
                <TextField {...params} fullWidth label={category.name} variant="outlined" />
              )}
            />
          );
        }

        return null;
      })}
    </>
  );
}

interface SearchInputProps {
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onClear: () => void;
  compactTypography?: boolean;
  placeholder?: string;
}

/** Full-width search field for filtering category names and item labels in real time. */
function SearchInput({
  value,
  onChange,
  onClear,
  compactTypography = false,
  placeholder = 'Search in filters',
}: SearchInputProps) {
  const theme = useTheme();

  return (
    <OutlinedInput
      sx={
        compactTypography
          ? getExecutiveAdvancedFiltersSearchInputSx(theme)
          : { width: '100%', maxWidth: '100%', minWidth: { xs: 0, md: '285px' } }
      }
      fullWidth
      inputProps={{ sx: compactTypography ? undefined : { py: 1.375, ml: '4px' } }}
      placeholder={placeholder}
      startAdornment={
        <InputAdornment position="start">
          <FontAwesomeIcon icon={faMagnifyingGlass} color="palette.neutral[500]" />
        </InputAdornment>
      }
      endAdornment={
        <InputAdornment position="end">
          {value && (
            <FontAwesomeIcon
              icon={faXmark}
              style={{ cursor: 'pointer' }}
              onClick={onClear}
            />
          )}
        </InputAdornment>
      }
      value={value}
      onChange={onChange}
    />
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

/** Imperative handle exposed to parents via `ref` for programmatic filter control. */
export interface AdvancedFiltersPanelRef {
  /** Unchecks every category, clears dates, resets quick-filter selection, and fires onApplyFilters with empty state. */
  handleClearAll: () => void;
  /** Switches back to the Filters tab and exits edit/view mode. */
  resetTabValue: () => void;
}

interface AdvancedFiltersPanelProps {
  /** Whether the panel is visible (only meaningful for backdrop mode). */
  open: boolean;
  onClose: () => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onApplyFilters: (filters: any) => void;
  /** Category definitions — the panel renders controls from this array. */
  filterCategories: FilterCategoryMapping[];
  /** Callback when the user selects "Dock to left" from the overflow menu. */
  onDockChange: (isDockedToLeft: boolean) => void;
  quickFilterLabels?: QuickFilterType[];
  /** Optional parent-level date change handler (fired alongside internal updates). */
  handleDateChange?: (
    categoryName: string
  ) => (date: Date | [Date | null, Date | null] | null) => void;
  /** Current applied filter state — merged into outgoing filter payloads. */
  appliedFilters: AppliedFilters;
  /** When true, renders as an inline sidebar; when false, renders as a slide-in Backdrop overlay. */
  isDrawer?: boolean;
  /** Executive dashboard compact typography and control sizing. */
  compactTypography?: boolean;
}

/**
 * Multi-mode advanced filter panel.
 * Provides a tabbed UI (Filters / Saved) with three internal view states
 * (default, edit, view) and two rendering wrappers (drawer, backdrop).
 *
 * @see {@link AdvancedFiltersPanelRef} for the imperative API
 */
const AdvancedFiltersPanel = forwardRef<AdvancedFiltersPanelRef, AdvancedFiltersPanelProps>(
  (
    {
      open,
      onClose,
      onApplyFilters,
      filterCategories,
      onDockChange,
      quickFilterLabels,
      handleDateChange,
      appliedFilters,
      isDrawer = false,
      compactTypography = false,
    },
    ref
  ) => {
    const theme = useTheme();
    const { showSnackbar } = useUI();

    // ── State & Refs ──────────────────────────────────────────────────
    const [initialFilterTabvalue, setInitialFilterTabvalue] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [savedSearchTerm, setSavedSearchTerm] = useState('');
    const [isFilterMenuInputValue, setFilterMenuInputValue] = useState<string | null>('');
    const [selectedQuickFilter, setSelectedQuickFilter] = useState('');
    const [isShowMore, setShowMore] = useState<Record<number, boolean>>({});
    const [filteredCategoryData, setFilteredCategoryData] = useState<FilterCategoryMapping[]>([]);
    const [filteredQuickFilterLabels, setFilteredQuickFilterLabels] = useState<QuickFilterType[]>([]);
    const [showQuickFilterAccordion, setShowQuickFilterAccordion] = useState(
      (quickFilterLabels?.length ?? 0) > 0
    );
    const [selectedFilter, setSelectedFilter] = useState<{ id: number; name: string } | null>(null);
    const [customMenuOpen, setCustomMenuOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [isView, setIsView] = useState(false);
    const [isExpanded, setIsExpanded] = useState(true);
    const [isQuickFilterExpanded, setIsQuickFilterExpanded] = useState(true);
    const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([]);

    const queryRef = useRef<HTMLInputElement | null>(null);

    const savedFilter = savedFilters.find((f) => f.id === selectedFilter?.id);

    // Sync local category data with prop changes when the user isn't mid-search,
    // so parent-driven updates (e.g., new items fetched) are reflected immediately.
    useEffect(() => {
      if (!searchTerm) {
        setFilteredCategoryData(filterCategories);
      }
    }, [filterCategories, searchTerm]);

    // ── Event Handlers ────────────────────────────────────────────────

    const handleSearchChange = useCallback(
      (event: ChangeEvent<HTMLInputElement>) => {
        const term = event.target.value.toLowerCase();
        setSearchTerm(term);

        const filteredLabels =
          quickFilterLabels?.filter((label) => label.label.toLowerCase().includes(term)) || [];
        setFilteredQuickFilterLabels(filteredLabels);

        const matchQuickFilter = (label: string) => label.toLowerCase().includes(term);
        const matchQuickFilterAccordion =
          matchQuickFilter('Quick filter') || filteredLabels.length > 0;
        setShowQuickFilterAccordion(matchQuickFilterAccordion);

        const filteredData = filterCategories.map((category) => {
          const matchCategoryName = category.name.toLowerCase().includes(term);
          if (category.items) {
            const filteredItems = category.items.filter((item) =>
              item.label.toLowerCase().includes(term)
            );
            return { ...category, items: filteredItems, matchCategoryName };
          }
          return { ...category, matchCategoryName };
        });
        setFilteredCategoryData(filteredData);
      },
      [filterCategories, quickFilterLabels]
    );

    const handleSavedSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
      setSavedSearchTerm(event.target.value.toLowerCase());
    };

    const filteredSavedFilters = savedFilters.filter((sf) =>
      sf.name.toLowerCase().includes(savedSearchTerm.toLowerCase())
    );

    const applyFilters = useCallback(
      (filters: AppliedFilters) => {
        onApplyFilters(filters);
      },
      [onApplyFilters]
    );

    const applyFiltersImmediately = useCallback(
      (updatedItems: filterHeaderType[], categoryName: string) => {
        const selectedFilters = { ...appliedFilters };
        filterCategories.forEach((curr) => {
          const normalizedKey = normalizeCategoryName(curr.name);
          if (curr.name === categoryName) {
            selectedFilters[normalizedKey] = updatedItems
              .filter((item) => item.checked)
              .map((item) => item.label);
          }
        });
        applyFilters({ ...appliedFilters, ...selectedFilters });
      },
      [appliedFilters, filterCategories, applyFilters]
    );

    const applyFiltersImmediatelyDate = useCallback(
      (date: [Date | null, Date | null] | Date | null, categoryName: string) => {
        const selectedFilters = { ...appliedFilters };
        filterCategories.forEach((curr) => {
          const normalizedKey = normalizeCategoryName(curr.name);
          if (curr.name === categoryName) {
            if (Array.isArray(date)) {
              const [startDate, endDate] = date;
              selectedFilters[normalizedKey] =
                startDate && endDate
                  ? [startDate.toISOString(), endDate.toISOString()]
                  : [];
            } else {
              selectedFilters[normalizedKey] = date ? [date.toISOString()] : [];
            }
          }
        });
        applyFilters({ ...appliedFilters, ...selectedFilters });
      },
      [appliedFilters, filterCategories, applyFilters]
    );

    const handleMasterCheckboxChangeForView =
      (category: FilterCategoryMapping, savedItems: string[]) =>
      (event: React.ChangeEvent<HTMLInputElement>) => {
        const isChecked = event.target.checked;
        const updatedItems = (category?.items ?? []).map((item) => {
          const shouldBeChecked = savedItems.includes(item.label);
          return { ...item, checked: shouldBeChecked ? isChecked : item.checked };
        });

        const updatedFilteredCategoryList = filterCategories.map((cat) =>
          cat.name === category.name ? { ...cat, items: updatedItems } : cat
        );
        setFilteredCategoryData(updatedFilteredCategoryList);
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
        if (!category.items) return;

        const checked = event.target.checked;
        const updatedItems = category.items.map((item) =>
          item.id === id ? { ...item, checked } : item
        );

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

    const handleDateFieldChange =
      (category: FilterCategoryMapping) =>
      (date: Date | Dayjs | [Date | null, Date | null] | null) => {
        if (handleDateChange) {
          if (Array.isArray(date)) {
            handleDateChange(category.name)(date as [Date | null, Date | null]);
          } else {
            // MUI DatePicker emits a Dayjs instance; convert to native Date for the parent callback
            const dateValue =
              date && typeof date === 'object' && 'toDate' in date
                ? (date as Dayjs).toDate()
                : (date as Date | null);
            handleDateChange(category.name)(dateValue);
          }
        }

        if (
          category.fieldType === 'date' ||
          category.fieldType === 'dateTime'
        ) {
          setSelectedQuickFilter('');
          category.onChange(date as Date | null);
          applyFiltersImmediatelyDate(date as Date | null, category.name);
        } else if (category.fieldType === 'dateRange') {
          setSelectedQuickFilter('');
          category.onChange(date as [Date | null, Date | null]);
          applyFiltersImmediatelyDate(date as [Date | null, Date | null], category.name);
        }
      };

    const handleDropdownItemChange =
      (category: FilterCategoryMapping) =>
      (_event: React.SyntheticEvent, newValue: filterHeaderType[]) => {
        const updatedItems = category.items?.map((item) => ({
          ...item,
          checked: newValue.some((newItem) => newItem.label === item.label),
        }));

        setSelectedQuickFilter('');
        category.onChange(updatedItems as filterHeaderType[]);
        category?.setSelectedDropdownValue?.(newValue);
        applyFiltersImmediately(updatedItems as filterHeaderType[], category.name);
      };

    const handleClearAll = useCallback(() => {
      const { updatedCategories, clearedFilters } = clearAllCategories(filterCategories);
      setSelectedQuickFilter('');
      setSearchTerm('');
      setShowQuickFilterAccordion((quickFilterLabels?.length ?? 0) > 0);
      onApplyFilters({ ...clearedFilters });
      setFilteredCategoryData(updatedCategories);
    }, [filterCategories, quickFilterLabels, onApplyFilters]);

    useImperativeHandle(ref, () => ({
      handleClearAll,
      resetTabValue() {
        setInitialFilterTabvalue(0);
        setIsView(false);
        setIsEdit(false);
      },
    }));

    const handleApplyFilters = () => {
      const selectedFilters = filterCategories.reduce(
        (acc, curr) => {
          const normalizedKey = normalizeCategoryName(curr.name);

          if (curr.fieldType === 'date' && curr.value !== null) {
            if (curr.value instanceof Date) {
              acc[normalizedKey] = [curr.value.toISOString()];
            }
          } else if (curr.fieldType === 'dateRange' && curr.value !== null) {
            if (Array.isArray(curr.value)) {
              const [startDate, endDate] = curr.value;
              acc[normalizedKey] = [startDate, endDate]
                .filter(Boolean)
                .map((date) => date?.toISOString() ?? '');
            }
          } else if (curr.fieldType === 'dateTime' && curr.value !== null) {
            if (curr.value instanceof Date) {
              acc[normalizedKey] = [curr.value.toISOString()];
            }
          } else if (curr.fieldType === 'dropdown') {
            const selectedDropdownValues =
              curr?.items?.filter((item) => item.checked).map((item) => item.label) || [];
            acc[normalizedKey] = selectedDropdownValues;
            curr?.setSelectedDropdownValue?.(curr.items?.filter((item) => item.checked) ?? []);
          } else {
            acc[normalizedKey] =
              curr?.items?.filter((item) => item.checked).map((item) => item.label) ?? [];
          }
          return acc;
        },
        { ...appliedFilters } as AppliedFilters
      );

      onApplyFilters({ ...appliedFilters, ...selectedFilters });
      onClose();
    };

    const handleSeeMoreClick = (categoryIndex: number) => (_event: React.MouseEvent<HTMLElement>) => {
      setShowMore((prevState) => ({
        ...prevState,
        [categoryIndex]: !prevState[categoryIndex],
      }));
    };

    const handleFilterTabsChange = (_event: SyntheticEvent, newValue: number) => {
      setInitialFilterTabvalue(newValue);
      setShowMore({});
    };

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
      setFilterMenuInputValue(event.target.value);
    };

    const handleDeleteFilter = (filterId: number) => {
      setSavedFilters((prevFilters) => prevFilters.filter((filter) => filter.id !== filterId));
      setIsView(false);
      setIsEdit(false);
      setInitialFilterTabvalue(0);
      handleClearAll();
    };

    const handleCloneFilter = (filterToClone: SavedFilter) => {
      const clonedFilter: SavedFilter = {
        ...filterToClone,
        id: Date.now(),
        name: `${filterToClone.name}-copy`,
      };
      setSavedFilters((prev) => [...prev, clonedFilter]);
    };

    const clearSearch = () => {
      setSearchTerm('');
      setShowQuickFilterAccordion((quickFilterLabels?.length ?? 0) > 0);
      setFilteredCategoryData(filterCategories);
    };

    const handleEditClicked = () => {
      setIsEdit(true);
      setIsView(false);
      setShowMore({});
      clearSearch();
      setInitialFilterTabvalue(0);
      if (selectedFilter) {
        const filterToApply = savedFilters.find((f) => f.id === selectedFilter.id);
        if (filterToApply) applySavedFilter(filterToApply.filters);
      }
    };

    const handleViewClicked = () => {
      setIsEdit(false);
      setIsView(true);
      setShowMore({});
      clearSearch();
      setInitialFilterTabvalue(0);
      if (selectedFilter) {
        const filterToApply = savedFilters.find((f) => f.id === selectedFilter.id);
        if (filterToApply) applySavedFilter(filterToApply.filters);
      }
    };

    const handleIconClick = () => {
      handleSaveFilter();
      setCustomMenuOpen(true);
      setInitialFilterTabvalue(1);
      // Brief delay before closing so the CustomMenuButton can finish its open animation
      setTimeout(() => {
        setCustomMenuOpen(false);
      }, 500);
    };

    const handleSaveFilter = () => {
      if (!isFilterMenuInputValue) return;

      const newFilter: SavedFilter = {
        id: Date.now(),
        name: isFilterMenuInputValue,
        filters: serializeFilterCategories(filterCategories),
      };
      setSavedFilters((prev) => [...prev, newFilter]);
      setFilterMenuInputValue('');
    };

    const handleApplyViewedFilter = () => {
      const currentFilters = serializeFilterCategories(filterCategories);
      applySavedFilter(currentFilters);
      setIsView(false);
      clearSearch();
      setInitialFilterTabvalue(0);
      onClose();
    };

    const handleSaveEditedFilters = () => {
      if (!selectedFilter) return;
      const filterIndex = savedFilters.findIndex((f) => f.id === selectedFilter.id);
      if (filterIndex === -1) return;

      const updatedFilters: SavedFilter = {
        ...savedFilters[filterIndex],
        name: selectedFilter.name,
        filters: serializeFilterCategories(filterCategories),
      };

      const updatedSavedFilters = [...savedFilters];
      updatedSavedFilters[filterIndex] = updatedFilters;
      setSavedFilters(updatedSavedFilters);
      applySavedFilter(updatedFilters.filters);

      setIsEdit(false);
      clearSearch();
      setInitialFilterTabvalue(0);
      onClose();
      showSnackbar('success', 'Filter updated successfully.');
    };

    const handleApplySavedFilter = () => {
      if (selectedFilter) {
        const filterToApply = savedFilters.find((f) => f.id === selectedFilter.id);
        if (filterToApply) applySavedFilter(filterToApply.filters);
      }
      onClose();
      setInitialFilterTabvalue(0);
    };

    /** Restores checkbox/date state from a saved filter snapshot and fires onApplyFilters. */
    const applySavedFilter = (filters: SavedFilter['filters']) => {
      const { categories = [] } = filters;
      const selectedCategories: AppliedFilters = {};

      if (categories.length > 0) {
        const updatedCategories = filterCategories.map((category) => {
          const matchingCategory = categories.find(
            (saved) => normalizeCategoryName(saved.name) === normalizeCategoryName(category.name)
          );

          if (matchingCategory) {
            if (
              Array.isArray(category?.items) &&
              category.items.length > 0 &&
              category.fieldType !== 'dropdown'
            ) {
              const updatedItems = category.items.map((item) => ({
                ...item,
                checked: matchingCategory.items?.includes(item.label) ?? false,
              }));
              // Float checked items to the top so the user sees active selections first
              const sortedItems = updatedItems.sort((a, b) =>
                a.checked === b.checked ? 0 : a.checked ? -1 : 1
              );
              const normalizedKey = normalizeCategoryName(category.name);
              selectedCategories[normalizedKey] =
                sortedItems.filter((item) => item.checked).map((item) => item.label);
              category.onChange(sortedItems);
              return { ...category, items: sortedItems };
            }

            if (
              category.fieldType === 'dropdown' &&
              Array.isArray(category?.items) &&
              category.items.length > 0
            ) {
              const updatedItems = category.items.map((item) => ({
                ...item,
                checked: matchingCategory.items?.includes(item.label) ?? false,
              }));
              const sortedItems = updatedItems.sort((a, b) =>
                a.checked === b.checked ? 0 : a.checked ? -1 : 1
              );
              category?.setSelectedDropdownValue?.(sortedItems.filter((item) => item.checked));
              const normalizedKey = normalizeCategoryName(category.name);
              selectedCategories[normalizedKey] =
                sortedItems.filter((item) => item.checked).map((item) => item.label);
              category.onChange(sortedItems);
              return { ...category, items: sortedItems };
            }

            if (
              category.fieldType === 'date' ||
              category.fieldType === 'dateRange' ||
              category.fieldType === 'dateTime'
            ) {
              const dateValue = matchingCategory?.value ?? null;
              const normalizedKey = normalizeCategoryName(category.name);

              if (category.fieldType === 'date' || category.fieldType === 'dateTime') {
                selectedCategories[normalizedKey] =
                  dateValue && dateValue instanceof Date ? [dateValue.toISOString()] : [];
              } else if (category.fieldType === 'dateRange') {
                selectedCategories[normalizedKey] = Array.isArray(dateValue)
                  ? dateValue.map((d) => (d && d instanceof Date ? d.toISOString() : null)) as [string | null, string | null]
                  : [null, null];
              }
              category.onChange(dateValue);
              return { ...category, value: dateValue };
            }
          } else {
            if (Array.isArray(category?.items) && category.items.length > 0) {
              const uncheckedItems = category.items.map((item) => ({ ...item, checked: false }));
              category.onChange(uncheckedItems);
              return { ...category, items: uncheckedItems };
            }
          }

          return category;
        });

        setFilteredCategoryData(updatedCategories);
      }

      onApplyFilters({ ...selectedCategories });
    };

    const handleClear = () => {
      if (selectedFilter) {
        setSelectedFilter(null);
        handleClearAll();
      }
    };

    const handleQuickFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setSelectedQuickFilter(event.target.value);
      const { updatedCategories, clearedFilters } = clearAllCategories(filterCategories);
      onApplyFilters({ ...clearedFilters });
      setFilteredCategoryData(updatedCategories);
    };

    const handleCategoryToggle = (categoryName: string) => {
      const updated = filterCategories.map((cat) =>
        cat.name === categoryName ? { ...cat, isExpanded: !cat.isExpanded } : cat
      );
      setFilteredCategoryData(updated);
    };

    const handleExpandAll = () => {
      setIsExpanded(true);
      setIsQuickFilterExpanded(true);
      const updated = filterCategories.map((cat) => ({ ...cat, isExpanded: true }));
      setFilteredCategoryData(updated);
    };

    const handleCollapseAll = () => {
      setIsExpanded(false);
      setIsQuickFilterExpanded(false);
      const updated = filterCategories.map((cat) => ({ ...cat, isExpanded: false }));
      setFilteredCategoryData(updated);
    };

    const handleCloseView = () => {
      setIsView(false);
      clearSearch();
      setInitialFilterTabvalue(1);
    };

    // ── Derived Data ────────────────────────────────────────────────
    const visibleCategories = searchTerm ? filteredCategoryData : filterCategories;
    const checkboxCategories = visibleCategories.filter(
      (c) =>
        c.fieldType !== 'date' &&
        c.fieldType !== 'dateRange' &&
        c.fieldType !== 'dateTime' &&
        c.fieldType !== 'dropdown'
    );

    // Scrollbar height varies by mode to account for different header/footer chrome heights
    const scrollbarHeight = isDrawer
      ? isEdit
        ? 'calc(100dvh - 349px)'
        : isView
          ? 'calc(100dvh - 327px)'
          : 'calc(100dvh - 290px)'
      : isEdit
        ? 'calc(100dvh - 268px)'
        : isView
          ? 'calc(100dvh - 247px)'
          : 'calc(100dvh - 190px)';

    const panelCardSx: SxProps<Theme> = compactTypography
      ? ([{ height: '100%' }, dashboardElevatedCardSx, getExecutiveAdvancedFiltersPanelSx(theme)] as SxProps<Theme>)
      : { height: '100%' };

    const panelCardClassName = compactTypography ? 'executive-advanced-filters-panel' : undefined;

    const tabsSx = compactTypography
      ? executiveAdvancedFiltersTabsSx
      : {
          '&.MuiTabs-root': {
            minHeight: '42px',
            '& .MuiTab-root': { minHeight: '42px' },
          },
        };

    const cardContentSx = compactTypography
      ? { p: 1.5, '&:last-child': { py: 1 } }
      : { p: 2, '&:last-child': { py: '8px !important' } };

    // ── Render ─────────────────────────────────────────────────────
    const renderFilterContent = () => (
      <CardContent sx={cardContentSx}>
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
              sx={tabsSx}
            >
              <Tab label="Filters" {...filterTabsIndex(0)} />
              <Tab label="Saved" {...filterTabsIndex(1)} />
            </Tabs>
            <CustomMenuButton
              buttonIcon={faEllipsisStrokeVertical}
              isIconButton={true}
              iconButtonColor="text.secondary"
              menuIconColor="inherit"
              menuIconSizeLG={16}
              menuIconSizeXS={16}
              buttonIconSizeLG={20}
              customMenuOpen={customMenuOpen}
              menuItems={[
                {
                  title: 'Dock to left',
                  icon: faThumbTack,
                  onClick: () => onDockChange(true),
                },
                ...(initialFilterTabvalue === 0
                  ? [
                      isExpanded
                        ? {
                            title: 'Collapse All',
                            icon: faAnglesUp,
                            onClick: handleCollapseAll,
                          }
                        : {
                            title: 'Expand All',
                            icon: faAnglesDown,
                            onClick: handleExpandAll,
                          },
                    ]
                  : []),
                {
                  title: 'divider',
                  onClick: () => {},
                },
                ...(!isEdit && !isView && initialFilterTabvalue !== 1
                  ? [
                      {
                        title: 'custom',
                        onClick: () => {},
                        content: (
                          <TextField
                            size="small"
                            label="Save Filter"
                            placeholder="Filter Name"
                            variant="outlined"
                            value={isFilterMenuInputValue}
                            onChange={handleInputChange}
                            onKeyDown={(e) => e.stopPropagation()}
                            sx={{
                              mt: 1.5,
                              mb: 1,
                              mx: 1.5,
                              '& .MuiOutlinedInput-root': {
                                '& fieldset': { borderColor: 'transparent' },
                                '&:hover fieldset': { borderColor: 'transparent' },
                                '&.Mui-focused fieldset': { borderColor: 'transparent' },
                              },
                            }}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position="end">
                                  <IconButton onClick={handleIconClick}>
                                    <FontAwesomeIcon style={{ fontSize: '18px' }} icon={faArrowRight} />
                                  </IconButton>
                                </InputAdornment>
                              ),
                            }}
                          />
                        ),
                      },
                    ]
                  : []),
              ]}
            />
          </Stack>
        </Box>

        {/* ---- Filters tab (index 0) ---- */}
        <FiltersTabPanel value={initialFilterTabvalue} index={0} compactTypography={compactTypography}>
          {/* Default mode: not editing, not viewing */}
          {!isEdit && !isView && (
            <Stack>
              <SearchInput
                value={searchTerm}
                onChange={handleSearchChange}
                onClear={clearSearch}
                compactTypography={compactTypography}
              />
              <Scrollbar sx={{ height: scrollbarHeight, paddingRight: '10px' }}>
                <Stack pt={2} spacing={2}>
                  {showQuickFilterAccordion && (
                    <QuickFilterAccordion
                      expanded={isQuickFilterExpanded}
                      onToggle={() => setIsQuickFilterExpanded(!isQuickFilterExpanded)}
                      quickFilterLabels={quickFilterLabels ?? []}
                      filteredQuickFilterLabels={filteredQuickFilterLabels}
                      searchTerm={searchTerm}
                      selectedQuickFilter={selectedQuickFilter}
                      onQuickFilterChange={handleQuickFilterChange}
                    />
                  )}
                  {checkboxCategories.map((category, index) => (
                    <CategoryAccordion
                      key={category.name}
                      category={category}
                      index={index}
                      isShowMore={!!isShowMore[index]}
                      onToggle={() => handleCategoryToggle(category.name)}
                      onMasterCheckboxChange={handleMasterCheckboxChange(category)}
                      onItemChange={handleCategoryItemChange(category)}
                      onSeeMore={handleSeeMoreClick(index)}
                      searchTerm={searchTerm}
                    />
                  ))}
                  <DateFieldsRenderer
                    categories={visibleCategories}
                    searchTerm={searchTerm}
                    onDateFieldChange={handleDateFieldChange}
                    onDropdownItemChange={handleDropdownItemChange}
                  />
                </Stack>
              </Scrollbar>
            </Stack>
          )}

          {/* Edit mode */}
          {isEdit && !isView && (
            <Stack>
              <SearchInput
                value={searchTerm}
                onChange={handleSearchChange}
                onClear={clearSearch}
                compactTypography={compactTypography}
              />
              <FormControl
                sx={{ width: '100%', maxWidth: '100%', minWidth: { xs: 0, md: '285px' }, mt: 2 }}
              >
                <InputLabel htmlFor="filter-name-input">Filter Name</InputLabel>
                <OutlinedInput
                  id="filter-name-input"
                  label="Filter Name"
                  value={selectedFilter?.name || ''}
                  onChange={(e) =>
                    setSelectedFilter((prev) =>
                      prev ? { ...prev, name: e.target.value } : null
                    )
                  }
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
              <Scrollbar sx={{ height: scrollbarHeight, paddingRight: '10px' }}>
                <Stack pt={2} spacing={2}>
                  {showQuickFilterAccordion && (
                    <QuickFilterAccordion
                      expanded={isQuickFilterExpanded}
                      onToggle={() => setIsQuickFilterExpanded(!isQuickFilterExpanded)}
                      quickFilterLabels={quickFilterLabels ?? []}
                      filteredQuickFilterLabels={filteredQuickFilterLabels}
                      searchTerm={searchTerm}
                      selectedQuickFilter={selectedQuickFilter}
                      onQuickFilterChange={handleQuickFilterChange}
                    />
                  )}
                  {checkboxCategories.map((category, index) => (
                    <CategoryAccordion
                      key={category.name}
                      category={category}
                      index={index}
                      isShowMore={!!isShowMore[index]}
                      onToggle={() => handleCategoryToggle(category.name)}
                      onMasterCheckboxChange={handleMasterCheckboxChange(category)}
                      onItemChange={handleCategoryItemChange(category)}
                      onSeeMore={handleSeeMoreClick(index)}
                      searchTerm={searchTerm}
                    />
                  ))}
                  <DateFieldsRenderer
                    categories={visibleCategories}
                    searchTerm={searchTerm}
                    onDateFieldChange={handleDateFieldChange}
                    onDropdownItemChange={handleDropdownItemChange}
                  />
                </Stack>
              </Scrollbar>
            </Stack>
          )}

          {/* View mode */}
          {isView && (
            <Stack>
              <SearchInput
                value={searchTerm}
                onChange={handleSearchChange}
                onClear={clearSearch}
                compactTypography={compactTypography}
              />
              <Typography
                sx={{
                  width: '100%',
                  maxWidth: '100%',
                  minWidth: { xs: 0, md: '285px' },
                  ml: '4px',
                  paddingTop: '16px',
                  backgroundColor: 'background.paper',
                  paddingLeft: '8px',
                  color: 'text.primary',
                  fontSize: '14px',
                  fontStyle: 'normal',
                  fontFamily: 'Inter',
                  fontWeight: '600',
                }}
              >
                {selectedFilter?.name || 'Selected filter name'}
              </Typography>
              <Scrollbar sx={{ height: scrollbarHeight, paddingRight: '10px' }}>
                <Stack pt={2} spacing={2}>
                  {savedFilter?.filters?.categories
                    ?.filter((savedCategory) => {
                      if (!Array.isArray(savedCategory.items)) return false;
                      const matchesCategoryName =
                        !searchTerm ||
                        savedCategory.name.toLowerCase().includes(searchTerm.toLowerCase());
                      const matchesItemLabels = savedCategory.items.some((item) =>
                        item.toLowerCase().includes(searchTerm.toLowerCase())
                      );
                      return (matchesCategoryName || matchesItemLabels) && savedCategory.items.length > 0;
                    })
                    ?.map((savedCategory, index) => {
                      const category = filterCategories.find(
                        (fc) => fc.name === savedCategory.name
                      );
                      if (!category) return null;
                      return (
                        <ViewCategoryAccordion
                          key={category.name}
                          category={category}
                          savedCategory={savedCategory as { name: string; items: string[] }}
                          index={index}
                          isShowMore={!!isShowMore[index]}
                          searchTerm={searchTerm}
                          onToggle={() => handleCategoryToggle(category.name)}
                          onMasterCheckboxChange={handleMasterCheckboxChangeForView(
                            category,
                            savedCategory.items!
                          )}
                          onItemChange={handleCategoryItemChange(category)}
                          onSeeMore={handleSeeMoreClick(index)}
                        />
                      );
                    })}
                  <DateFieldsRenderer
                    categories={visibleCategories}
                    searchTerm={searchTerm}
                    onDateFieldChange={handleDateFieldChange}
                    onDropdownItemChange={handleDropdownItemChange}
                    viewMode
                  />
                </Stack>
              </Scrollbar>
            </Stack>
          )}

          {/* Action buttons */}
          <CardActions sx={{ width: '100%' }}>
            <Stack
              flexDirection="row"
              justifyContent="flex-end"
              gap={2}
              pt={1}
              sx={{ borderTop: 1, borderColor: 'divider', width: '100%' }}
            >
              {!isEdit && !isView && (
                <>
                  <Button size="small" variant="text" color="inherit" onClick={handleClearAll}>
                    Clear All
                  </Button>
                  <Button size="small" variant="contained" color="primary" onClick={handleApplyFilters}>
                    Apply
                  </Button>
                </>
              )}
              {isEdit && !isView && (
                <>
                  <Button size="small" variant="text" color="inherit" onClick={handleClearAll}>
                    Clear All
                  </Button>
                  <Button size="small" variant="contained" color="primary" onClick={handleSaveEditedFilters}>
                    Save
                  </Button>
                </>
              )}
              {isView && (
                <>
                  <Button size="small" variant="text" color="inherit" onClick={handleCloseView}>
                    Cancel
                  </Button>
                  <Button size="small" variant="contained" color="primary" onClick={handleApplyViewedFilter}>
                    Apply
                  </Button>
                </>
              )}
            </Stack>
          </CardActions>
        </FiltersTabPanel>

        {/* ---- Saved tab (index 1) ---- */}
        <FiltersTabPanel value={initialFilterTabvalue} index={1} compactTypography={compactTypography}>
          <Stack>
            {savedFilters.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No saved filters
              </Typography>
            ) : (
              <>
                <Box sx={{ mb: compactTypography ? 1.5 : 2 }}>
                  <SearchInput
                    value={savedSearchTerm}
                    onChange={handleSavedSearchChange}
                    onClear={() => setSavedSearchTerm('')}
                    compactTypography={compactTypography}
                    placeholder="Search"
                  />
                </Box>
                <Scrollbar
                  sx={{
                    height: isDrawer ? 'calc(100dvh - 306px)' : 'calc(100dvh - 226px)',
                    paddingRight: '10px',
                  }}
                >
                  {filteredSavedFilters.map((saveFilter) => (
                    <Stack
                      key={saveFilter.id}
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
                        mb: 1,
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
                                setSelectedFilter(null);
                                handleClear();
                              } else {
                                if (selectedFilter) handleClear();
                                setSelectedFilter(saveFilter);
                              }
                            }}
                          />
                        }
                        label={
                          <Typography
                            variant="subtitle2"
                            color={
                              selectedFilter?.id === saveFilter.id ? 'primary' : 'text.primary'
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
                            { title: 'View', onClick: handleViewClicked },
                            { title: 'Edit', onClick: handleEditClicked },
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
                                showSnackbar('error', 'Selected saved filter has been deleted!');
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
                      sx={{ borderTop: 1, borderColor: 'divider', width: '100%' }}
                    >
                      <Button size="small" variant="text" color="inherit" onClick={handleClear}>
                        Clear
                      </Button>
                      <Button size="small" variant="contained" color="primary" onClick={handleApplySavedFilter}>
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
    );

    // Drawer vs backdrop: only the outer wrapper shell differs
    if (isDrawer) {
      return (
        <Stack
          onClick={(e) => e.stopPropagation()}
          sx={{
            width: { xs: '100vw', sm: '320px', md: '350px' },
            height: 'calc(100dvh - 113px)',
            position: 'relative',
          }}
        >
          <Card className={panelCardClassName} sx={panelCardSx}>
            {renderFilterContent()}
          </Card>
        </Stack>
      );
    }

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
            width: { xs: 'calc(100vw - 16px)', sm: '320px', md: '350px' },
            height: 'calc(100dvh - 33px)',
            position: 'absolute',
            right: { xs: '8px', sm: '16px' },
            bottom: { xs: '8px', sm: '16px' },
          }}
        >
          <Slide direction="left" in={open}>
            <Card className={panelCardClassName} sx={panelCardSx}>
            {renderFilterContent()}
          </Card>
          </Slide>
        </Stack>
      </Backdrop>
    );
  }
);

AdvancedFiltersPanel.displayName = 'AdvancedFiltersPanel';

export default AdvancedFiltersPanel;
