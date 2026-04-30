// AdvancedFiltersPanel.tsx
'use client';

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
import { DateRangePicker } from '@mui/x-date-pickers-pro/DateRangePicker';
import { SingleInputDateRangeField } from '@mui/x-date-pickers-pro/SingleInputDateRangeField';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import Calendar from '@mui/icons-material/Event';
import { useUI } from 'src/lib/hooks/use-ui';
import { formatNumber } from 'src/lib/utils/helpers';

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
export interface filterHeaderType {
  id: number;
  label: string;
  count: number;
  checked: boolean;
}
export interface AdvancedFiltersPanelRef1 {
  handleClearAll: () => void;
  resetTabValue: () => void;
}
interface AdvancedFiltersPanelProps {
  open: boolean;
  onClose: () => void;
  onApplyFilters: (filters: any) => void; // Accept a callback prop for applying filters
  projects: filterHeaderType[];
  status: filterHeaderType[];
  ticketsType: filterHeaderType[];
  assignees: filterHeaderType[];
  workflow: filterHeaderType[];
  priorityFilter: filterHeaderType[];
  location: filterHeaderType[];
  setProjects: React.Dispatch<React.SetStateAction<filterHeaderType[]>>; // Function to update the projects array
  setStatus: React.Dispatch<React.SetStateAction<filterHeaderType[]>>;
  setTicketsType: React.Dispatch<React.SetStateAction<filterHeaderType[]>>;
  setAssignees: React.Dispatch<React.SetStateAction<filterHeaderType[]>>;
  setWorkflow: React.Dispatch<React.SetStateAction<filterHeaderType[]>>;
  setPriorityFilter: React.Dispatch<React.SetStateAction<filterHeaderType[]>>;
  setLocation: React.Dispatch<React.SetStateAction<filterHeaderType[]>>;
  onDockChange: (isDockedToLeft: boolean) => void;
  isDocktToLeft: boolean;
}

interface Tag {
  id: number;
  name: string;
}
const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

const tagsList: Tag[] = [
  { id: 1, name: 'Filter Option 1' },
  { id: 2, name: 'RRH Power' },
  { id: 3, name: 'Leasing Options' },
  { id: 4, name: 'Active Alarms' },
  { id: 5, name: 'Sensor Issue' },
  { id: 6, name: 'Wiring Issue' },
];
const quickFilterLabels = [
  { value: 'pending', label: 'Pending tickets this week' },
  { value: 'overdue', label: 'Overdue tickets' },
  { value: 'completed', label: 'Completed tickets' },
];

const AdvancedFiltersPanel1 = forwardRef<AdvancedFiltersPanelRef1, AdvancedFiltersPanelProps>(
  (
    {
      open,
      onClose,
      onApplyFilters,
      projects,
      status,
      ticketsType,
      assignees,
      workflow,
      priorityFilter,
      location,
      setProjects,
      setStatus,
      setTicketsType,
      setAssignees,
      setWorkflow,
      setPriorityFilter,
      setLocation,
      onDockChange,
      isDocktToLeft,
    },
    ref // Accept the ref parameter
  ) => {
    const { showSnackbar } = useUI();
    const [initialFilterTabvalue, setInitialFilterTabvalue] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [savedSearchTerm, setSavedSearchTerm] = useState('');
    const [selectedFilter, setSelectedFilter] = useState<{ id: number; name: string } | null>(null); // Allow null for clearing

    const [isFilterMenuInputValue, setFilterMenuInputValue] = useState<string | null>('');
    const [selectedQuickFilter, setSelectedQuickFilter] = useState('');
    const [isProjectAccordionExpanded, setProjectAccordionExpanded] = useState(true);
    const [isTicketAccordionExpanded, setTicketAccordionExpanded] = useState(true);
    const [isStatusAccordionExpanded, setStatusAccordionExpanded] = useState(true);
    const [isAssigneeAccordionExpanded, setAssigneeAccordionExpanded] = useState(true);
    const [isWorkflowAccordionExpanded, setWorkflowAccordionExpanded] = useState(true);
    const [isPriorityFilterAccordionExpanded, setPriorityFilterAccordionExpanded] = useState(true);
    const [isLocationAccordionExpanded, setLocationAccordionExpanded] = useState(true);
    const [isExpanded, setIsExpanded] = useState(true);
    const [value, setValue] = useState<Tag[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [customMenuOpen, setCustomMenuOpen] = useState(false);

    const handleChange = (event: React.ChangeEvent<{ value: unknown }>) => {
      const {
        target: { value },
      } = event;
      setSelectedTags(typeof value === 'string' ? value.split(',') : (value as string[]));
    };

    const [selectedTypes, setSelectedTypes] = useState<any[]>([]);
    const [selectedTicketType, setSelectedTicketType] = useState<filterHeaderType[]>([]);
    const [selectedStatus, setSelectedStatus] = useState<filterHeaderType[]>([]);
    const [selectedProject, setSelectedProject] = useState<filterHeaderType[]>([]);
    const [selectedAssignee, setSelectedAssignee] = useState<filterHeaderType[]>([]);
    const [selectedWorkflow, setSelectedWorkflow] = useState<filterHeaderType[]>([]);
    const [selectedPriorityFilter, setSelectedPriorityFilter] = useState<filterHeaderType[]>([]);
    const [selectedLocation, setSelectedLocation] = useState<filterHeaderType[]>([]);
    //const [selectedProject, setSelectedProject] = useState<any>('');

    const queryRef = useRef<HTMLInputElement | null>(null);
    const [savedFilters, setSavedFilters] = useState<{ id: number; name: string; filters: any }[]>(
      []
    );

    const savedFilter = savedFilters.find((filter) => filter.id === selectedFilter?.id);

    const [filteredProjects, setFilteredProjects] = useState(projects);
    const [masterProjectChecked, setMasterProjectChecked] = useState(false);
    const [indeterminateProject, setIndeterminateProject] = useState(false);

    const [filteredTickets, setFilteredTickets] = useState(ticketsType);
    const [masterTicketChecked, setMasterTicketChecked] = useState(false);
    const [indeterminateTicket, setIndeterminateTicket] = useState(false);

    const [filteredStatus, setFilteredStatus] = useState(status);
    const [masterStatusChecked, setMasterStatusChecked] = useState(false);
    const [indeterminateStatus, setIndeterminateStatus] = useState(false);

    const [filteredAssignee, setFilteredAssignee] = useState(assignees);
    const [masterAssigneeChecked, setMasterAssigneeChecked] = useState(false);
    const [indeterminateAssignee, setIndeterminateAssignee] = useState(false);

    const [filteredWorkflow, setFilteredWorkflow] = useState(workflow);
    const [masterWorkflowChecked, setMasterWorkflowChecked] = useState(false);
    const [indeterminateWorkflow, setIndeterminateWorkflow] = useState(false);

    const [filteredPriorityFilter, setFilteredPriorityFilter] = useState(priorityFilter);
    const [masterPriorityChecked, setMasterPriorityChecked] = useState(false);
    const [indeterminatePriority, setIndeterminatePriority] = useState(false);

    const [filteredLocation, setFilteredLocation] = useState(location);
    const [masterLocationChecked, setMasterLocationChecked] = useState(false);
    const [indeterminateLocation, setIndeterminateLocation] = useState(false);

    const [filteredQuickFilterLabels, setFilteredQuickFilterLabels] = useState(quickFilterLabels);

    const [showLastActivity, setShowLastActivity] = useState(true);
    const [showCreatedOn, setShowCreatedOn] = useState(true);
    const [showTags, setShowTags] = useState(true);

    const [showQuickFilterAccordion, setShowQuickFilterAccordion] = useState(true);
    const [showTicketTypeAccordian, setShowTicketTypeAccordian] = useState(true);
    const [showWorkflowAccordian, setShowWorkflowAccordian] = useState(true);
    const [showStatusAccordian, setShowStatusAccordian] = useState(true);
    const [showPriorityFilterAccordian, setShowPriorityFilterAccordian] = useState(true);
    const [showProjectsAccordian, setShowProjectsAccordian] = useState(true);
    const [showAssigneeAccordian, setShowAssigneeAccordian] = useState(true);

    const [showSavedTicketTypeAccordian, setShowSavedTicketTypeAccordian] = useState(false);
    const [showSavedWorkflowAccordian, setShowSavedWorkflowAccordian] = useState(false);
    const [showSavedStatusAccordian, setShowSavedStatusAccordian] = useState(false);
    const [showSavedPriorityFilterAccordian, setShowSavedPriorityFilterAccordian] = useState(false);
    const [showSavedProjectsAccordian, setShowSavedProjectsAccordian] = useState(false);
    const [showSavedAssigneeAccordian, setShowSavedAssigneeAccordian] = useState(false);

    const [isShowMoreTicket, setShowMoreTicket] = useState(true);
    const [isShowMoreWorkflow, setShowMoreWorkflow] = useState(true);
    const [isShowMoreStatus, setShowMoreStatus] = useState(true);
    const [isShowMorePriority, setShowMorePriority] = useState(true);
    const [isShowMoreAssignee, setShowMoreAssignee] = useState(true);
    const [isShowMoreProject, setShowMoreProject] = useState(true);

    const [isEdit, setIsEdit] = useState(false);
    const [isView, setIsView] = useState(false);

    const displayedTicketItems = isShowMoreTicket ? ticketsType.slice(0, 5) : ticketsType; // Display only the first 5 if showMore is true, otherwise all items
    const displayedWorkflowItems = isShowMoreWorkflow ? workflow.slice(0, 5) : workflow;
    const displayedStatusItems = isShowMoreStatus ? status.slice(0, 5) : status;
    const displayedPriorityItems = isShowMorePriority ? priorityFilter.slice(0, 5) : priorityFilter;
    const displayedAssigneeItems = isShowMoreAssignee ? assignees.slice(0, 5) : assignees;
    const displayedProjectItems = isShowMoreProject ? projects.slice(0, 5) : projects;

    const handleFilterTabsChange = (event: SyntheticEvent, newValue: number) => {
      setInitialFilterTabvalue(newValue);
    };

    const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
      const searchTerm = event.target.value.toLowerCase();
      console.log('searchTerm', searchTerm);
      setSearchTerm(searchTerm);

      //_______________________Simple Search______________________

      // Check if the search term matches accordian name e.g "Ticket Type" or "Workflow"
      const matchAccordionName: any = (label: string) => label.toLowerCase().includes(searchTerm);

      // Check if the search term matches either the accordion name or any of the labels inside
      setFilteredQuickFilterLabels(
        quickFilterLabels.filter((label) => label.label.toLowerCase().includes(searchTerm))
      );
      const matchQuickFilterAccordion =
        matchAccordionName('Quick filter') || filteredQuickFilterLabels.length > 0;
      setShowQuickFilterAccordion(matchQuickFilterAccordion);

      // Filter the projects based on the search term
      const matchProject = matchAccordionName('Project');
      setFilteredProjects(
        projects.filter((project) => project.label.toLowerCase().includes(searchTerm))
      );
      const showProjectsAccordian = matchProject || filteredProjects.length > 0;
      setShowProjectsAccordian(showProjectsAccordian);

      const matchTicketType = matchAccordionName('Ticket Type');
      setFilteredTickets(
        ticketsType.filter((ticket) => ticket.label.toLowerCase().includes(searchTerm))
      );
      const showTicketTypeAccordian = matchTicketType || filteredTickets.length > 0;
      setShowTicketTypeAccordian(showTicketTypeAccordian);

      const matchStatus = matchAccordionName('Status');
      setFilteredStatus(status.filter((status) => status.label.toLowerCase().includes(searchTerm)));
      const showStatusAccordian = matchStatus || filteredStatus.length > 0;
      setShowStatusAccordian(showStatusAccordian);

      const matchAssignee = matchAccordionName('Created By');
      setFilteredAssignee(
        assignees.filter((assignee) => assignee.label.toLowerCase().includes(searchTerm))
      );
      const showAssigneeAccordian = matchAssignee || filteredAssignee.length > 0;
      setShowAssigneeAccordian(showAssigneeAccordian);

      const matchWorkflow = matchAccordionName('Workflow');
      setFilteredWorkflow(
        workflow.filter((workflow) => workflow.label.toLowerCase().includes(searchTerm))
      );
      const showWorkflowAccordian = matchWorkflow || filteredWorkflow.length > 0;
      setShowWorkflowAccordian(showWorkflowAccordian);

      const matchPriorityFilter = matchAccordionName('Priority');
      setFilteredPriorityFilter(
        priorityFilter.filter((priorityFilter) =>
          priorityFilter.label.toLowerCase().includes(searchTerm)
        )
      );
      const showPriorityFilterAccordian = matchPriorityFilter || filteredPriorityFilter.length > 0;
      setShowPriorityFilterAccordian(showPriorityFilterAccordian);

      setFilteredLocation(
        location.filter((location) => location.label.toLowerCase().includes(searchTerm))
      );

      //____________________Saved Search_________________

      const showSavedTicketTypeAccordian =
        savedFilter?.filters?.ticketType?.length > 0 &&
        (!searchTerm || // If no search term, always show
          'ticket type'.toLowerCase().includes(searchTerm) || // Match accordion name
          filteredTickets.some((item) => item.label.toLowerCase().includes(searchTerm))); // Match any label inside the accordion
      setShowSavedTicketTypeAccordian(showSavedTicketTypeAccordian);

      const showSavedWorkflowAccordian =
        savedFilter?.filters?.workflow?.length > 0 &&
        (!searchTerm ||
          'workflow'.toLowerCase().includes(searchTerm) ||
          filteredWorkflow.some((item) => item.label.toLowerCase().includes(searchTerm)));
      setShowSavedWorkflowAccordian(showSavedWorkflowAccordian);

      const showSavedStatusAccordian =
        savedFilter?.filters?.status?.length > 0 &&
        (!searchTerm ||
          'status'.toLowerCase().includes(searchTerm) ||
          filteredStatus.some((item) => item.label.toLowerCase().includes(searchTerm)));
      setShowSavedStatusAccordian(showSavedStatusAccordian);

      const showSavedPriorityFilterAccordian =
        savedFilter?.filters?.priorityFilter?.length > 0 &&
        (!searchTerm ||
          'Priority Filter'.toLowerCase().includes(searchTerm) ||
          filteredPriorityFilter.some((item) => item.label.toLowerCase().includes(searchTerm)));
      setShowSavedPriorityFilterAccordian(showSavedPriorityFilterAccordian);

      const showSavedProjectsAccordian =
        savedFilter?.filters?.projects?.length > 0 &&
        (!searchTerm ||
          'Projects'.toLowerCase().includes(searchTerm) ||
          filteredProjects.some((item) => item.label.toLowerCase().includes(searchTerm)));
      setShowSavedProjectsAccordian(showSavedProjectsAccordian);

      const showSavedAssigneeAccordian =
        savedFilter?.filters?.assignees?.length > 0 &&
        (!searchTerm ||
          'Projects'.toLowerCase().includes(searchTerm) ||
          filteredAssignee.some((item) => item.label.toLowerCase().includes(searchTerm)));
      setShowSavedAssigneeAccordian(showSavedAssigneeAccordian);

      // Check if the search term matches "Last Activity Performed"
      const showLastActivity = 'last activity performed'.toLowerCase().includes(searchTerm);
      setShowLastActivity(showLastActivity || searchTerm === '');

      // Check if the search term matches "Created On"
      const showCreatedOn = 'created on'.toLowerCase().includes(searchTerm);
      setShowCreatedOn(showCreatedOn || searchTerm === '');

      // Check if the search term matches "Tags"
      const showTags = 'tags'.toLowerCase().includes(searchTerm);
      setShowTags(showTags || searchTerm === '');
    };
    // Dynamically set the accordions' visibility when `savedFilter` changes
    useEffect(() => {
      if (savedFilter?.filters) {
        setShowSavedTicketTypeAccordian(!!savedFilter.filters.ticketType?.length);
        setShowSavedWorkflowAccordian(!!savedFilter.filters.workflow?.length);
        setShowSavedStatusAccordian(!!savedFilter.filters.status?.length);
        setShowSavedPriorityFilterAccordian(!!savedFilter.filters.priorityFilter?.length);
        setShowSavedProjectsAccordian(!!savedFilter.filters.projects?.length);
        setShowSavedAssigneeAccordian(!!savedFilter.filters.assignees?.length);
      }
    }, [savedFilter]);

    const clearSearch = () => {
      setSearchTerm('');
      setFilteredProjects(projects);
      setFilteredTickets(ticketsType);
      setFilteredStatus(status);
      setFilteredAssignee(assignees);
      setFilteredWorkflow(workflow);
      setFilteredPriorityFilter(priorityFilter);
      setFilteredLocation(location);
      setFilteredQuickFilterLabels(quickFilterLabels);
      setShowLastActivity(true);
      setShowCreatedOn(true);
      setShowTags(true);
      // Optionally, reset accordions visibility based on the filter's default state
      if (savedFilter?.filters) {
        setShowSavedTicketTypeAccordian(!!savedFilter.filters.ticketType?.length);
        setShowSavedWorkflowAccordian(!!savedFilter.filters.workflow?.length);
        setShowSavedStatusAccordian(!!savedFilter.filters.status?.length);
        setShowSavedPriorityFilterAccordian(!!savedFilter.filters.priorityFilter?.length);
        setShowSavedProjectsAccordian(!!savedFilter.filters.projects?.length);
        setShowSavedAssigneeAccordian(!!savedFilter.filters.assignees?.length);
      }
    };

    const handleSavedSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
      const searchTerm = event.target.value.toLowerCase();
      setSavedSearchTerm(searchTerm);
    };

    const filteredSavedFilters = savedFilters.filter((savedFilter) =>
      savedFilter.name.toLowerCase().includes(savedSearchTerm.toLowerCase())
    );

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

      const currentFilters = {
        project: projects.filter((item) => item.checked).map((item) => item.label),
        ticketType: ticketsType.filter((item) => item.checked).map((item) => item.label),
        status: status.filter((item) => item.checked).map((item) => item.label),
        assignee: assignees.filter((item) => item.checked).map((item) => item.label),
        workflow: workflow.filter((item) => item.checked).map((item) => item.label),
        priorityFilter: priorityFilter.filter((item) => item.checked).map((item) => item.label),
        location: location.filter((item) => item.checked).map((item) => item.label),
        date: selectedDate,
      };

      // Generate a unique id using Date.now()
      const newFilter = {
        id: Date.now(), // Assign a unique ID
        name: isFilterMenuInputValue,
        filters: currentFilters,
      };

      setSavedFilters((prev) => [...prev, newFilter]);
      setFilterMenuInputValue(''); // Clear the input field after saving
    };

    // Handler for applying the saved filter
    const handleApplySavedFilter = () => {
      if (selectedFilter) {
        const filterToApply = savedFilters.find((filter) => filter.id === selectedFilter.id);
        if (filterToApply) {
          applySavedFilter(filterToApply.filters); // Apply the selected filter
        }
      }
      onClose();
    };

    const handleApplyViewedFilter = () => {
      const currentFilters = {
        project: projects.filter((item) => item.checked).map((item) => item.label),
        ticketType: ticketsType.filter((item) => item.checked).map((item) => item.label),
        status: status.filter((item) => item.checked).map((item) => item.label),
        assignee: assignees.filter((item) => item.checked).map((item) => item.label),
        workflow: workflow.filter((item) => item.checked).map((item) => item.label),
        priorityFilter: priorityFilter.filter((item) => item.checked).map((item) => item.label),
        location: location.filter((item) => item.checked).map((item) => item.label),
        date: selectedDate,
      };
      applySavedFilter(currentFilters);

      setIsView(false);
      clearSearch();
      setInitialFilterTabvalue(0);
      onClose(); // Close the panel
    };

    const checkAppliedFilterCheckboxes = (filters: any) => {
      // Helper function to sort checked items to the top
      const sortCheckedToTop = (items: any[]) => {
        return [...items].sort((a, b) => (a.checked === b.checked ? 0 : a.checked ? -1 : 1));
      };

      // Update Projects and sort checked items to the top
      setProjects((prev) => {
        const updatedProjects = prev.map((project) => ({
          ...project,
          checked: filters.project.includes(project.label),
        }));

        return sortCheckedToTop(updatedProjects);
      });

      // Update Ticket Types and sort checked items to the top
      setTicketsType((prev) => {
        const updatedTickets = prev.map((ticket) => ({
          ...ticket,
          checked: filters.ticketType.includes(ticket.label),
        }));

        return sortCheckedToTop(updatedTickets);
      });

      // Update Statuses and sort checked items to the top
      setStatus((prev) => {
        const updatedStatus = prev.map((statusItem) => ({
          ...statusItem,
          checked: filters.status.includes(statusItem.label),
        }));

        return sortCheckedToTop(updatedStatus);
      });

      setAssignees((prevAssignees) => {
        const updatedAssignee = prevAssignees.map((assignee) => ({
          ...assignee,
          checked: filters.assignee.includes(assignee.label),
        }));
        return sortCheckedToTop(updatedAssignee);
      });

      setWorkflow((prevWorlflow) => {
        const updatedWorkflow = prevWorlflow.map((workflow) => ({
          ...workflow,
          checked: filters.workflow.includes(workflow.label),
        }));
        return sortCheckedToTop(updatedWorkflow);
      });

      setPriorityFilter((prevPriorityFilter) => {
        const updatedpriorityFilter = prevPriorityFilter.map((priorityFilter) => ({
          ...priorityFilter,
          checked: filters.priorityFilter.includes(priorityFilter.label),
        }));
        return sortCheckedToTop(updatedpriorityFilter);
      });

      setLocation((prevLocation) => {
        const updatedLocation = prevLocation.map((location) => ({
          ...location,
          checked: filters.location.includes(location.label),
        }));
        return sortCheckedToTop(updatedLocation);
      });

      setSelectedDate(filters.date || null);
    };
    // Function to apply the saved filter
    const applySavedFilter = (filters: any) => {
      console.log('filters', filters);
      checkAppliedFilterCheckboxes(filters);

      applyFilters({
        ticketType: filters.ticketType || [], // Pass the full array for ticket types
        status: filters.status || [],
        project: filters.project || [],
        assignee: filters.assignee || [],
        workflow: filters.workflow || [],
        priority: filters.priority || [],
        location: filters.location || [],
        date: filters.date || null,
      });
    };

    // const handleQuickFilterChange = (event: any) => {
    //   setSelectedQuickFilter(event.target.value);
    // };
    const handleQuickFilterChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFilter = event.target.value;
      setSelectedQuickFilter(selectedFilter);

      // Uncheck all category labels when a quick filter is selected
      const resetCheckedItems = (items: any) => {
        return items.map((item: any) => ({
          ...item,
          checked: false, // Uncheck all
        }));
      };

      // Reset projects
      setProjects((prevProjects) => resetCheckedItems(prevProjects));

      // Reset status
      setStatus((prevStatus) => resetCheckedItems(prevStatus));

      // Reset ticket types
      setTicketsType((prevTicketsType) => resetCheckedItems(prevTicketsType));

      // Reset assignees
      setAssignees((prevAssignees) => resetCheckedItems(prevAssignees));

      // Reset workflow
      setWorkflow((prevWorkflow) => resetCheckedItems(prevWorkflow));

      // Reset priority filter
      setPriorityFilter((prevPriorityFilter) => resetCheckedItems(prevPriorityFilter));

      setSelectedTicketType([]);
      setSelectedStatus([]);
      setSelectedProject([]);
      setSelectedAssignee([]);
      setSelectedWorkflow([]);
      setSelectedPriorityFilter([]);
      setSelectedLocation([]);
      setSelectedDate(null);
      const filters = {
        ticketType: [] as any[],
        status: [] as any[],
        project: [] as any[],
        assignee: [] as any[],
        workflow: [] as any[],
        priority: [] as any[],
        location: [] as any[],
        date: null as any, // Add the selected date to filters
      };
      onApplyFilters(filters);
      // Check if the "completed" quick filter is selected
      // if (selectedFilter === 'completed') {
      //   // Filter tickets based on the status "completed"
      //   const filteredByCompletedStatus = status.filter(
      //     (statusItem) => statusItem.label.toLowerCase() === 'completed'
      //   );

      //   // Set the filtered status and apply it
      //   setSelectedStatus(filteredByCompletedStatus);
      //   applyFilters({
      //     ticketType: selectedTicketType.map((item: any) => item.label) || [],
      //     status: filteredByCompletedStatus.map((item: any) => item.label) || [],
      //     project: selectedProject.map((item: any) => item.label) || [],
      //     assignee: selectedAssignee.map((item: any) => item.label) || [],
      //     workflow: selectedWorkflow.map((item: any) => item.label) || [],
      //     priorityFilter: selectedPriorityFilter.map((item: any) => item.label) || [],
      //     location: selectedLocation.map((item: any) => item.label) || [],
      //     date: selectedDate,
      //   });
      // }
    };

    const handleProjectAccordionToggle = (
      event: React.SyntheticEvent,
      isProjectExpanded: boolean
    ) => {
      setProjectAccordionExpanded(isProjectExpanded);
    };
    const handleTicketAccordionToggle = (
      event: React.SyntheticEvent,
      isTicketExpanded: boolean
    ) => {
      setTicketAccordionExpanded(isTicketExpanded);
    };
    const handleStatusAccordionToggle = (
      event: React.SyntheticEvent,
      isStatusExpanded: boolean
    ) => {
      setStatusAccordionExpanded(isStatusExpanded);
    };
    const handleAssigneeAccordionToggle = (
      event: React.SyntheticEvent,
      isAssigneeExpanded: boolean
    ) => {
      setAssigneeAccordionExpanded(isAssigneeExpanded);
    };

    const handleWorkflowAccordionToggle = (
      event: React.SyntheticEvent,
      isWorkflowExpanded: boolean
    ) => {
      setWorkflowAccordionExpanded(isWorkflowExpanded);
    };

    const handlePriorityFilterAccordionToggle = (
      event: React.SyntheticEvent,
      isPriorityFilterExpanded: boolean
    ) => {
      setPriorityFilterAccordionExpanded(isPriorityFilterExpanded);
    };

    const handleLocationAccordionToggle = (
      event: React.SyntheticEvent,
      isLocationExpanded: boolean
    ) => {
      setLocationAccordionExpanded(isLocationExpanded);
    };

    const handleExpandAll = () => {
      setIsExpanded(true);
      setTicketAccordionExpanded(true);
      setWorkflowAccordionExpanded(true);
      setStatusAccordionExpanded(true);
      setPriorityFilterAccordionExpanded(true);
      setAssigneeAccordionExpanded(true);
      setProjectAccordionExpanded(true);
    };

    const handleCollapsedAll = () => {
      setIsExpanded(false);
      setTicketAccordionExpanded(false);
      setWorkflowAccordionExpanded(false);
      setStatusAccordionExpanded(false);
      setPriorityFilterAccordionExpanded(false);
      setAssigneeAccordionExpanded(false);
      setProjectAccordionExpanded(false);
    };

    const handleProjectMasterChange = (event: any) => {
      const checked = event.target.checked;
      setMasterProjectChecked(checked);
      setIndeterminateProject(false);

      // Mark all project as checked or unchecked based on master checkbox
      const updatedItems = projects.map((item) => ({ ...item, checked }));

      // Update the project in state
      setProjects(updatedItems);

      // Update the selected project based on whether master checkbox is checked or unchecked
      let updatedSelectedProjects = checked
        ? updatedItems // If checked, add all project
        : []; // If unchecked, remove all project

      setSelectedQuickFilter('');
      setSelectedProject(updatedSelectedProjects);

      // Update both the projects and filteredProjects states
      setFilteredProjects(
        updatedItems.filter((project) =>
          project.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );

      // Apply the filters based on whether it's in edit mode or not
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? savedFilter?.filters?.ticketType
            : selectedTicketType.map((item: any) => item.label) || [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? savedFilter?.filters?.status
            : selectedStatus.map((item: any) => item.label) || [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? [
                ...savedFilter?.filters?.project?.filter((item: string) =>
                  updatedSelectedProjects.some((selected) => selected.label === item)
                ),
                ...updatedSelectedProjects
                  .filter((item) => !savedFilter?.filters?.project?.includes(item.label))
                  .map((item) => item.label),
              ]
            : updatedSelectedProjects.length > 0
            ? updatedSelectedProjects.map((item: any) => item.label)
            : [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? savedFilter?.filters?.assignee
            : selectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? savedFilter?.filters?.workflow
            : selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    // const handleTicketMasterChange = (event: any) => {
    //   const checked = event.target.checked;
    //   setMasterTicketChecked(checked);
    //   setIndeterminateTicket(false);
    //   setTicketsType(ticketsType.map((item) => ({ ...item, checked })));
    // };
    const handleTicketMasterChange = (event: any) => {
      const checked = event.target.checked;
      setMasterTicketChecked(checked);
      setIndeterminateTicket(false);

      // Mark all ticket types as checked or unchecked based on master checkbox
      const updatedItems = ticketsType.map((item) => ({ ...item, checked }));

      // Update the ticket types in state
      setTicketsType(updatedItems);

      // Update the selected ticket types based on whether master checkbox is checked or unchecked
      let updatedSelectedTicketType = checked
        ? updatedItems // If checked, add all tickets
        : []; // If unchecked, remove all tickets

      setSelectedQuickFilter('');
      setSelectedTicketType(updatedSelectedTicketType);

      // Filter tickets based on the search term, if there's any
      setFilteredTickets(
        updatedItems.filter((tickets) =>
          tickets.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );

      // Handle filter application for edit mode
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      // Apply the filters, updating for edit mode if necessary
      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? [
                ...savedFilter?.filters?.ticketType?.filter((item: string) =>
                  updatedSelectedTicketType.some((selected) => selected.label === item)
                ), // Adjust ticket types based on checked status
                ...updatedSelectedTicketType
                  .filter((item) => !savedFilter?.filters?.ticketType?.includes(item.label))
                  .map((item) => item.label), // Include new items from updatedSelectedTicketType
              ]
            : updatedSelectedTicketType.length > 0
            ? updatedSelectedTicketType.map((item: any) => item.label)
            : [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? savedFilter?.filters.status
            : selectedStatus.map((item: any) => item.label) || [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? savedFilter?.filters?.project
            : selectedProject.map((item: any) => item.label) || [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? savedFilter?.filters?.assignee
            : selectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? savedFilter?.filters?.workflow
            : selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    // const handleStatusMasterChange = (event: any) => {
    //   const checked = event.target.checked;
    //   setMasterStatusChecked(checked);
    //   setIndeterminateStatus(false);
    //   setStatus(status.map((item) => ({ ...item, checked })));
    // };
    const handleStatusMasterChange = (event: any) => {
      const checked = event.target.checked;
      setMasterStatusChecked(checked);
      setIndeterminateStatus(false);

      // Mark all status items as checked or unchecked based on master checkbox
      const updatedItems = status.map((item) => ({ ...item, checked }));

      // Update the status items in state
      setStatus(updatedItems);

      // Update the selected status based on whether the master checkbox is checked or unchecked
      let updatedSelectedStatus = checked
        ? updatedItems // If checked, add all status items
        : []; // If unchecked, remove all status items

      setSelectedQuickFilter('');
      setSelectedStatus(updatedSelectedStatus);

      // Filter status based on the search term, if there's any
      setFilteredStatus(
        updatedItems.filter((statusItem) =>
          statusItem.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );

      // Handle filter application for edit mode
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      // Apply the filters, updating for edit mode if necessary
      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? savedFilter?.filters?.ticketType
            : selectedTicketType.map((item: any) => item.label) || [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? [
                ...savedFilter?.filters?.status?.filter((item: string) =>
                  updatedSelectedStatus.some((selected) => selected.label === item)
                ),
                ...updatedSelectedStatus
                  .filter((item) => !savedFilter?.filters?.status?.includes(item.label))
                  .map((item) => item.label),
              ]
            : updatedSelectedStatus.length > 0
            ? updatedSelectedStatus.map((item: any) => item.label)
            : [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? savedFilter?.filters?.project
            : selectedProject.map((item: any) => item.label) || [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? savedFilter?.filters?.assignee
            : selectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? savedFilter?.filters?.workflow
            : selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    // const handleAssigneeMasterChange = (event: any) => {
    //   const checked = event.target.checked;
    //   setMasterAssigneeChecked(checked);
    //   setIndeterminateAssignee(false);
    //   setAssignees(assignees.map((item) => ({ ...item, checked })));
    // };
    const handleAssigneeMasterChange = (event: any) => {
      const checked = event.target.checked;
      setMasterAssigneeChecked(checked);
      setIndeterminateAssignee(false);

      // Mark all assignee items as checked or unchecked based on master checkbox
      const updatedItems = assignees.map((item) => ({ ...item, checked }));

      // Update the assignee items in state
      setAssignees(updatedItems);

      // Update the selected assignee based on whether master checkbox is checked or unchecked
      let updatedSelectedAssignee = checked
        ? updatedItems // If checked, add all assignees
        : []; // If unchecked, remove all assignees

      setSelectedQuickFilter('');
      setSelectedAssignee(updatedSelectedAssignee);

      // Filter assignees based on the search term, if there's any
      setFilteredAssignee(
        updatedItems.filter((assignee) =>
          assignee.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );

      // Handle filter application for edit mode
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      // Apply the filters, updating for edit mode if necessary
      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? savedFilter?.filters?.ticketType
            : selectedTicketType.map((item: any) => item.label) || [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? savedFilter?.filters?.status
            : selectedStatus.map((item: any) => item.label) || [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? savedFilter?.filters?.project
            : selectedProject.map((item: any) => item.label) || [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? [
                ...savedFilter?.filters?.assignee?.filter((item: string) =>
                  updatedSelectedAssignee.some((selected) => selected.label === item)
                ),
                ...updatedSelectedAssignee
                  .filter((item) => !savedFilter?.filters?.assignee?.includes(item.label))
                  .map((item) => item.label),
              ]
            : updatedSelectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? savedFilter?.filters?.workflow
            : selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    // const handleWorkflowMasterChange = (event: any) => {
    //   const checked = event.target.checked;
    //   setMasterWorkflowChecked(checked);
    //   setIndeterminateWorkflow(false);
    //   setWorkflow(workflow.map((item) => ({ ...item, checked })));
    // };
    const handleWorkflowMasterChange = (event: any) => {
      const checked = event.target.checked;
      setMasterWorkflowChecked(checked);
      setIndeterminateWorkflow(false);

      // Mark all workflow items as checked or unchecked based on master checkbox
      const updatedItems = workflow.map((item) => ({ ...item, checked }));

      // Update the workflow items in state
      setWorkflow(updatedItems);

      // Update the selected workflow based on whether master checkbox is checked or unchecked
      let updatedSelectedWorkflow = checked
        ? updatedItems // If checked, add all workflows
        : []; // If unchecked, remove all workflows

      setSelectedQuickFilter('');
      setSelectedWorkflow(updatedSelectedWorkflow);

      // Filter workflows based on the search term, if there's any
      setFilteredWorkflow(
        updatedItems.filter((workflowItem) =>
          workflowItem.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );

      // Handle filter application for edit mode
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      // Apply the filters, updating for edit mode if necessary
      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? savedFilter?.filters?.ticketType
            : selectedTicketType.map((item: any) => item.label) || [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? savedFilter?.filters?.status
            : selectedStatus.map((item: any) => item.label) || [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? savedFilter?.filters?.project
            : selectedProject.map((item: any) => item.label) || [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? savedFilter?.filters?.assignee
            : selectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? [
                ...savedFilter?.filters?.workflow?.filter((item: string) =>
                  updatedSelectedWorkflow.some((selected) => selected.label === item)
                ),
                ...updatedSelectedWorkflow
                  .filter((item) => !savedFilter?.filters?.workflow?.includes(item.label))
                  .map((item) => item.label),
              ]
            : updatedSelectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    // const handlePriorityFilterMasterChange = (event: any) => {
    //   const checked = event.target.checked;
    //   setMasterPriorityChecked(checked);
    //   setIndeterminatePriority(false);
    //   setPriorityFilter(priorityFilter.map((item) => ({ ...item, checked })));
    // };
    const handlePriorityFilterMasterChange = (event: any) => {
      const checked = event.target.checked;
      setMasterPriorityChecked(checked);
      setIndeterminatePriority(false);

      // Mark all priority filter items as checked or unchecked based on master checkbox
      const updatedItems = priorityFilter.map((item) => ({ ...item, checked }));

      // Update the priority filter items in state
      setPriorityFilter(updatedItems);

      // Update the selected priority filters based on whether master checkbox is checked or unchecked
      let updatedSelectedPriorityFilter = checked
        ? updatedItems // If checked, add all priority filters
        : []; // If unchecked, remove all priority filters

      setSelectedQuickFilter('');
      setSelectedPriorityFilter(updatedSelectedPriorityFilter);

      // Filter priority filters based on the search term, if there's any
      setFilteredPriorityFilter(
        updatedItems.filter((priorityFilterItem) =>
          priorityFilterItem.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );

      // Handle filter application for edit mode
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      // Apply the filters, updating for edit mode if necessary
      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? savedFilter?.filters?.ticketType
            : selectedTicketType.map((item: any) => item.label) || [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? savedFilter?.filters?.status
            : selectedStatus.map((item: any) => item.label) || [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? savedFilter?.filters?.project
            : selectedProject.map((item: any) => item.label) || [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? savedFilter?.filters?.assignee
            : selectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? savedFilter?.filters?.workflow
            : selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? [
                ...savedFilter?.filters?.priorityFilter?.filter((item: string) =>
                  updatedSelectedPriorityFilter.some((selected) => selected.label === item)
                ),
                ...updatedSelectedPriorityFilter
                  .filter((item) => !savedFilter?.filters?.priorityFilter?.includes(item.label))
                  .map((item) => item.label),
              ]
            : updatedSelectedPriorityFilter.length > 0
            ? updatedSelectedPriorityFilter.map((item: any) => item.label)
            : [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    const handleLocationMasterChange = (event: any) => {
      const checked = event.target.checked;
      setMasterLocationChecked(checked);
      setIndeterminateLocation(false);
      setLocation(location.map((item) => ({ ...item, checked })));
    };

    const applyFilters = (filters: any) => {
      console.log('Filters:', filters);
      onApplyFilters(filters); // Pass the filters to the parent component
    };

    // Handle individual checkbox change

    const handleProjectChange = (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const checked = event.target.checked;

      // Update the main projects list
      const updatedItems = projects.map((project) =>
        project.id === id ? { ...project, checked } : project
      );

      // Update the selected projects array
      let updatedSelectedProjects: any;
      if (checked) {
        // Add the project object to the array if checked
        const selectedProjectItem = updatedItems.find((project) => project.id === id);
        updatedSelectedProjects = selectedProjectItem
          ? [...selectedProject, selectedProjectItem]
          : selectedProject;
      } else {
        // Remove the project object from the array if unchecked
        updatedSelectedProjects = selectedProject.filter((project) => project.id !== id);
      }

      setSelectedQuickFilter('');
      setSelectedProject(updatedSelectedProjects);

      // Update both the projects and filteredProjects states
      setProjects(updatedItems);
      setFilteredProjects(
        updatedItems.filter((project) =>
          project.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
      // Apply the filters based on whether it's in edit mode or not
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? savedFilter?.filters?.ticketType
            : selectedTicketType.map((item: any) => item.label) || [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? savedFilter?.filters?.status
            : selectedStatus.map((item: any) => item.label) || [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? [
                ...savedFilter?.filters?.project?.filter((item: string) =>
                  updatedSelectedProjects.some((selected: any) => selected.label === item)
                ),
                ...updatedSelectedProjects
                  .filter((item: any) => !savedFilter?.filters?.project?.includes(item.label))
                  .map((item: any) => item.label),
              ]
            : updatedSelectedProjects.length > 0
            ? updatedSelectedProjects.map((item: any) => item.label)
            : [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? savedFilter?.filters?.assignee
            : selectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? savedFilter?.filters?.workflow
            : selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    // useEffect(() => {
    //   console.log('savedFilters:', savedFilters);
    //   console.log('all assingnee:', assignees);
    // }, [savedFilters]);

    const handleTicketsChange = (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const checked = event.target.checked;

      // Update the main projects list
      const updatedItems = ticketsType.map((tickets) =>
        tickets.id === id ? { ...tickets, checked } : tickets
      );
      let updatedSelectedTicketType: any;
      if (checked) {
        // Add the project object to the array if checked
        const selectedTicketTypeItem = updatedItems.find((tickets) => tickets.id === id);
        updatedSelectedTicketType = selectedTicketTypeItem
          ? [...selectedTicketType, selectedTicketTypeItem]
          : selectedTicketType;
      } else {
        // Remove the project object from the array if unchecked
        updatedSelectedTicketType = selectedTicketType.filter((tickets) => tickets.id !== id);
      }
      setSelectedQuickFilter('');
      setSelectedTicketType(updatedSelectedTicketType);
      // Update both the projects and filteredProjects states
      setTicketsType(updatedItems);
      setFilteredTickets(
        updatedItems.filter((tickets) =>
          tickets.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
      // Apply the filters based on whether it's in edit mode or not
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? [
                ...savedFilter?.filters?.ticketType?.filter((item: string) =>
                  updatedSelectedTicketType.some((selected: any) => selected.label === item)
                ), // Adjust ticket types based on checked status
                ...updatedSelectedTicketType
                  .filter((item: any) => !savedFilter?.filters?.ticketType?.includes(item.label))
                  .map((item: any) => item.label), // Include new items from updatedSelectedTicketType
              ]
            : updatedSelectedTicketType.length > 0
            ? updatedSelectedTicketType.map((item: any) => item.label)
            : [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? savedFilter?.filters.status
            : selectedStatus.map((item: any) => item.label) || [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? savedFilter?.filters?.project
            : selectedProject.map((item: any) => item.label) || [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? savedFilter?.filters?.assignee
            : selectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? savedFilter?.filters?.workflow
            : selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    const handleStatusChange = (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const checked = event.target.checked;

      // Update the main status list
      const updatedItems = status.map((statusItem) =>
        statusItem.id === id ? { ...statusItem, checked } : statusItem
      );

      let updatedSelectedStatus: any;
      if (checked) {
        // Add the status object to the array if checked
        const selectedStatusItem = updatedItems.find((statusItem) => statusItem.id === id);
        updatedSelectedStatus = selectedStatusItem
          ? [...selectedStatus, selectedStatusItem]
          : selectedStatus;
      } else {
        // Remove the status object from the array if unchecked
        updatedSelectedStatus = selectedStatus.filter((statusItem) => statusItem.id !== id);
      }

      setSelectedQuickFilter('');
      setSelectedStatus(updatedSelectedStatus);
      // Update both the status and filteredStatus states
      setStatus(updatedItems);
      setFilteredStatus(
        updatedItems.filter((status) =>
          status.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
      // Apply the filters based on whether it's in edit mode or not
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? savedFilter?.filters?.ticketType
            : selectedTicketType.map((item: any) => item.label) || [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? [
                ...savedFilter?.filters?.status?.filter((item: string) =>
                  updatedSelectedStatus.some((selected: any) => selected.label === item)
                ),
                ...updatedSelectedStatus
                  .filter((item: any) => !savedFilter?.filters?.status?.includes(item.label))
                  .map((item: any) => item.label),
              ]
            : updatedSelectedStatus.length > 0
            ? updatedSelectedStatus.map((item: any) => item.label)
            : [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? savedFilter?.filters?.project
            : selectedProject.map((item: any) => item.label) || [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? savedFilter?.filters?.assignee
            : selectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? savedFilter?.filters?.workflow
            : selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    const handleAssigneeChange = (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const checked = event.target.checked;

      // Update the main assignee list
      const updatedItems = assignees.map((assigneeItem) =>
        assigneeItem.id === id ? { ...assigneeItem, checked } : assigneeItem
      );

      let updatedSelectedAssignee: any;
      if (checked) {
        const selectedAssigneeItem = updatedItems.find((assigneeItem) => assigneeItem.id === id);
        updatedSelectedAssignee = selectedAssigneeItem
          ? [...selectedAssignee, selectedAssigneeItem]
          : selectedAssignee;
      } else {
        updatedSelectedAssignee = selectedAssignee.filter((assigneeItem) => assigneeItem.id !== id);
      }

      setSelectedQuickFilter('');
      setSelectedAssignee(updatedSelectedAssignee);

      // Update both the assignees and filteredAssignees states
      setAssignees(updatedItems);
      setFilteredAssignee(
        updatedItems.filter((assignee) =>
          assignee.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );

      // Apply the filters based on whether it's in edit mode or not
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? savedFilter?.filters?.ticketType
            : selectedTicketType.map((item: any) => item.label) || [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? savedFilter?.filters?.status
            : selectedStatus.map((item: any) => item.label) || [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? savedFilter?.filters?.project
            : selectedProject.map((item: any) => item.label) || [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? [
                ...savedFilter?.filters?.assignee?.filter((item: string) =>
                  updatedSelectedAssignee.some((selected: any) => selected.label === item)
                ),
                ...updatedSelectedAssignee
                  .filter((item: any) => !savedFilter?.filters?.assignee?.includes(item.label))
                  .map((item: any) => item.label),
              ]
            : updatedSelectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? savedFilter?.filters?.workflow
            : selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    const handleWorkflowChange = (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const checked = event.target.checked;

      // Update the main workflow list
      const updatedItems = workflow.map((workflowItem) =>
        workflowItem.id === id ? { ...workflowItem, checked } : workflowItem
      );

      let updatedSelectedWorkflow: any;
      if (checked) {
        // Add the workflow object to the array if checked
        const selectedWorkflowItem = updatedItems.find((workflowItem) => workflowItem.id === id);
        updatedSelectedWorkflow = selectedWorkflowItem
          ? [...selectedWorkflow, selectedWorkflowItem]
          : selectedWorkflow;
      } else {
        // Remove the workflow object from the array if unchecked
        updatedSelectedWorkflow = selectedWorkflow.filter((workflowItem) => workflowItem.id !== id); // Use selectedWorkflow instead of selectedAssignee
      }

      setSelectedQuickFilter('');
      setSelectedWorkflow(updatedSelectedWorkflow);

      // Update both the workflows and filteredWorkflows states
      setWorkflow(updatedItems);
      setFilteredWorkflow(
        updatedItems.filter((workflow) =>
          workflow.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );

      // Apply the filters based on whether it's in edit mode or not
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? savedFilter?.filters?.ticketType
            : selectedTicketType.map((item: any) => item.label) || [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? savedFilter?.filters?.status
            : selectedStatus.map((item: any) => item.label) || [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? savedFilter?.filters?.project
            : selectedProject.map((item: any) => item.label) || [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? savedFilter?.filters?.assignee
            : selectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? [
                ...savedFilter?.filters?.workflow?.filter((item: string) =>
                  updatedSelectedWorkflow.some((selected: any) => selected.label === item)
                ),
                ...updatedSelectedWorkflow
                  .filter((item: any) => !savedFilter?.filters?.workflow?.includes(item.label))
                  .map((item: any) => item.label),
              ]
            : updatedSelectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    const handlePriorityFilterChange =
      (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
        const checked = event.target.checked;

        // Update the main priority filter list
        const updatedItems = priorityFilter.map((priorityFilter) =>
          priorityFilter.id === id ? { ...priorityFilter, checked } : priorityFilter
        );

        let updatedSelectedPriorityFilter: any;
        if (checked) {
          // Add the priority filter object to the array if checked
          const selectedPriorityFilterItem = updatedItems.find(
            (priorityFilterItem) => priorityFilterItem.id === id
          );
          updatedSelectedPriorityFilter = selectedPriorityFilterItem
            ? [...selectedPriorityFilter, selectedPriorityFilterItem]
            : selectedPriorityFilter;
        } else {
          // Remove the priority filter object from the array if unchecked
          updatedSelectedPriorityFilter = selectedPriorityFilter.filter(
            (priorityFilterItem) => priorityFilterItem.id !== id
          );
        }

        setSelectedQuickFilter('');
        setSelectedPriorityFilter(updatedSelectedPriorityFilter);
        setPriorityFilter(updatedItems);
        setFilteredPriorityFilter(
          updatedItems.filter((priorityFilter) =>
            priorityFilter.label.toLowerCase().includes(searchTerm.toLowerCase())
          )
        );
        // Apply the filters based on whether it's in edit mode or not
        const savedFilter = isEdit
          ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
          : null;

        applyFilters({
          ticketType:
            isEdit && savedFilter?.filters?.ticketType?.length > 0
              ? savedFilter?.filters?.ticketType
              : selectedTicketType.map((item: any) => item.label) || [],
          status:
            isEdit && savedFilter?.filters?.status?.length > 0
              ? savedFilter?.filters?.status
              : selectedStatus.map((item: any) => item.label) || [],
          project:
            isEdit && savedFilter?.filters?.project?.length > 0
              ? savedFilter?.filters?.project
              : selectedProject.map((item: any) => item.label) || [],
          assignee:
            isEdit && savedFilter?.filters?.assignee?.length > 0
              ? savedFilter?.filters?.assignee
              : selectedAssignee.map((item: any) => item.label) || [],
          workflow:
            isEdit && savedFilter?.filters?.workflow?.length > 0
              ? savedFilter?.filters?.workflow
              : selectedWorkflow.map((item: any) => item.label) || [],
          priorityFilter:
            isEdit && savedFilter?.filters?.priorityFilter?.length > 0
              ? [
                  ...savedFilter?.filters?.priorityFilter?.filter((item: string) =>
                    updatedSelectedPriorityFilter.some((selected: any) => selected.label === item)
                  ),
                  ...updatedSelectedPriorityFilter
                    .filter((item: any) => !savedFilter?.filters?.priorityFilter?.includes(item.label))
                    .map((item: any) => item.label),
                ]
              : updatedSelectedPriorityFilter.length > 0
              ? updatedSelectedPriorityFilter.map((item: any) => item.label)
              : [],
          location:
            isEdit && savedFilter?.filters?.location?.length > 0
              ? savedFilter?.filters?.location
              : selectedLocation.map((item: any) => item.label) || [],
          date: selectedDate, // Add the selected date to filters
        });
      };

    const handleLocationChange = (id: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
      const checked = event.target.checked;

      // Update the main projects list
      const updatedItems = location.map((location) =>
        location.id === id ? { ...location, checked } : location
      );

      let updatedSelectedLocation: any;
      if (checked) {
        // Add the project object to the array if checked
        const selectedlocationItem = updatedItems.find((locationItem) => locationItem.id === id);
        updatedSelectedLocation = selectedlocationItem
          ? [...selectedLocation, selectedlocationItem]
          : selectedLocation;
      } else {
        // Remove the project object from the array if unchecked
        updatedSelectedLocation = selectedLocation.filter((locationItem) => locationItem.id !== id);
      }
      setSelectedQuickFilter('');
      setSelectedLocation(updatedSelectedLocation);
      setLocation(updatedItems);
      setFilteredLocation(
        updatedItems.filter((location) =>
          location.label.toLowerCase().includes(searchTerm.toLowerCase())
        )
      );
      // Apply the filters based on whether it's in edit mode or not
      const savedFilter = isEdit
        ? savedFilters.find((filter) => filter.id === selectedFilter?.id)
        : null;

      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? savedFilter?.filters?.ticketType
            : selectedTicketType.map((item: any) => item.label) || [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? savedFilter?.filters?.status
            : selectedStatus.map((item: any) => item.label) || [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? savedFilter?.filters?.project
            : selectedProject.map((item: any) => item.label) || [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? savedFilter?.filters?.assignee
            : selectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? savedFilter?.filters?.workflow
            : selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : updatedSelectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      });
    };

    const handleDateChange = (date: Date | null) => {
      setSelectedQuickFilter('');
      setSelectedDate(date);

      applyFilters({
        ticketType:
          isEdit && savedFilter?.filters?.ticketType?.length > 0
            ? savedFilter?.filters?.ticketType
            : selectedTicketType.map((item: any) => item.label) || [],
        status:
          isEdit && savedFilter?.filters?.status?.length > 0
            ? savedFilter?.filters?.status
            : selectedStatus.map((item: any) => item.label) || [],
        project:
          isEdit && savedFilter?.filters?.project?.length > 0
            ? savedFilter?.filters?.project
            : selectedProject.map((item: any) => item.label) || [],
        assignee:
          isEdit && savedFilter?.filters?.assignee?.length > 0
            ? savedFilter?.filters?.assignee
            : selectedAssignee.map((item: any) => item.label) || [],
        workflow:
          isEdit && savedFilter?.filters?.workflow?.length > 0
            ? savedFilter?.filters?.workflow
            : selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter:
          isEdit && savedFilter?.filters?.priorityFilter?.length > 0
            ? savedFilter?.filters?.priorityFilter
            : selectedPriorityFilter.map((item: any) => item.label) || [],
        location:
          isEdit && savedFilter?.filters?.location?.length > 0
            ? savedFilter?.filters?.location
            : selectedLocation.map((item: any) => item.label) || [],
        date: date, // Add the selected date to filters
      });
    };

    const handleSeeMoreClick = (event: any, type: string) => {
      const elem = event.target.parentNode.previousElementSibling;
      const currentHeight = elem.style.maxHeight;

      if (currentHeight === '228px' || currentHeight === '') {
        elem.style.maxHeight = 'none';
      } else {
        elem.style.maxHeight = '228px';
      }

      if (type === 'ticket') {
        setShowMoreTicket(!isShowMoreTicket);
      } else if (type === 'workflow') {
        setShowMoreWorkflow(!isShowMoreWorkflow);
      } else if (type === 'status') {
        setShowMoreStatus(!isShowMoreStatus);
      } else if (type === 'priority') {
        setShowMorePriority(!isShowMorePriority);
      } else if (type === 'assignee') {
        setShowMoreAssignee(!isShowMoreAssignee);
      } else if (type === 'project') {
        setShowMoreProject(!isShowMoreProject);
      }
      //setShowMore(!isShowMore);
    };

    const handleClearAll = () => {
      // Helper function to sort items alphabetically by label
      const sortAlphabetically = (items: any[]) => {
        return [...items].sort((a, b) => a.label.localeCompare(b.label));
      };

      // Reset projects and sort them alphabetically
      setProjects((prevProjects) => {
        const updatedProjects = prevProjects.map((project) => ({
          ...project,
          checked: false, // Uncheck all
        }));
        return sortAlphabetically(updatedProjects);
      });

      // Reset status and sort alphabetically
      setStatus((prevStatus) => {
        const updatedStatus = prevStatus.map((statusItem) => ({
          ...statusItem,
          checked: false, // Uncheck all
        }));
        return sortAlphabetically(updatedStatus);
      });

      // Reset ticket types and sort alphabetically
      setTicketsType((prevTicketsType) => {
        const updatedTicketsType = prevTicketsType.map((ticketType) => ({
          ...ticketType,
          checked: false, // Uncheck all
        }));
        return sortAlphabetically(updatedTicketsType);
      });

      setAssignees((prevAssignees) => {
        const updatedAssignee = prevAssignees.map((assignee) => ({
          ...assignee,
          checked: false, // Uncheck all
        }));
        return sortAlphabetically(updatedAssignee);
      });

      setWorkflow((prevWorlflow) => {
        const updatedWorkflow = prevWorlflow.map((workflow) => ({
          ...workflow,
          checked: false, // Uncheck all
        }));
        return sortAlphabetically(updatedWorkflow);
      });

      setPriorityFilter((prevPriorityFilter) => {
        const updatedpriorityFilter = prevPriorityFilter.map((priorityFilter) => ({
          ...priorityFilter,
          checked: false, // Uncheck all
        }));
        return sortAlphabetically(updatedpriorityFilter);
      });

      setLocation((prevLocation) => {
        const updatedLocation = prevLocation.map((location) => ({
          ...location,
          checked: false, // Uncheck all
        }));
        return sortAlphabetically(updatedLocation);
      });
      // Reset selected filter states
      setSelectedTicketType([]);
      setSelectedStatus([]);
      setSelectedProject([]);
      setSelectedAssignee([]);
      setSelectedWorkflow([]);
      setSelectedPriorityFilter([]);
      setSelectedLocation([]);
      setSelectedDate(null);
      setSelectedQuickFilter('');
      const filters = {
        ticketType: [] as any[],
        status: [] as any[],
        project: [] as any[],
        assignee: [] as any[],
        workflow: [] as any[],
        priority: [] as any[],
        location: [] as any[],
        date: null as any, // Add the selected date to filters
      };
      onApplyFilters(filters);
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
      const filters = {
        ticketType: selectedTicketType.map((item: any) => item.label) || [], // Handling multiple ticket types
        status: selectedStatus.map((item: any) => item.label) || [], // Handling multiple statuses if applicable
        project: selectedProject.map((item: any) => item.label) || [], // Handling multiple projects
        assignee: selectedAssignee.map((item: any) => item.label) || [],
        workflow: selectedWorkflow.map((item: any) => item.label) || [],
        priorityFilter: selectedPriorityFilter.map((item: any) => item.label) || [],
        location: selectedLocation.map((item: any) => item.label) || [],
        date: selectedDate, // Add the selected date to filters
      };

      console.log('Filters:', filters);
      onApplyFilters(filters); // Pass the filters to the parent component
      onClose(); // Close the panel
    };

    const handleClear = () => {
      if (selectedFilter) {
        setSelectedFilter(null); // Clear the selected filter by setting it to null
        handleClearAll();
      }
    };

    const handleSaveEditedFilters = () => {
      if (selectedFilter) {
        const filterIndex = savedFilters.findIndex((filter) => filter.id === selectedFilter.id);

        if (filterIndex !== -1) {
          const updatedFilters = {
            ...savedFilters[filterIndex], // Keep other properties of the saved filter
            name: selectedFilter.name, // Update the name field from selectedFilter
            filters: {
              project: projects.filter((item) => item.checked).map((item) => item.label),
              ticketType: ticketsType.filter((item) => item.checked).map((item) => item.label),
              status: status.filter((item) => item.checked).map((item) => item.label),
              assignee: assignees.filter((item) => item.checked).map((item) => item.label),
              workflow: workflow.filter((item) => item.checked).map((item) => item.label),
              priorityFilter: priorityFilter
                .filter((item) => item.checked)
                .map((item) => item.label),
              location: location.filter((item) => item.checked).map((item) => item.label),
              date: selectedDate,
            },
          };

          const updatedSavedFilters = [...savedFilters];
          updatedSavedFilters[filterIndex] = updatedFilters;

          // Update the state with the new filters
          setSavedFilters(updatedSavedFilters);
          // handleApplySavedFilter();
        }
        setIsEdit(false);
        clearSearch();
        setInitialFilterTabvalue(0);
        onClose(); // Close the panel
        showSnackbar('success', 'Filter updated successfully.');
      }
    };

    const handleEditClicked = () => {
      setIsEdit(true);
      setIsView(false);
      setShowMoreTicket(true);
      setShowMoreWorkflow(true);
      setShowMoreStatus(true);
      setShowMorePriority(true);
      setShowMoreAssignee(true);
      setShowMoreProject(true);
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
      setShowMoreTicket(true);
      setShowMoreWorkflow(true);
      setShowMoreStatus(true);
      setShowMorePriority(true);
      setShowMoreAssignee(true);
      setShowMoreProject(true);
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
    const handleCloseView: any = () => {
      setIsView(false);
      clearSearch();
      setInitialFilterTabvalue(1);
      // handleClearAll();
    };
    useEffect(() => {
      const allProjectChecked = projects.every((item) => item.checked);
      const someProjectChecked = projects.some((item) => item.checked);

      setMasterProjectChecked(allProjectChecked);
      setIndeterminateProject(someProjectChecked && !allProjectChecked);

      const allTicketChecked = ticketsType.every((item) => item.checked);
      const someTicketChecked = ticketsType.some((item) => item.checked);

      setMasterTicketChecked(allTicketChecked);
      setIndeterminateTicket(someTicketChecked && !allTicketChecked);

      const allStatusChecked = status.every((item) => item.checked);
      const someStatusChecked = status.some((item) => item.checked);

      setMasterStatusChecked(allStatusChecked);
      setIndeterminateStatus(someStatusChecked && !allStatusChecked);

      const allAssigneeChecked = assignees.every((item) => item.checked);
      const someAssigneeChecked = assignees.some((item) => item.checked);

      setMasterAssigneeChecked(allAssigneeChecked);
      setIndeterminateAssignee(someAssigneeChecked && !allAssigneeChecked);

      const allWorkflowChecked = workflow.every((item) => item.checked);
      const someWorkflowChecked = workflow.some((item) => item.checked);

      setMasterWorkflowChecked(allWorkflowChecked);
      setIndeterminateWorkflow(someWorkflowChecked && !allWorkflowChecked);

      const allPriorityFilterChecked = priorityFilter.every((item) => item.checked);
      const somePriorityFilterChecked = priorityFilter.some((item) => item.checked);

      setMasterPriorityChecked(allPriorityFilterChecked);
      setIndeterminatePriority(somePriorityFilterChecked && !allPriorityFilterChecked);

      const allLocationChecked = location.every((item) => item.checked);
      const someLocationChecked = location.some((item) => item.checked);

      setMasterLocationChecked(allLocationChecked);
      setIndeterminateLocation(someLocationChecked && !allLocationChecked);
    }, [projects, ticketsType, status, assignees, workflow, priorityFilter, location]);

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
                            //setMenuOpen(false); // Close the menu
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
                                      handleCollapsedAll();
                                      // setMenuOpen(false); // Close the menu
                                    },
                                  }
                                : {
                                    title: 'Expand All',
                                    icon: faAnglesDown,
                                    onClick: () => {
                                      handleExpandAll();
                                      // setMenuOpen(false); // Close the menu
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
                                  //setMenuOpen(false); // Close the menu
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
                                            // onClick={() => {
                                            //   handleIconClick(setCustomMenuOpen); // Pass setOpenMenu here
                                            // }}
                                            onClick={() => {
                                              handleIconClick();
                                              // setMenuOpen(false); // Close the menu after icon click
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
                      <Scrollbar sx={{ height: 'calc(100vh - 210px)' }}>
                        <Stack
                          pt={2}
                          spacing={2}
                        >
                          {/* Quick Filter Accordion */}
                          {(searchTerm === '' || showQuickFilterAccordion) && (
                            <Accordion
                              defaultExpanded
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
                                  {/* Render only the filtered quick filter labels */}
                                  {filteredQuickFilterLabels.map(({ value, label }) => (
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

                          {/* Ticket Type Accordion */}
                          {(searchTerm === '' || showTicketTypeAccordian) && (
                            <Accordion
                              expanded={
                                isTicketAccordionExpanded ||
                                (!!searchTerm && showTicketTypeAccordian)
                              }
                              onChange={handleTicketAccordionToggle}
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
                                <FormControlLabel
                                  onClick={(e) => e.stopPropagation()}
                                  label={
                                    <Typography
                                      color={
                                        ticketsType.some((item) => item.checked)
                                          ? 'primary.main'
                                          : 'text.primary'
                                      }
                                      variant="button"
                                    >
                                      Ticket Type
                                    </Typography>
                                  }
                                  control={
                                    <Checkbox
                                      checked={masterTicketChecked}
                                      indeterminate={indeterminateTicket}
                                      onChange={handleTicketMasterChange}
                                    />
                                  }
                                />
                              </AccordionSummary>
                              <AccordionDetails sx={{ px: '0px !important' }}>
                                <Stack gap={1}>
                                  <Stack
                                    gap={0.5}
                                    sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                    pl={1}
                                  >
                                    {(searchTerm ? filteredTickets : displayedTicketItems).map(
                                      (item) => (
                                        <Stack
                                          sx={{
                                            position: 'relative',
                                            width: '100%',
                                          }}
                                          key={item.id}
                                        >
                                          <FormControlLabel
                                            sx={{
                                              backgroundColor: item.checked
                                                ? 'primary.lightest'
                                                : 'transparent',
                                              marginRight: 0,
                                              paddingRight: '58px',
                                              borderRadius: '4px',
                                              height: '32px',
                                            }}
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
                                            control={
                                              <Checkbox
                                                checked={item.checked}
                                                onChange={handleTicketsChange(item.id)}
                                              />
                                            }
                                          />
                                          {/* <Stack sx={{ position: 'absolute', right: '8px', top: '10px' }}>
                                      <Chip
                                        label={
                                          <Typography variant="caption">{formatNumber(item.count)}</Typography>
                                        }
                                        variant="outlined"
                                        color="primary"
                                        sx={{
                                          backgroundColor: 'common.white',
                                          height: '24px',
                                          width: '42px',
                                        }}
                                      />
                                    </Stack> */}
                                          <Stack
                                            sx={{ position: 'absolute', right: '8px', top: '5px' }}
                                          >
                                            <Chip
                                              label={
                                                <Typography
                                                  variant="caption"
                                                  sx={{ color: 'primary.main', fontSize: '12px' }}
                                                >
                                                  {formatNumber(item.count)}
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
                                      )
                                    )}
                                  </Stack>
                                  {!searchTerm && ticketsType.length > 5 && (
                                    <Link
                                      sx={{ cursor: 'pointer', px: 1 }}
                                      onClick={(e) => handleSeeMoreClick(e, 'ticket')}
                                    >
                                      <Typography
                                        variant="body2"
                                        color="text.secondary"
                                      >
                                        {isShowMoreTicket ? 'Show more' : 'Show less'}
                                      </Typography>
                                    </Link>
                                  )}
                                </Stack>
                              </AccordionDetails>
                            </Accordion>
                          )}
                          {/*Workflow Accordion */}
                          {(searchTerm === '' || showWorkflowAccordian) && (
                            <Accordion
                              expanded={
                                isWorkflowAccordionExpanded ||
                                (!!searchTerm && showWorkflowAccordian)
                              }
                              onChange={handleWorkflowAccordionToggle}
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
                                <FormControlLabel
                                  onClick={(e) => e.stopPropagation()}
                                  label={
                                    <Typography
                                      color={
                                        workflow.some((item) => item.checked)
                                          ? 'primary.main'
                                          : 'text.primary'
                                      }
                                      variant="button"
                                    >
                                      Workflow
                                    </Typography>
                                  }
                                  control={
                                    <Checkbox
                                      checked={masterWorkflowChecked}
                                      indeterminate={indeterminateWorkflow}
                                      onChange={handleWorkflowMasterChange}
                                    />
                                  }
                                />
                              </AccordionSummary>
                              <AccordionDetails sx={{ px: '0px !important' }}>
                                <Stack gap={1}>
                                  <Stack
                                    gap={0.5}
                                    sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                    pl={1}
                                  >
                                    {(searchTerm ? filteredWorkflow : displayedWorkflowItems).map(
                                      (item) => (
                                        <Stack
                                          sx={{
                                            position: 'relative',
                                            width: '100%',
                                          }}
                                          key={item.id}
                                        >
                                          <FormControlLabel
                                            sx={{
                                              backgroundColor: item.checked
                                                ? 'primary.lightest'
                                                : 'transparent',
                                              marginRight: 0,
                                              paddingRight: '58px',
                                              borderRadius: '4px',
                                              height: '32px',
                                            }}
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
                                            control={
                                              <Checkbox
                                                checked={item.checked}
                                                onChange={handleWorkflowChange(item.id)}
                                              />
                                            }
                                          />
                                          <Stack
                                            sx={{ position: 'absolute', right: '8px', top: '5px' }}
                                          >
                                            <Chip
                                              label={
                                                <Typography
                                                  variant="caption"
                                                  sx={{ color: 'primary.main', fontSize: '12px' }}
                                                >
                                                  {formatNumber(item.count)}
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
                                      )
                                    )}
                                  </Stack>
                                  {!searchTerm && workflow.length > 5 && (
                                    <Link
                                      sx={{ cursor: 'pointer', px: 1 }}
                                      onClick={(e) => handleSeeMoreClick(e, 'workflow')}
                                    >
                                      <Typography
                                        variant="body2"
                                        color="text.secondary"
                                      >
                                        {isShowMoreWorkflow ? 'Show more' : 'Show less'}
                                      </Typography>
                                    </Link>
                                  )}
                                </Stack>
                              </AccordionDetails>
                            </Accordion>
                          )}
                          {/* Status Accordion */}
                          {(searchTerm === '' || showStatusAccordian) && (
                            <Accordion
                              expanded={
                                isStatusAccordionExpanded || (!!searchTerm && showStatusAccordian)
                              }
                              onChange={handleStatusAccordionToggle}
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
                                <FormControlLabel
                                  onClick={(e) => e.stopPropagation()}
                                  label={
                                    <Typography
                                      color={
                                        status.some((item) => item.checked)
                                          ? 'primary.main'
                                          : 'text.primary'
                                      }
                                      variant="button"
                                    >
                                      Status
                                    </Typography>
                                  }
                                  control={
                                    <Checkbox
                                      checked={masterStatusChecked}
                                      indeterminate={indeterminateStatus}
                                      onChange={handleStatusMasterChange}
                                    />
                                  }
                                />
                              </AccordionSummary>
                              <AccordionDetails sx={{ px: '0px !important' }}>
                                <Stack gap={1}>
                                  <Stack
                                    gap={0.5}
                                    sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                    pl={1}
                                  >
                                    {(searchTerm ? filteredStatus : displayedStatusItems).map(
                                      (item) => (
                                        <Stack
                                          sx={{
                                            position: 'relative',
                                            width: '100%',
                                          }}
                                          key={item.id}
                                        >
                                          <FormControlLabel
                                            sx={{
                                              backgroundColor: item.checked
                                                ? 'primary.lightest'
                                                : 'transparent',
                                              marginRight: 0,
                                              paddingRight: '58px',
                                              borderRadius: '4px',
                                              height: '32px',
                                            }}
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
                                            control={
                                              <Checkbox
                                                checked={item.checked}
                                                onChange={handleStatusChange(item.id)}
                                              />
                                            }
                                          />
                                          <Stack
                                            sx={{ position: 'absolute', right: '8px', top: '5px' }}
                                          >
                                            <Chip
                                              label={
                                                <Typography
                                                  variant="caption"
                                                  sx={{ color: 'primary.main', fontSize: '12px' }}
                                                >
                                                  {formatNumber(item.count)}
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
                                      )
                                    )}
                                  </Stack>
                                  {!searchTerm && status.length > 5 && (
                                    <Link
                                      sx={{ cursor: 'pointer', px: 1 }}
                                      onClick={(e) => handleSeeMoreClick(e, 'status')}
                                    >
                                      <Typography
                                        variant="body2"
                                        color="text.secondary"
                                      >
                                        {isShowMoreStatus ? 'Show more' : 'Show less'}
                                      </Typography>
                                    </Link>
                                  )}
                                </Stack>
                              </AccordionDetails>
                            </Accordion>
                          )}
                          {/*Priority Accordion */}
                          {(searchTerm === '' || showPriorityFilterAccordian) && (
                            <Accordion
                              expanded={
                                isPriorityFilterAccordionExpanded ||
                                (!!searchTerm && showPriorityFilterAccordian)
                              }
                              onChange={handlePriorityFilterAccordionToggle}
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
                                <FormControlLabel
                                  onClick={(e) => e.stopPropagation()}
                                  label={
                                    <Typography
                                      color={
                                        priorityFilter.some((item) => item.checked)
                                          ? 'primary.main'
                                          : 'text.primary'
                                      }
                                      variant="button"
                                    >
                                      Priority
                                    </Typography>
                                  }
                                  control={
                                    <Checkbox
                                      checked={masterPriorityChecked}
                                      indeterminate={indeterminatePriority}
                                      onChange={handlePriorityFilterMasterChange}
                                    />
                                  }
                                />
                              </AccordionSummary>
                              <AccordionDetails sx={{ px: '0px !important' }}>
                                <Stack gap={1}>
                                  <Stack
                                    gap={0.5}
                                    sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                    pl={1}
                                  >
                                    {(searchTerm
                                      ? filteredPriorityFilter
                                      : displayedPriorityItems
                                    ).map((item) => (
                                      <Stack
                                        sx={{
                                          position: 'relative',
                                          width: '100%',
                                        }}
                                        key={item.id}
                                      >
                                        <FormControlLabel
                                          sx={{
                                            backgroundColor: item.checked
                                              ? 'primary.lightest'
                                              : 'transparent',
                                            marginRight: 0,
                                            paddingRight: '58px',
                                            borderRadius: '4px',
                                            height: '32px',
                                          }}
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
                                          control={
                                            <Checkbox
                                              checked={item.checked}
                                              onChange={handlePriorityFilterChange(item.id)}
                                            />
                                          }
                                        />
                                        <Stack
                                          sx={{ position: 'absolute', right: '8px', top: '5px' }}
                                        >
                                          <Chip
                                            label={
                                              <Typography
                                                variant="caption"
                                                sx={{ color: 'primary.main', fontSize: '12px' }}
                                              >
                                                {formatNumber(item.count)}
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
                                  {!searchTerm && priorityFilter.length > 5 && (
                                    <Link
                                      sx={{ cursor: 'pointer', px: 1 }}
                                      onClick={(e) => handleSeeMoreClick(e, 'priority')}
                                    >
                                      <Typography
                                        variant="body2"
                                        color="text.secondary"
                                      >
                                        {isShowMorePriority ? 'Show more' : 'Show less'}
                                      </Typography>
                                    </Link>
                                  )}
                                </Stack>
                              </AccordionDetails>
                            </Accordion>
                          )}
                          {/* Created by Accordion */}
                          {(searchTerm === '' || showAssigneeAccordian) && (
                            <Accordion
                              expanded={
                                isAssigneeAccordionExpanded ||
                                (!!searchTerm && showAssigneeAccordian)
                              }
                              onChange={handleAssigneeAccordionToggle}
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
                                <FormControlLabel
                                  onClick={(e) => e.stopPropagation()}
                                  label={
                                    <Typography
                                      color={
                                        assignees.some((item) => item.checked)
                                          ? 'primary.main'
                                          : 'text.primary'
                                      }
                                      variant="button"
                                    >
                                      Created By
                                    </Typography>
                                  }
                                  control={
                                    <Checkbox
                                      checked={masterAssigneeChecked}
                                      indeterminate={indeterminateAssignee}
                                      onChange={handleAssigneeMasterChange}
                                    />
                                  }
                                />
                              </AccordionSummary>
                              <AccordionDetails sx={{ px: '0px !important' }}>
                                <Stack gap={1}>
                                  <Stack
                                    gap={0.5}
                                    sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                    pl={1}
                                  >
                                    {(searchTerm ? filteredAssignee : displayedAssigneeItems).map(
                                      (item) => (
                                        <Stack
                                          sx={{
                                            position: 'relative',
                                            width: '100%',
                                          }}
                                          key={item.id}
                                        >
                                          <FormControlLabel
                                            sx={{
                                              backgroundColor: item.checked
                                                ? 'primary.lightest'
                                                : 'transparent',
                                              marginRight: 0,
                                              paddingRight: '58px',
                                              borderRadius: '4px',
                                              height: '32px',
                                            }}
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
                                            control={
                                              <Checkbox
                                                checked={item.checked}
                                                onChange={handleAssigneeChange(item.id)}
                                              />
                                            }
                                          />
                                          <Stack
                                            sx={{ position: 'absolute', right: '8px', top: '5px' }}
                                          >
                                            <Chip
                                              label={
                                                <Typography
                                                  variant="caption"
                                                  sx={{ color: 'primary.main', fontSize: '12px' }}
                                                >
                                                  {formatNumber(item.count)}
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
                                      )
                                    )}
                                  </Stack>
                                  {!searchTerm && assignees.length > 5 && (
                                    <Link
                                      sx={{ cursor: 'pointer', px: 1 }}
                                      onClick={(e) => handleSeeMoreClick(e, 'assignee')}
                                    >
                                      <Typography
                                        variant="body2"
                                        color="text.secondary"
                                      >
                                        {isShowMoreAssignee ? 'Show more' : 'Show less'}
                                      </Typography>
                                    </Link>
                                  )}
                                </Stack>
                              </AccordionDetails>
                            </Accordion>
                          )}
                          {/* Project Accordion */}
                          {(searchTerm === '' || showProjectsAccordian) && (
                            <Accordion
                              expanded={
                                isProjectAccordionExpanded ||
                                (!!searchTerm && showProjectsAccordian)
                              }
                              onChange={handleProjectAccordionToggle}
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
                                <FormControlLabel
                                  onClick={(e) => e.stopPropagation()}
                                  label={
                                    <Typography
                                      color={
                                        projects.some((item) => item.checked)
                                          ? 'primary.main'
                                          : 'text.primary'
                                      }
                                      variant="button"
                                    >
                                      Project
                                    </Typography>
                                  }
                                  control={
                                    <Checkbox
                                      checked={masterProjectChecked}
                                      indeterminate={indeterminateProject}
                                      onChange={handleProjectMasterChange}
                                    />
                                  }
                                />
                              </AccordionSummary>
                              <AccordionDetails sx={{ px: '0px !important' }}>
                                <Stack gap={1}>
                                  <Stack
                                    gap={0.5}
                                    sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                    pl={1}
                                  >
                                    {(searchTerm ? filteredProjects : displayedProjectItems).map(
                                      (item) => (
                                        <Stack
                                          sx={{
                                            position: 'relative',
                                            width: '100%',
                                          }}
                                          key={item.id}
                                        >
                                          <FormControlLabel
                                            sx={{
                                              backgroundColor: item.checked
                                                ? 'primary.lightest'
                                                : 'transparent',
                                              marginRight: 0,
                                              paddingRight: '58px',
                                              borderRadius: '4px',
                                              height: '32px',
                                            }}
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
                                            control={
                                              <Checkbox
                                                checked={item.checked}
                                                onChange={handleProjectChange(item.id)}
                                              />
                                            }
                                          />
                                          <Stack
                                            sx={{ position: 'absolute', right: '8px', top: '5px' }}
                                          >
                                            <Chip
                                              label={
                                                <Typography
                                                  variant="caption"
                                                  sx={{ color: 'primary.main', fontSize: '12px' }}
                                                >
                                                  {formatNumber(item.count)}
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
                                      )
                                    )}
                                  </Stack>
                                  {!searchTerm && projects.length > 5 && (
                                    <Link
                                      sx={{ cursor: 'pointer', px: 1 }}
                                      onClick={(e) => handleSeeMoreClick(e, 'project')}
                                    >
                                      <Typography
                                        variant="body2"
                                        color="text.secondary"
                                      >
                                        {isShowMoreProject ? 'Show more' : 'Show less'}
                                      </Typography>
                                    </Link>
                                  )}
                                </Stack>
                              </AccordionDetails>
                            </Accordion>
                          )}
                          <LocalizationProvider dateAdapter={AdapterDayjs}>
                            {/* Date Range Picker */}
                            {showLastActivity && (
                              <DateRangePicker
                                slots={{ field: SingleInputDateRangeField }}
                                slotProps={{
                                  textField: {
                                    label: 'Last Activity Performed', // The label appears outside the input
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
                            )}
                            {/* Single Date Picker */}
                            {showCreatedOn && (
                              <DatePicker
                                className="no-label-date-field"
                                sx={{ width: '100%' }}
                                value={selectedDate}
                                onChange={handleDateChange}
                                slotProps={{
                                  textField: {
                                    label: 'Created On', // Label for Single Date Picker
                                    placeholder: 'Created On',
                                    variant: 'outlined',
                                  },
                                }}
                              />
                            )}
                          </LocalizationProvider>
                          {showTags && (
                            <Autocomplete
                              multiple
                              id="tags-outlined"
                              options={tagsList}
                              getOptionLabel={(option) => option.name}
                              value={value}
                              onChange={(event, newValue) => {
                                setValue(newValue as Tag[]);
                              }}
                              renderTags={(value, getTagProps) => (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                  {value.map((option, index) => (
                                    <Chip
                                      key={option.id ?? index} // Provide unique key, ideally option.id or fallback to index
                                      label={option.name}
                                      onDelete={() => {
                                        const newValues = [...value];
                                        newValues.splice(index, 1);
                                        setValue(newValues);
                                      }}
                                      sx={{
                                        backgroundColor: 'primary.light', // Light blue background for selected tags
                                        color: 'primary.main', // Primary color for the tag text
                                        borderRadius: '12px', // Rounded corners for the tag
                                        '& .MuiChip-deleteIcon': {
                                          color: 'primary.main', // Make the delete icon the same color as the text
                                          fontSize: '20px', // Set the font size for the delete icon
                                        },
                                        height: '25px', //height of the chip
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
                          )}
                        </Stack>
                      </Scrollbar>
                    </Stack>
                  )}
                  {isEdit && !isView && (
                    <>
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
                        {/* <OutlinedInput
                        sx={{
                          width: '100%',
                          maxWidth: '100%',
                          minWidth: '285px',
                          mt: 1, // Add margin between filters and input
                        }}
                        value={selectedFilter?.name || ''} // Bind to selected filter's name (allow empty string when cleared)
                        onChange={
                          (e) =>
                            setSelectedFilter((prev) =>
                              prev ? { ...prev, name: e.target.value } : null
                            ) // Update the name in selected filter
                        }
                        placeholder="Edit filter name"
                        inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
                      /> */}
                        <Scrollbar sx={{ height: 'calc(100vh - 268px)' }}>
                          <Stack
                            pt={2}
                            spacing={2}
                          >
                            {/* Quick Filter Accordion */}
                            {(searchTerm === '' || showQuickFilterAccordion) && (
                              <Accordion
                                defaultExpanded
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
                                    {/* Render only the filtered quick filter labels */}
                                    {filteredQuickFilterLabels.map(({ value, label }) => (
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
                            {/* Ticket Type Accordion */}
                            {(searchTerm === '' || showTicketTypeAccordian) && (
                              <Accordion
                                expanded={
                                  isTicketAccordionExpanded ||
                                  (!!searchTerm && showTicketTypeAccordian)
                                }
                                onChange={handleTicketAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          ticketsType.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Ticket Type
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterTicketChecked}
                                        indeterminate={indeterminateTicket}
                                        onChange={handleTicketMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {(searchTerm ? filteredTickets : displayedTicketItems).map(
                                        (item) => (
                                          <Stack
                                            sx={{
                                              position: 'relative',
                                              width: '100%',
                                            }}
                                            key={item.id}
                                          >
                                            <FormControlLabel
                                              sx={{
                                                backgroundColor: item.checked
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                                marginRight: 0,
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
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
                                              control={
                                                <Checkbox
                                                  checked={item.checked}
                                                  onChange={handleTicketsChange(item.id)}
                                                />
                                              }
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
                                                    sx={{ color: 'primary.main', fontSize: '12px' }}
                                                  >
                                                    {formatNumber(item.count)}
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
                                        )
                                      )}
                                    </Stack>
                                    {!searchTerm && ticketsType.length > 5 && (
                                      <Link
                                        sx={{ cursor: 'pointer', px: 1 }}
                                        onClick={(e) => handleSeeMoreClick(e, 'ticket')}
                                      >
                                        <Typography
                                          variant="body2"
                                          color="text.secondary"
                                        >
                                          {isShowMoreTicket ? 'Show more' : 'Show less'}
                                        </Typography>
                                      </Link>
                                    )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/*Workflow Accordion */}
                            {(searchTerm === '' || showWorkflowAccordian) && (
                              <Accordion
                                expanded={
                                  isWorkflowAccordionExpanded ||
                                  (!!searchTerm && showWorkflowAccordian)
                                }
                                onChange={handleWorkflowAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          workflow.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Workflow
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterWorkflowChecked}
                                        indeterminate={indeterminateWorkflow}
                                        onChange={handleWorkflowMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {(searchTerm ? filteredWorkflow : displayedWorkflowItems).map(
                                        (item) => (
                                          <Stack
                                            sx={{
                                              position: 'relative',
                                              width: '100%',
                                            }}
                                            key={item.id}
                                          >
                                            <FormControlLabel
                                              sx={{
                                                backgroundColor: item.checked
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                                marginRight: 0,
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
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
                                              control={
                                                <Checkbox
                                                  checked={item.checked}
                                                  onChange={handleWorkflowChange(item.id)}
                                                />
                                              }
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
                                                    sx={{ color: 'primary.main', fontSize: '12px' }}
                                                  >
                                                    {formatNumber(item.count)}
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
                                        )
                                      )}
                                    </Stack>
                                    {!searchTerm && workflow.length > 5 && (
                                      <Link
                                        sx={{ cursor: 'pointer', px: 1 }}
                                        onClick={(e) => handleSeeMoreClick(e, 'workflow')}
                                      >
                                        <Typography
                                          variant="body2"
                                          color="text.secondary"
                                        >
                                          {isShowMoreWorkflow ? 'Show more' : 'Show less'}
                                        </Typography>
                                      </Link>
                                    )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/* Status Accordion */}
                            {(searchTerm === '' || showStatusAccordian) && (
                              <Accordion
                                expanded={
                                  isStatusAccordionExpanded || (!!searchTerm && showStatusAccordian)
                                }
                                onChange={handleStatusAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          status.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Status
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterStatusChecked}
                                        indeterminate={indeterminateStatus}
                                        onChange={handleStatusMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {(searchTerm ? filteredStatus : displayedStatusItems).map(
                                        (item) => (
                                          <Stack
                                            sx={{
                                              position: 'relative',
                                              width: '100%',
                                            }}
                                            key={item.id}
                                          >
                                            <FormControlLabel
                                              sx={{
                                                backgroundColor: item.checked
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                                marginRight: 0,
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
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
                                              control={
                                                <Checkbox
                                                  checked={item.checked}
                                                  onChange={handleStatusChange(item.id)}
                                                />
                                              }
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
                                                    sx={{ color: 'primary.main', fontSize: '12px' }}
                                                  >
                                                    {formatNumber(item.count)}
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
                                        )
                                      )}
                                    </Stack>
                                    {!searchTerm && status.length > 5 && (
                                      <Link
                                        sx={{ cursor: 'pointer', px: 1 }}
                                        onClick={(e) => handleSeeMoreClick(e, 'status')}
                                      >
                                        <Typography
                                          variant="body2"
                                          color="text.secondary"
                                        >
                                          {isShowMoreStatus ? 'Show more' : 'Show less'}
                                        </Typography>
                                      </Link>
                                    )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/*Priority Accordion */}
                            {(searchTerm === '' || showPriorityFilterAccordian) && (
                              <Accordion
                                expanded={
                                  isPriorityFilterAccordionExpanded ||
                                  (!!searchTerm && showPriorityFilterAccordian)
                                }
                                onChange={handlePriorityFilterAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          priorityFilter.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Priority
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterPriorityChecked}
                                        indeterminate={indeterminatePriority}
                                        onChange={handlePriorityFilterMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {(searchTerm
                                        ? filteredPriorityFilter
                                        : displayedPriorityItems
                                      ).map((item) => (
                                        <Stack
                                          sx={{
                                            position: 'relative',
                                            width: '100%',
                                          }}
                                          key={item.id}
                                        >
                                          <FormControlLabel
                                            sx={{
                                              backgroundColor: item.checked
                                                ? 'primary.lightest'
                                                : 'transparent',
                                              marginRight: 0,
                                              paddingRight: '58px',
                                              borderRadius: '4px',
                                              height: '32px',
                                            }}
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
                                            control={
                                              <Checkbox
                                                checked={item.checked}
                                                onChange={handlePriorityFilterChange(item.id)}
                                              />
                                            }
                                          />
                                          <Stack
                                            sx={{ position: 'absolute', right: '8px', top: '5px' }}
                                          >
                                            <Chip
                                              label={
                                                <Typography
                                                  variant="caption"
                                                  sx={{ color: 'primary.main', fontSize: '12px' }}
                                                >
                                                  {formatNumber(item.count)}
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
                                    {!searchTerm && priorityFilter.length > 5 && (
                                      <Link
                                        sx={{ cursor: 'pointer', px: 1 }}
                                        onClick={(e) => handleSeeMoreClick(e, 'priority')}
                                      >
                                        <Typography
                                          variant="body2"
                                          color="text.secondary"
                                        >
                                          {isShowMorePriority ? 'Show more' : 'Show less'}
                                        </Typography>
                                      </Link>
                                    )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/* Created by Accordion */}
                            {(searchTerm === '' || showAssigneeAccordian) && (
                              <Accordion
                                expanded={
                                  isAssigneeAccordionExpanded ||
                                  (!!searchTerm && showAssigneeAccordian)
                                }
                                onChange={handleAssigneeAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          assignees.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Created By
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterAssigneeChecked}
                                        indeterminate={indeterminateAssignee}
                                        onChange={handleAssigneeMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {(searchTerm ? filteredAssignee : displayedAssigneeItems).map(
                                        (item) => (
                                          <Stack
                                            sx={{
                                              position: 'relative',
                                              width: '100%',
                                            }}
                                            key={item.id}
                                          >
                                            <FormControlLabel
                                              sx={{
                                                backgroundColor: item.checked
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                                marginRight: 0,
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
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
                                              control={
                                                <Checkbox
                                                  checked={item.checked}
                                                  onChange={handleAssigneeChange(item.id)}
                                                />
                                              }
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
                                                    sx={{ color: 'primary.main', fontSize: '12px' }}
                                                  >
                                                    {formatNumber(item.count)}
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
                                        )
                                      )}
                                    </Stack>
                                    {!searchTerm && assignees.length > 5 && (
                                      <Link
                                        sx={{ cursor: 'pointer', px: 1 }}
                                        onClick={(e) => handleSeeMoreClick(e, 'assignee')}
                                      >
                                        <Typography
                                          variant="body2"
                                          color="text.secondary"
                                        >
                                          {isShowMoreAssignee ? 'Show more' : 'Show less'}
                                        </Typography>
                                      </Link>
                                    )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/* Project Accordion */}
                            {(searchTerm === '' || showProjectsAccordian) && (
                              <Accordion
                                expanded={
                                  isProjectAccordionExpanded ||
                                  (!!searchTerm && showProjectsAccordian)
                                }
                                onChange={handleProjectAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          projects.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Project
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterProjectChecked}
                                        indeterminate={indeterminateProject}
                                        onChange={handleProjectMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {(searchTerm ? filteredProjects : displayedProjectItems).map(
                                        (item) => (
                                          <Stack
                                            sx={{
                                              position: 'relative',
                                              width: '100%',
                                            }}
                                            key={item.id}
                                          >
                                            <FormControlLabel
                                              sx={{
                                                backgroundColor: item.checked
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                                marginRight: 0,
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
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
                                              control={
                                                <Checkbox
                                                  checked={item.checked}
                                                  onChange={handleProjectChange(item.id)}
                                                />
                                              }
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
                                                    sx={{ color: 'primary.main', fontSize: '12px' }}
                                                  >
                                                    {formatNumber(item.count)}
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
                                        )
                                      )}
                                    </Stack>
                                    {!searchTerm && projects.length > 5 && (
                                      <Link
                                        sx={{ cursor: 'pointer', px: 1 }}
                                        onClick={(e) => handleSeeMoreClick(e, 'project')}
                                      >
                                        <Typography
                                          variant="body2"
                                          color="text.secondary"
                                        >
                                          {isShowMoreProject ? 'Show more' : 'Show less'}
                                        </Typography>
                                      </Link>
                                    )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                              {/* Date Range Picker */}
                              {showLastActivity && (
                                <DateRangePicker
                                  slots={{ field: SingleInputDateRangeField }}
                                  slotProps={{
                                    textField: {
                                      label: 'Last Activity Performed', // The label appears outside the input
                                      variant: 'outlined',
                                      // fullWidth: true, // Ensures the full width of the input field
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
                              )}
                              {/* Single Date Picker */}
                              {showCreatedOn && (
                                <DatePicker
                                  className="no-label-date-field"
                                  sx={{ width: '100%' }}
                                  value={selectedDate}
                                  onChange={handleDateChange}
                                  slotProps={{
                                    textField: {
                                      label: 'Created On', // Label for Single Date Picker
                                      placeholder: 'Created On',
                                      variant: 'outlined',
                                    },
                                  }}
                                />
                              )}
                            </LocalizationProvider>
                            {showTags && (
                              <Autocomplete
                                multiple
                                id="tags-outlined"
                                options={tagsList}
                                getOptionLabel={(option) => option.name}
                                value={value}
                                onChange={(event, newValue) => {
                                  setValue(newValue as Tag[]);
                                }}
                                renderTags={(value, getTagProps) => (
                                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                                    {value.map((option, index) => (
                                      <Chip
                                        key={option.id ?? index} // Provide unique key, ideally option.id or fallback to index
                                        label={option.name}
                                        onDelete={() => {
                                          const newValues = [...value];
                                          newValues.splice(index, 1);
                                          setValue(newValues);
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
                            )}
                          </Stack>
                        </Scrollbar>
                      </Stack>
                    </>
                  )}

                  {isView && (
                    <>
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

                        {/* <TextField
                        sx={{
                          width: '100%',
                          maxWidth: '100%',
                          minWidth: '285px',
                          mt: 0,
                          '& .MuiOutlinedInput-root': {
                            '& fieldset': {
                              border: 'none', // Remove the outline
                            },
                          },
                        }}
                        value={selectedFilter?.name || ''} // Safely access name, or default to an empty string if not available
                        InputProps={{
                          readOnly: true,
                        }}
                        // InputLabelProps={{
                        //   sx: {
                        //     fontSize: '12px', // Adjust the label font size here
                        //   },
                        // }}
                        variant="outlined"
                        placeholder="Selected filter name"
                        inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
                      /> */}

                        {/* <TextField
                        sx={{
                          width: '100%',
                          maxWidth: '100%',
                          minWidth: '285px',
                          mt: 1,
                          // '& .MuiOutlinedInput-root': {
                          //   '& fieldset': {
                          //     border: 'none', // Remove the outline
                          //   },
                          // },
                        }}
                        value={selectedFilter?.name || ''} // Safely access name, or default to an empty string if not available
                        InputProps={{
                          readOnly: true,
                        }}
                        variant="outlined"
                        placeholder="Selected filter name"
                        inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
                      /> */}

                        <Scrollbar sx={{ height: 'calc(100vh - 247px)' }}>
                          <Stack
                            pt={2}
                            spacing={2}
                          >
                            {/* Ticket Type Accordion */}
                            {showSavedTicketTypeAccordian && (
                              <Accordion
                                expanded={isTicketAccordionExpanded || !!searchTerm}
                                onChange={handleTicketAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          ticketsType.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Ticket Type
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterTicketChecked}
                                        indeterminate={indeterminateTicket}
                                        onChange={handleTicketMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {/* Only show the ticket types that are in savedFilter.filters.ticketType */}
                                      {(searchTerm ? filteredTickets : displayedTicketItems)
                                        .filter(
                                          (item) =>
                                            savedFilter?.filters?.ticketType?.includes(item.label)
                                        )
                                        .map((item) => (
                                          <Stack
                                            sx={{
                                              position: 'relative',
                                              width: '100%',
                                            }}
                                            key={item.id}
                                          >
                                            <FormControlLabel
                                              sx={{
                                                backgroundColor: item.checked
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                                marginRight: 0,
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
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
                                              control={
                                                <Checkbox
                                                  checked={item.checked}
                                                  onChange={handleTicketsChange(item.id)}
                                                />
                                              }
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
                                                    sx={{ color: 'primary.main', fontSize: '12px' }}
                                                  >
                                                    {formatNumber(item.count)}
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
                                    {!searchTerm &&
                                      savedFilter?.filters?.ticketType?.length > 5 && (
                                        <Link
                                          sx={{ cursor: 'pointer', px: 1 }}
                                          onClick={(e) => handleSeeMoreClick(e, 'ticket')}
                                        >
                                          <Typography
                                            variant="body2"
                                            color="text.secondary"
                                          >
                                            {isShowMoreTicket ? 'Show more' : 'Show less'}
                                          </Typography>
                                        </Link>
                                      )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/*Workflow Accordion */}
                            {showSavedWorkflowAccordian && (
                              <Accordion
                                expanded={isWorkflowAccordionExpanded || !!searchTerm}
                                onChange={handleWorkflowAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          ticketsType.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Workflow
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterWorkflowChecked}
                                        indeterminate={indeterminateWorkflow}
                                        onChange={handleWorkflowMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {(searchTerm ? filteredWorkflow : displayedWorkflowItems)
                                        .filter(
                                          (item) =>
                                            savedFilter?.filters?.workflow?.includes(item.label)
                                        )
                                        .map((item) => (
                                          <Stack
                                            sx={{
                                              position: 'relative',
                                              width: '100%',
                                            }}
                                            key={item.id}
                                          >
                                            <FormControlLabel
                                              sx={{
                                                backgroundColor: item.checked
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                                marginRight: 0,
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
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
                                              control={
                                                <Checkbox
                                                  checked={item.checked}
                                                  onChange={handleWorkflowChange(item.id)}
                                                />
                                              }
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
                                                    sx={{ color: 'primary.main', fontSize: '12px' }}
                                                  >
                                                    {formatNumber(item.count)}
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
                                    {!searchTerm && savedFilter?.filters?.workflow?.length > 5 && (
                                      <Link
                                        sx={{ cursor: 'pointer', px: 1 }}
                                        onClick={(e) => handleSeeMoreClick(e, 'workflow')}
                                      >
                                        <Typography
                                          variant="body2"
                                          color="text.secondary"
                                        >
                                          {isShowMoreWorkflow ? 'Show more' : 'Show less'}
                                        </Typography>
                                      </Link>
                                    )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/* Status Accordion */}
                            {showSavedStatusAccordian && (
                              <Accordion
                                expanded={isStatusAccordionExpanded || !!searchTerm}
                                onChange={handleStatusAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          ticketsType.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Status
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterStatusChecked}
                                        indeterminate={indeterminateStatus}
                                        onChange={handleStatusMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {/* Only show the statuses that are in savedFilter.filters.status */}
                                      {(searchTerm ? filteredStatus : displayedStatusItems)
                                        .filter(
                                          (item) =>
                                            savedFilter?.filters?.status?.includes(item.label)
                                        )
                                        .map((item) => (
                                          <Stack
                                            sx={{
                                              position: 'relative',
                                              width: '100%',
                                            }}
                                            key={item.id}
                                          >
                                            <FormControlLabel
                                              sx={{
                                                backgroundColor: item.checked
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                                marginRight: 0,
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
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
                                              control={
                                                <Checkbox
                                                  checked={item.checked}
                                                  onChange={handleStatusChange(item.id)} // Change handler is still present but checkbox is disabled
                                                />
                                              }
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
                                                    sx={{ color: 'primary.main', fontSize: '12px' }}
                                                  >
                                                    {formatNumber(item.count)}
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
                                    {!searchTerm && savedFilter?.filters?.status?.length > 5 && (
                                      <Link
                                        sx={{ cursor: 'pointer', px: 1 }}
                                        onClick={(e) => handleSeeMoreClick(e, 'status')}
                                      >
                                        <Typography
                                          variant="body2"
                                          color="text.secondary"
                                        >
                                          {isShowMoreStatus ? 'Show more' : 'Show less'}
                                        </Typography>
                                      </Link>
                                    )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/*Priority Accordion */}
                            {showSavedPriorityFilterAccordian && (
                              <Accordion
                                expanded={isPriorityFilterAccordionExpanded || !!searchTerm}
                                onChange={handlePriorityFilterAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          ticketsType.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Priority
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterPriorityChecked}
                                        indeterminate={indeterminatePriority}
                                        onChange={handlePriorityFilterMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {(searchTerm
                                        ? filteredPriorityFilter
                                        : displayedPriorityItems
                                      )
                                        .filter(
                                          (item) =>
                                            savedFilter?.filters?.priorityFilter?.includes(
                                              item.label
                                            )
                                        )
                                        .map((item) => (
                                          <Stack
                                            sx={{
                                              position: 'relative',
                                              width: '100%',
                                            }}
                                            key={item.id}
                                          >
                                            <FormControlLabel
                                              sx={{
                                                backgroundColor: item.checked
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                                marginRight: 0,
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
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
                                              control={
                                                <Checkbox
                                                  checked={item.checked}
                                                  onChange={handlePriorityFilterChange(item.id)}
                                                />
                                              }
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
                                                    sx={{ color: 'primary.main', fontSize: '12px' }}
                                                  >
                                                    {formatNumber(item.count)}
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
                                    {!searchTerm &&
                                      savedFilter?.filters?.priorityFilter?.length > 5 && (
                                        <Link
                                          sx={{ cursor: 'pointer', px: 1 }}
                                          onClick={(e) => handleSeeMoreClick(e, 'priority')}
                                        >
                                          <Typography
                                            variant="body2"
                                            color="text.secondary"
                                          >
                                            {isShowMorePriority ? 'Show more' : 'Show less'}
                                          </Typography>
                                        </Link>
                                      )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/* Created by Accordion */}
                            {showSavedAssigneeAccordian && (
                              <Accordion
                                expanded={isAssigneeAccordionExpanded || !!searchTerm}
                                onChange={handleAssigneeAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          ticketsType.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Created By
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterAssigneeChecked}
                                        indeterminate={indeterminateAssignee}
                                        onChange={handleAssigneeMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {(searchTerm ? filteredAssignee : displayedAssigneeItems)
                                        .filter(
                                          (item) =>
                                            savedFilter?.filters?.assignee?.includes(item.label)
                                        )
                                        .map((item) => (
                                          <Stack
                                            sx={{
                                              position: 'relative',
                                              width: '100%',
                                            }}
                                            key={item.id}
                                          >
                                            <FormControlLabel
                                              sx={{
                                                backgroundColor: item.checked
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                                marginRight: 0,
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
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
                                              control={
                                                <Checkbox
                                                  checked={item.checked}
                                                  onChange={handleAssigneeChange(item.id)}
                                                />
                                              }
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
                                                    sx={{ color: 'primary.main', fontSize: '12px' }}
                                                  >
                                                    {formatNumber(item.count)}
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
                                    {!searchTerm && savedFilter?.filters?.assignee?.length > 5 && (
                                      <Link
                                        sx={{ cursor: 'pointer', px: 1 }}
                                        onClick={(e) => handleSeeMoreClick(e, 'assignee')}
                                      >
                                        <Typography
                                          variant="body2"
                                          color="text.secondary"
                                        >
                                          {isShowMoreAssignee ? 'Show more' : 'Show less'}
                                        </Typography>
                                      </Link>
                                    )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}
                            {/* Project Accordion */}
                            {showSavedProjectsAccordian && (
                              <Accordion
                                expanded={isProjectAccordionExpanded || !!searchTerm}
                                onChange={handleProjectAccordionToggle}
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
                                  <FormControlLabel
                                    onClick={(e) => e.stopPropagation()}
                                    label={
                                      <Typography
                                        color={
                                          ticketsType.some((item) => item.checked)
                                            ? 'primary.main'
                                            : 'text.primary'
                                        }
                                        variant="button"
                                      >
                                        Project
                                      </Typography>
                                    }
                                    control={
                                      <Checkbox
                                        checked={masterProjectChecked}
                                        indeterminate={indeterminateProject}
                                        onChange={handleProjectMasterChange}
                                      />
                                    }
                                  />
                                </AccordionSummary>
                                <AccordionDetails sx={{ px: '0px !important' }}>
                                  <Stack gap={1}>
                                    <Stack
                                      gap={0.5}
                                      sx={{ overflow: 'hidden', maxHeight: '228px' }}
                                      pl={1}
                                    >
                                      {/* Only show the labels in savedFilter.filters.project */}
                                      {(searchTerm ? filteredProjects : displayedProjectItems)
                                        .filter(
                                          (item) =>
                                            savedFilter?.filters?.project?.includes(item.label)
                                        )
                                        .map((item) => (
                                          <Stack
                                            sx={{
                                              position: 'relative',
                                              width: '100%',
                                            }}
                                            key={item.id}
                                          >
                                            <FormControlLabel
                                              sx={{
                                                backgroundColor: item.checked
                                                  ? 'primary.lightest'
                                                  : 'transparent',
                                                marginRight: 0,
                                                paddingRight: '58px',
                                                borderRadius: '4px',
                                                height: '32px',
                                              }}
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
                                              control={
                                                <Checkbox
                                                  checked={item.checked}
                                                  onChange={handleProjectChange(item.id)} // Change handler is still present, but checkbox is disabled
                                                />
                                              }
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
                                                    sx={{ color: 'primary.main', fontSize: '12px' }}
                                                  >
                                                    {formatNumber(item.count)}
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
                                    {!searchTerm && savedFilter?.filters?.project?.length > 5 && (
                                      <Link
                                        sx={{ cursor: 'pointer', px: 1 }}
                                        onClick={(e) => handleSeeMoreClick(e, 'project')}
                                      >
                                        <Typography
                                          variant="body2"
                                          color="text.secondary"
                                        >
                                          {isShowMoreProject ? 'Show more' : 'Show less'}
                                        </Typography>
                                      </Link>
                                    )}
                                  </Stack>
                                </AccordionDetails>
                              </Accordion>
                            )}

                            <LocalizationProvider dateAdapter={AdapterDayjs}>
                              {/* Date Range Picker */}
                              {/* Single Date Picker */}
                              {showCreatedOn && savedFilter?.filters?.date != null && (
                                <DatePicker
                                  className="no-label-date-field"
                                  sx={{ width: '100%' }}
                                  value={selectedDate}
                                  onChange={handleDateChange}
                                  slotProps={{
                                    textField: {
                                      label: 'Created On', // Label for Single Date Picker
                                      placeholder: 'Created On',
                                      variant: 'outlined',
                                      // inputProps: { readOnly: true } // This makes the text field uneditable
                                    },
                                  }}
                                />
                              )}
                            </LocalizationProvider>
                          </Stack>
                        </Scrollbar>
                      </Stack>
                    </>
                  )}
                  <CardActions
                    sx={{
                      //position: 'absolute',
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
                            value={selectedFilter?.id.toString() || ''} // Ensure we use the id of the selected filter or an empty string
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
                                justifyContent="space-between" // Ensure the menu icon is aligned on the right
                                sx={{
                                  backgroundColor:
                                    selectedFilter?.id === saveFilter.id
                                      ? 'primary.lightest'
                                      : 'transparent',
                                  borderRadius: '4px',
                                  // pl: 1,
                                  mr: 0,
                                  width: '100%',
                                  mb: 1, // Add margin between filters
                                  height: '32px',
                                  padding: '8px',
                                }}
                              >
                                {/* Radio button with the filter name */}
                                <FormControlLabel
                                  value={saveFilter.id.toString()} // Bind to the id of the filter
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

                                {/* Menu next to the filter name */}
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
                                          handleCloneFilter(saveFilter); // Call clone function
                                          showSnackbar('info', 'Filter successfully cloned!');
                                        },
                                      },
                                      {
                                        title: 'Delete',
                                        onClick: () => {
                                          handleDeleteFilter(saveFilter.id); // Call delete function
                                          showSnackbar(
                                            'error',
                                            'Selected saved filter have been deleted!'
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
                        {/* Show "Apply and Clear" button if there are saved filters */}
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
AdvancedFiltersPanel1.displayName = "AdvancedFiltersPanel1";

export default AdvancedFiltersPanel1;
