'use client';

import React, { useState, useRef, FC } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faRectangleList,
  faTrash,
  faGear,
  faPlusCircle,
  faChevronDown,
  faChevronUp,
  faGripDotsVertical,
  faWindow,
  faInputNumeric,
  faCheckDouble,
  faLink,
  faHashtag,
  faParagraph,
  faPhone,
  faCircleDollar,
  faCalendar,
  faBinary,
  faFileArrowUp,
  faListDropdown,
  faEnvelope,
  faMagnifyingGlass,
} from '@fortawesome/pro-light-svg-icons';
import StarRateRoundedIcon from '@mui/icons-material/StarRateRounded';
import StarsRoundedIcon from '@mui/icons-material/StarsRounded';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import {
  Avatar,
  AvatarGroup,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Autocomplete,
  Select,
  Menu,
  MenuItem,
  Button,
  IconButton,
  CardContent,
  Chip,
  Box,
  Stack,
  Card,
  TextField,
  Typography,
  Divider,
  SvgIcon,
  Skeleton,
  OutlinedInput,
  InputAdornment,
  useMediaQuery,
  FormControlLabel,
  useTheme,
  Tooltip,
  Checkbox,
  Tabs,
  Tab,
  ToggleButton,
  ToggleButtonGroup,
  FormControl,
  RadioGroup,
  Radio,
  FormGroup,
  Alert,
} from '@mui/material';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Grid from '@mui/material/Unstable_Grid2';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { useRouter } from 'src/lib/hooks/use-router';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { faPersonWalkingLuggage } from '@fortawesome/pro-regular-svg-icons';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import { faAsterisk } from '@fortawesome/pro-solid-svg-icons';
import GenericAccordion from '../project-details/template-details/GenericAccordion';
import { AccordionData, accordionData } from './accordionViewData';
import { Scrollbar } from 'src/components/scrollbar';
import { FileDropzone } from 'src/components/file-dropzone';
import { BlankPlanView } from './components/BlankPlanView';
import type { BlankPlanContext } from './components/BlankPlanTypes';

const projectsList = [
  {
    id: 0,
    label: '5G RAN Deployment',
    description:
      'Seamlessly deploy 5G Radio Access Network infrastructure with comprehensive project management solution',
  },
  {
    id: 1,
    label: 'Capacity Enhancement',
    description:
      'Upgrading network capacity to handle increased data traffic and improve overall service quality',
  },
  {
    id: 2,
    label: 'Asset Audit',
    description: 'Physical audit of assets across the celullar network',
  },
  {
    id: 3,
    label: 'Fiber Deployment',
    description:
      'Installation and expansion of fiber optic cables to enhance high-speed internet and telecommunications infrastructure',
  },
  {
    id: 4,
    label: 'EV Charger Deployment',
    description:
      'Setup and rollout of electric vehicle charging stations to support and promote the use of electric vehicles',
  },
  {
    id: 5,
    label: 'Power System Upgrade',
    description:
      'Upgrading the power systems at sites to ensure reliable and efficient power supply for network operations',
  },
  {
    id: 6,
    label: 'Antenna Installation',
    description: 'Adding new antennas to existing sites to improve signal strength and coverage',
  },
];

interface MenuOption {
  label: string;
  type: string;
  icon: IconProp;
}

type menuOptionsTypes = MenuOption[];

const menuOptions: menuOptionsTypes = [
  { label: 'Create Section', type: 'HEADER', icon: faWindow },
  { label: 'New Task', type: 'HEADER', icon: faCheckDouble },
  { label: 'Alphanumeric', type: 'alphanumeric', icon: faInputNumeric },
  { label: 'Currency', type: 'currency', icon: faCircleDollar },
  { label: 'Date', type: 'date', icon: faCalendar },
  { label: 'Decimal', type: 'decimal', icon: faBinary },
  { label: 'Document', type: 'document', icon: faFileArrowUp },
  { label: 'Dropdown', type: 'dropdown', icon: faListDropdown },
  { label: 'Email', type: 'email', icon: faEnvelope },
  { label: 'Link', type: 'link', icon: faLink },
  { label: 'Number', type: 'number', icon: faHashtag },
  { label: 'Paragraph', type: 'paragraph', icon: faParagraph },
  { label: 'Phone', type: 'phone', icon: faPhone },
];

const freeEmailDomains = ['gmail.com', 'hotmail.com', 'yahoo.com', 'outlook.com'];
const fileTypes = [
  'doc',
  'docx',
  'pptx',
  'ppt',
  'xlsx',
  'xls',
  'pdf',
  'csv',
  'txt',
  'rtf',
  'xml',
  'jpeg',
  'png',
];

const fileTypeMap: Record<string, string> = {
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  ppt: 'application/vnd.ms-powerpoint',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  xls: 'application/vnd.ms-excel',
  pdf: 'application/pdf',
  csv: 'text/csv',
  txt: 'text/plain',
  rtf: 'application/rtf',
  xml: 'application/xml',
  jpeg: 'image/jpeg',
  png: 'image/png',
};

const countryCodes = [
  { label: 'United States (+1)', code: '+1' },
  { label: 'United Kingdom (+44)', code: '+44' },
  { label: 'Australia (+61)', code: '+61' },
  { label: 'Pakistan (+92)', code: '+92' },

  // Add other countries and their codes as needed
];
const currencies = [
  { label: 'US Dollar', symbol: '$' },
  { label: 'Euro', symbol: '€' },
  { label: 'British Pound', symbol: '£' },
  { label: 'Indian Rupee', symbol: '₹' },
  { label: 'Pakistani Rupee', symbol: '₨' },
  { label: 'Australian Dollar', symbol: 'A$' },
];

interface BulkUpdateDrawerProps {
  resetForm?: boolean;
  isStep: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  setStepMethod: React.Dispatch<React.SetStateAction<string>>;
  isStepMethod?: string;
  templateTitle?: string;
  templateDescription?: string;
  viewRightPanel?: boolean;
  setViewRightPanel?: React.Dispatch<React.SetStateAction<boolean>>;
  showPlusIcon?: boolean;
  setViewModeOnly?: React.Dispatch<React.SetStateAction<boolean>>;
  isViewModeOnly?: boolean;
  setEditMode?: React.Dispatch<React.SetStateAction<boolean>>;
  isEditMode?: boolean;
}

export const ProjectPlanBuilder: FC<BulkUpdateDrawerProps> = ({
  resetForm = false,
  isStep,
  setStep,
  isStepMethod = resetForm ? '' : '',
  setStepMethod,
  templateTitle = '',
  templateDescription = '',
  viewRightPanel = true,
  setViewRightPanel,
  showPlusIcon = true,
  setViewModeOnly,
  isViewModeOnly = false,
  setEditMode,
  isEditMode = false,
}) => {
  const { showSnackbar } = useUI();
  const loading = useLoadingDelay(1000);
  const router = useRouter();
  const theme = useTheme();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));
  const queryRef = useRef<HTMLInputElement | null>(null);

  const getAccordionFieldWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number =>{
    if (macSize && !laptopSize) {
      return 500;
    } else if (laptopSize && !laptopSmallSize) {
      return 450;
    } else if (laptopSmallSize) {
      return 430;
    } else {
      return 500;
    }
  };

  const getAccordionX_Padding = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number =>{
    if (macSize && !laptopSize) {
      return 10;
    } else if (laptopSize && !laptopSmallSize) {
      return 8;
    } else if (laptopSmallSize) {
      return 7;
    } else {
      return 23;
    }
  };

  const accordionFieldWidth = getAccordionFieldWidth(macSize, laptopSize, laptopSmallSize);
  const accordionX_Padding = getAccordionX_Padding(macSize, laptopSize, laptopSmallSize);


  const [selectedProject, setSelectedProject] = useState<string[]>([]);
  const [selectedDescription, setSelectedDescription] = React.useState('');
  const [projectPlanName, setProjectPlanName] = useState<string>('');
  const [Description, setDescription] = useState<string>('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [data, setData] = useState<AccordionData[]>(accordionData);

  const [selectedAccordionId, setSelectedAccordionId] = useState<string | null>(null);

  const [sectionTitles, setSectionTitles] = useState<Record<string, string>>({});
  const [taskTitles, setTaskTitles] = useState<Record<string, string>>({});
  const [fieldTitles, setFieldTitles] = useState<Record<string, string>>({});
  const [fieldHelperText, setFieldHelperText] = useState<Record<string, string>>({});
  const [fieldHoverText, setFieldHoverText] = useState<Record<string, string>>({});
  const [fieldPlaceHolder, setFieldPlaceHolder] = useState<Record<string, string>>({});
  const [confirmationEmailPlaceHolder, setConfirmationEmailPlaceHolder] = useState<
    Record<string, string>
  >({});
  const [confirmationEmailFieldValues, setConfirmationEmailFieldValues] = useState<
    Record<string, string>
  >({});

  const [modifiedHelperTextFields, setModifiedHelperTextFields] = useState<Record<string, boolean>>(
    {}
  );
  const [modifiedPlaceHolderFields, setModifiedPlaceHolderFields] = useState<
    Record<string, boolean>
  >({});

  const [isReadOnly, setIsReadOnly] = useState<Record<string, boolean>>({});
  const [isHideField, setIsHideField] = useState<Record<string, boolean>>({});
  const [timeField, setTimeField] = useState<Record<string, boolean>>({});
  const [isFreeAddresses, setIsFreeAddresses] = useState<Record<string, boolean>>({});
  const [emailError, setEmailError] = useState<Record<string, string | null>>({});
  const [confirmationEmailField, setConfirmationEmailField] = useState<Record<string, boolean>>({});

  const [specialCharacterField, setSpecialCharacterField] = useState<Record<string, boolean>>({});
  const [isNegativeValues, setIsNegativeValues] = useState<Record<string, boolean>>({});
  const [maxFieldLength, setMaxFieldLength] = useState<Record<string, string>>({});
  const [maxDecimalLength, setMaxDecimalLength] = useState<Record<string, string>>({});
  const [maxPhoneLength, setMaxPhoneLength] = useState<Record<string, string>>({});
  const [fileType, setFileType] = useState<Record<string, string[]>>({});
  const [countryCode, setCountryCode] = useState<Record<string, string>>({});
  const [selectedCurrency, setSelectedCurrency] = useState<Record<string, string>>({});

  const [editableLabel, setEditableLabel] = useState<string>('');
  const [currentLabel, setCurrentLabel] = useState<string>('');
  const [isEditing, setIsEditing] = useState<string | null>(null);

  // const [Type, setDurationType] = useState<string>('');

  // Function to determine the field label based on the selectedAccordionId
  const getFieldLabel = (id: string) => {
    // Find the menu item where the type matches part of the selectedAccordionId
    const matchedOption = menuOptions.find((option) => id.includes(`_${option.type}`));

    // If a match is found, return the label; otherwise, default to 'Text Block'
    return matchedOption ? matchedOption.label : 'Text Block';
  };
  const getFieldIcon = (id: string) => {
    // Find the menu item where the type matches part of the id
    const matchedOption = menuOptions.find(
      (option) => id.includes(`_${option.type}`) && option.type !== 'date'
    );

    // If a match is found, return the icon; otherwise, return null
    return matchedOption ? matchedOption.icon : null;
  };
  const handleBlurTitle = () => {
    setIsEditingTitle(false);
  };

  const handleBlurDescription = () => {
    setIsEditingDescription(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent, type: 'title' | 'description') => {
    if (e.key === 'Enter') {
      if (type === 'title') {
        setIsEditingTitle(false);
      } else if (type === 'description') {
        setIsEditingDescription(false);
      }
    }
  };

  const [hover1, setHover1] = useState(false);
  const [hover2, setHover2] = useState(false);

  // ----------------------------------------------------- Accordion States

  const [expandedAccordion, setExpandedAccordion] = useState<Record<string, boolean>>({});
  const [accordionsLevel0, setAccordionsLevel0] = useState<string[]>([]);
  const [accordionsLevel1, setAccordionsLevel1] = useState<Record<string, string[]>>({});
  const [textValues, setTextValues] = useState<Record<string, string>>({});
  const [editableText, setEditableText] = useState<Record<string, boolean>>({});
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [requiredField, setRequiredField] = useState<Record<string, boolean>>({});
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [titlePropertiesOpen, setTitlePropertiesOpen] = useState<boolean>(true);
  const [sectionPropertiesOpen, setSectionPropertiesOpen] = useState<boolean>(false);
  const [taskPropertiesOpen, setTaskPropertiesOpen] = useState<boolean>(false);
  const [fieldPropertiesOpen, setFieldPropertiesOpen] = useState<boolean>(false);
  const [hoverBlock, setHoverBlock] = useState<number>(0);
  const [durationType, setDurationType] = useState<string>('');
  const [PD_Task, setPD_Task] = useState<string>('');
  const [UG_Approvals, setUG_Approvals] = useState<string>('');
  const [isFieldType, setFieldType] = useState<string>('');

  const reorder = <T,>(list: T[], startIndex: number, endIndex: number): T[] => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return result;
  };

  // Handle drag end for both levels
  const handleDragEnd = (result: DropResult) => {
    const { source, destination, type } = result;

    if (!destination) return;

    if (type === 'LEVEL_0') {
      const items = reorder(accordionsLevel0, source.index, destination.index);
      setAccordionsLevel0(items);
    } else if (type.startsWith('TASK')) {
      const parentId = type.split('-')[1];
      if (!parentId || !accordionsLevel1[parentId]) return;
      const items = reorder(accordionsLevel1[parentId], source.index, destination.index);
      setAccordionsLevel1((prev) => ({ ...prev, [parentId]: items }));
    } else if (type.startsWith('FIELD')) {
      const parentId = type.split('-')[1];
      if (!parentId || !accordionsLevel1[parentId]) return;
      const items = reorder(accordionsLevel1[parentId], source.index, destination.index);
      setAccordionsLevel1((prev) => ({ ...prev, [parentId]: items }));
    }
  };

  const handleSaveLabel = (rowId: string) => {
    setData((prevData) => {
      const updateLabelRecursively = (items: AccordionData[], level: number): AccordionData[] =>
        items.map((accordion, index) => {
          const currentAccordionId = `${level}-${index}`;
          return {
            ...accordion,
            content: accordion.content?.map((row, idx) =>
              `${currentAccordionId}-row-${idx}` === rowId
                ? { ...row, label: editableLabel }
                : row
            ),
            children: accordion.children
              ? updateLabelRecursively(accordion.children, level + 1)
              : [],
          };
        });

      return updateLabelRecursively(prevData, 0);
    });

    setIsEditing(null);
  };

  const handleEditLabel = (rowId: string, currentLabel: string) => {
    setIsEditing(rowId);
    setEditableLabel(currentLabel);
  };

  // // Function to reorder items
  // const reorder = (list: any, startIndex: any, endIndex: any) => {
  //   const result = Array.from(list);
  //   const [removed] = result.splice(startIndex, 1);
  //   result.splice(endIndex, 0, removed);
  //   return result;
  // };

  // // Handle drag end
  // const handleDragEnd = (result: any) => {
  //   if (!result.destination) return;

  //   const items: any = reorder(accordionsLevel0, result.source.index, result.destination.index);

  //   setAccordionsLevel0(items);
  // };
  const handleRequiredToggle = (fieldId: string) => {
    setRequiredField((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }));
  };

  const handleReadOnlyToggle = (fieldId: string) => {
    setIsReadOnly((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }));
  };

  const handleHideFieldToggle = (fieldId: string) => {
    setIsHideField((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }));
  };

  const handleConfirmationEmailToggle = (fieldId: string) => {
    setConfirmationEmailField((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }));
  };

  const handleTimeFieldToggle = (fieldId: string) => {
    setTimeField((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }));
  };

  const handleSpecialCharacterToggle = (fieldId: string) => {
    setSpecialCharacterField((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }));
  };

  const handleNegativeValuesToggle = (fieldId: string) => {
    setIsNegativeValues((prev) => ({
      ...prev,
      [fieldId]: !prev[fieldId],
    }));
  };

  const getDirectChildCount = (parentId: string) => {
    return accordionsLevel1[parentId] ? accordionsLevel1[parentId].length : 0;
  };

  const getChildCount = (parentId: string) => {
    if (!accordionsLevel1[parentId]) return 0;

    let count = accordionsLevel1[parentId].length;

    accordionsLevel1[parentId].forEach((childId) => {
      count += getChildCount(childId);
    });

    return count;
  };
  const handleFreeAddressesToggle = (fieldId: string) => {
    if (!selectedAccordionId) return; // Ensure selectedAccordionId is valid
    setIsFreeAddresses((prev) => {
      const updatedState = {
        ...prev,
        [selectedAccordionId]: !prev[selectedAccordionId],
      };
      // If switch is enabled, validate email
      if (updatedState[selectedAccordionId]) {
        const emailValue = fieldValues[fieldId] || '';
        validateEmail(fieldId, emailValue);
      } else {
        setEmailError((prev) => ({
          ...prev,
          [fieldId]: null, // Clear error if switch is turned off
        }));
      }

      return updatedState;
    });
  };

  // ----------------- Type "/" to insert Field Block

  const [showMenu, setShowMenu] = useState(0);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [accordionID, setAccordionID] = useState<number>(0);
  const [activeParent, setActiveParent] = useState<string | null>(null);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, parentId?: string) => {
    if (e.key === '/') {
      e.preventDefault(); // Prevent default action for `/`
      setMenuAnchor(e.currentTarget); // Use current target as anchor
      setActiveParent(parentId || null);
    }
  };

  const handleMenuSelect = (label: string, type: string) => {
    if (type === 'HEADER') {
      if (activeParent) {
        // Add a new child accordion under the active parent
        const newChildId = `${activeParent}_child${
          (accordionsLevel1[activeParent]?.length || 0) + 1
        }`;
        setAccordionsLevel1((prev) => ({
          ...prev,
          [activeParent]: [...(prev[activeParent] || []), newChildId],
        }));
      } else {
        // Create a new parent accordion
        const newParentId = `parent${accordionsLevel0.length + 1}`;
        setAccordionsLevel0((prev) => [...prev, newParentId]);

        // Initialize the parent with an empty child accordion
        const newChildId = `${newParentId}_child1`;
        setAccordionsLevel1((prev) => ({
          ...prev,
          [newParentId]: [newChildId], // Add the child to the parent
          [newChildId]: [], // Initialize child accordion fields
        }));
      }
    } else {
      // FIELD logic
      if (activeParent) {
        // Add the field directly under the active parent (no nested accordions!)
        const newFieldId = `${activeParent}_${type}_field${
          (accordionsLevel1[activeParent]?.length || 0) + 1
        }`;
        setAccordionsLevel1((prev) => ({
          ...prev,
          [activeParent]: [...(prev[activeParent] || []), newFieldId], // Add the field to the current child
        }));
        setFieldValues((prev) => ({
          ...prev,
          [newFieldId]: '',
        }));
      } else {
        // No active parent: create a parent, a child accordion, and the field
        const newParentId = `parent${accordionsLevel0.length + 1}`;
        const newChildId = `${newParentId}_child1`;
        const newFieldId = `${newChildId}_${type}_field1`;

        // Add parent accordion
        setAccordionsLevel0((prev) => [...prev, newParentId]);

        // Add child accordion within the parent
        setAccordionsLevel1((prev) => ({
          ...prev,
          [newParentId]: [newChildId], // Add the child to the parent
          [newChildId]: [newFieldId], // Add the field to the child
        }));

        // Initialize field values
        setFieldValues((prev) => ({
          ...prev,
          [newFieldId]: '',
        }));
      }
    }

    // Reset menu states
    setShowMenu(0);
    setMenuAnchor(null);
  };

  // -------------------------------------------------------- Adding Accordion on Clicking Plus Icon

  const handleAccordionToggle = (accordionId: string) => {
    setExpandedAccordion((prevState) => ({
      ...prevState,
      [accordionId]: !prevState[accordionId],
    }));
  };

  const addNewAccordion = (parentId: string) => {
    const newAccordionId = `${parentId}_parent${accordionsLevel0.length + 1}`;

    setAccordionsLevel0((prevState) => [...prevState, newAccordionId]);

    setAccordionsLevel1((prevState) => {
      const newChildren = (prevState[parentId] || []).map(
        (childId, index) => `${newAccordionId}_child${index + 1}`
      );
      return {
        ...prevState,
        [newAccordionId]: newChildren, // Unique child IDs for the new accordion
      };
    });

    // Update the text values for the new children
    setTextValues((prevState) => {
      const parentChildren = accordionsLevel1[parentId] || [];
      const newChildTextValues = parentChildren.reduce(
        (acc, childId, index) => {
          const newChildId = `${newAccordionId}_child${index + 1}`;
          acc[newChildId] = prevState[childId] || 'Child Name'; // Default to 'Child Name'
          return acc;
        },
        {} as Record<string, string>
      ); // Explicitly type the accumulator
      return {
        ...prevState,
        ...newChildTextValues,
      };
    });
  };

  const addNewAccordionChild = (parentId: string) => {
    const newAccordionId = `${parentId}_child${(accordionsLevel1[parentId]?.length || 0) + 1}`;

    setAccordionsLevel1((prevState) => ({
      ...prevState,
      [parentId]: [...(prevState[parentId] || []), newAccordionId],
    }));
  };

  // ----------------------------------------------------------- Delete Accordion

  const deleteAccordion = (accordionId: string, level: number) => {
    if (level === 0) {
      setAccordionsLevel0((prevState) => prevState.filter((id) => id !== accordionId));
      setAccordionsLevel1((prevState) => {
        const newState = { ...prevState };
        delete newState[accordionId];
        return newState;
      });
    } else if (level === 1) {
      const parentId = Object.keys(accordionsLevel1).find(
        (parent) => accordionsLevel1[parent]?.includes(accordionId)
      );

      if (parentId) {
        setAccordionsLevel1((prevState) => ({
          ...prevState,
          [parentId]: prevState[parentId].filter((childId) => childId !== accordionId),
        }));
      }
    }
  };

  // ----------------------------------------------------------- Rename Accordion On Double Click

  const handleDoubleClick = (accordionChildId: string) => {
    setEditableText((prevState) => ({
      ...prevState,
      [accordionChildId]: true,
    }));
    setSelectedAccordionId(accordionChildId); // Store the selected accordion ID
  };

  const handleBlur = (accordionChildId: string) => {
    setEditableText((prevState) => ({
      ...prevState,
      [accordionChildId]: false,
    }));
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    accordionChildId: string
  ) => {
    const inputElement = e.target as HTMLInputElement;

    setTextValues((prevState) => ({
      ...prevState,
      [accordionChildId]: inputElement.value,
    }));
  };

  // const handleChangeFieldValue = (
  //   e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  //   fieldId: string
  // ) => {
  //   const { value } = e.target;
  //   setFieldValues((prev) => ({
  //     ...prev,
  //     [fieldId]: value,
  //   }));

  //   // Validate only if "Disallow Free Addresses" is checked
  //   if (fieldId.includes('_email') && selectedAccordionId && isFreeAddresses[selectedAccordionId]) {
  //     validateEmail(fieldId, value);
  //   }
  // };
  const handleChangeFieldValue = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    fieldId: string
  ) => {
    const { value } = e.target;

    if (selectedAccordionId) {
      // Check if the field is of type decimal, currency, or number and handle negative values
      if (
        fieldId.includes('_decimal') ||
        fieldId.includes('_currency') ||
        fieldId.includes('_number')
      ) {
        // Allow negative value if the toggle is enabled
        const allowNegative = isNegativeValues[selectedAccordionId] || false;
        const sanitizedValue = allowNegative ? value : value.replace(/^-/, '');

        // Enforce max decimal length for decimal and currency fields
        if (fieldId.includes('_decimal') || fieldId.includes('_currency')) {
          const maxDecimalLengthValue = maxDecimalLength[selectedAccordionId]
            ? parseInt(maxDecimalLength[selectedAccordionId], 10)
            : undefined;

          if (maxDecimalLengthValue !== undefined) {
            const [integerPart, decimalPart] = sanitizedValue.split('.');
            const truncatedDecimalPart = decimalPart
              ? decimalPart.slice(0, maxDecimalLengthValue)
              : '';
            const newValue = `${integerPart}${
              truncatedDecimalPart ? '.' + truncatedDecimalPart : ''
            }`;

            setFieldValues((prev) => ({
              ...prev,
              [fieldId]: newValue,
            }));
            return;
          }
        }

        setFieldValues((prev) => ({
          ...prev,
          [fieldId]: sanitizedValue,
        }));
        return;
      }
      // Sanitize and apply max length restriction for alphanumeric and paragraph fields
      if (
        !specialCharacterField[selectedAccordionId] &&
        (fieldId.includes('_alphanumeric') || fieldId.includes('_paragraph'))
      ) {
        const sanitizedValue = value.replace(/[^a-zA-Z0-9 ]/g, ''); // Only alphanumeric and spaces
        const maxLength = maxFieldLength[selectedAccordionId]
          ? parseInt(maxFieldLength[selectedAccordionId], 10)
          : undefined;
        const truncatedValue = maxLength ? sanitizedValue.slice(0, maxLength) : sanitizedValue;

        setFieldValues((prev) => ({
          ...prev,
          [fieldId]: truncatedValue,
        }));
      } else {
        // Allow unrestricted input
        setFieldValues((prev) => ({
          ...prev,
          [fieldId]: value,
        }));
      }

      // Validate email only if "Disallow Free Addresses" is checked
      if (fieldId.includes('_email') && isFreeAddresses[selectedAccordionId]) {
        validateEmail(fieldId, value);
      }
    } else {
      // Handle gracefully when selectedAccordionId is not available
      setFieldValues((prev) => ({
        ...prev,
        [fieldId]: value,
      }));
    }
  };

  const handleChangeSectionTitle = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    accordionId: string
  ) => {
    setSectionTitles((prevTitles) => ({
      ...prevTitles,
      [accordionId]: e.target.value, // Update section title for specific accordion ID
    }));
  };

  const handleChangeTaskTitle = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    accordionId: string
  ) => {
    setTaskTitles((prevTitles) => ({
      ...prevTitles,
      [accordionId]: e.target.value, // Update task title for specific accordion ID
    }));
  };

  const handleChangeFieldTitle = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    accordionId: string
  ) => {
    setFieldTitles((prevTitles) => ({
      ...prevTitles,
      [accordionId]: e.target.value, // Update task title for specific accordion ID
    }));
  };

  const handleChangeCountryCode = (countryCode: string, accordionId: string) => {
    setCountryCode((prevFileType) => ({
      ...prevFileType,
      [accordionId]: countryCode, // Update country code for the specific accordion
    }));
  };
  const handleChangeCurrencySymbol = (currencySymbol: string, accordionId: string) => {
    setSelectedCurrency((prevFileType) => ({
      ...prevFileType,
      [accordionId]: currencySymbol, // Update country code for the specific accordion
    }));
  };
  const handleChangeFieldHelperText = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    accordionId: string
  ) => {
    setFieldHelperText((prevTitles) => ({
      ...prevTitles,
      [accordionId]: e.target.value, // Update task title for specific accordion ID
    }));
    setModifiedHelperTextFields((prev) => ({
      ...prev,
      [accordionId]: true,
    }));
  };

  const handleChangeFieldHoverText = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    accordionId: string
  ) => {
    setFieldHoverText((prevTitles) => ({
      ...prevTitles,
      [accordionId]: e.target.value, // Update task title for specific accordion ID
    }));
  };

  const handleChangeFieldPlaceHolder = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    accordionId: string
  ) => {
    setFieldPlaceHolder((prevTitles) => ({
      ...prevTitles,
      [accordionId]: e.target.value, // Update task title for specific accordion ID
    }));
    setModifiedPlaceHolderFields((prev) => ({
      ...prev,
      [accordionId]: true,
    }));
  };

  const handleChangeConfirmationEmailPlaceHolder = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    accordionId: string
  ) => {
    setConfirmationEmailPlaceHolder((prevTitles) => ({
      ...prevTitles,
      [accordionId]: e.target.value, // Update task title for specific accordion ID
    }));
  };

  const handleChangeMaxFieldLength = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    accordionId: string
  ) => {
    setMaxFieldLength((prevTitles) => ({
      ...prevTitles,
      [accordionId]: e.target.value, // Update task title for specific accordion ID
    }));
  };

  const handleChangeMaxDecimalLength = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    accordionId: string
  ) => {
    setMaxDecimalLength((prevTitles) => ({
      ...prevTitles,
      [accordionId]: e.target.value, // Update task title for specific accordion ID
    }));
  };

  const handleChangeMaxPhoneLength = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    accordionId: string
  ) => {
    const newLength = parseInt(e.target.value, 10);

    // Ensure the length is a number and does not exceed 15
    if (newLength <= 15 && newLength >= 1) {
      setMaxPhoneLength((prevTitles) => ({
        ...prevTitles,
        [accordionId]: e.target.value, // Update task title for specific accordion ID
      }));
    }
  };

  const handleChangeFileType = (selectedValues: string[], accordionId: string) => {
    setFileType((prevFileType) => ({
      ...prevFileType,
      [accordionId]: selectedValues,
    }));
  };

  // ---------------------------------------------------- Handle Functions

  const handleProjectPlanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setProjectPlanName(e.target.value);
  };
  const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDescription(e.target.value);
  };

  // ------------------------------------- Right Panel Code

  const [value, setValue] = useState<number>(0);
  const [defaultDateToggle, setDefaultDateToggle] = React.useState('Current');
  const [dropdownSourceToggle, setDropdownSourceToggle] = React.useState('');
  const [defaultTimeToggle, setDefaultTimeToggle] = React.useState('Current');
  const [systemOptions] = useState(['City', 'Region', 'Location', 'Asset']);
  const [selectedSystemValue, setSelectedSystemValue] = useState<string | null>(null);
  const [userDefinedOptions, setUserDefinedOptions] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState<string>('');
  const [selectedUserValue, setSelectedUserValue] = useState<string | undefined>(undefined);

  const handleAddUserDefinedOption = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && inputValue.trim()) {
      setUserDefinedOptions((prev) => [...prev, inputValue.trim()]);
      setInputValue('');
    }
  };

  const validateEmail = (fieldId: string, value: string) => {
    if (value.includes('@')) {
      const domain = value.split('@')[1];
      if (freeEmailDomains.includes(domain)) {
        setEmailError((prev) => ({
          ...prev,
          [fieldId]: 'Free email accounts are not allowed.',
        }));
      } else {
        setEmailError((prev) => ({
          ...prev,
          [fieldId]: null,
        }));
      }
    } else {
      setEmailError((prev) => ({
        ...prev,
        [fieldId]: null,
      }));
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  const handleDateToggleChange = (
    event: React.MouseEvent<HTMLElement>,
    newDefaultDateToggle: string
  ) => {
    setDefaultDateToggle(newDefaultDateToggle);
  };

  const handleDropdownSourceToggleChange = (
    event: React.MouseEvent<HTMLElement>,
    newDropdownSourceToggle: string
  ) => {
    setDropdownSourceToggle(newDropdownSourceToggle);
  };

  const handleTimeToggleChange = (
    event: React.MouseEvent<HTMLElement>,
    newDefaultTimeToggle: string
  ) => {
    setDefaultTimeToggle(newDefaultTimeToggle);
  };


  const blankPlanContext: BlankPlanContext = {
    projectsList, menuOptions, freeEmailDomains, fileTypes, fileTypeMap, countryCodes,
    currencies, accordionData, resetForm, isStep, setStep, isStepMethod,
    setStepMethod, templateTitle, templateDescription, viewRightPanel, setViewRightPanel, showPlusIcon,
    setViewModeOnly, isViewModeOnly, setEditMode, isEditMode, showSnackbar, loading,
    router, theme, laptopSmallSize, tabletSize, laptopSize, macSize,
    queryRef, accordionFieldWidth, accordionX_Padding, selectedProject, setSelectedProject, selectedDescription,
    setSelectedDescription, projectPlanName, setProjectPlanName, Description, setDescription, isEditingTitle,
    setIsEditingTitle, isEditingDescription, setIsEditingDescription, data, setData, selectedAccordionId,
    setSelectedAccordionId, sectionTitles, setSectionTitles, taskTitles, setTaskTitles, fieldTitles,
    setFieldTitles, fieldHelperText, setFieldHelperText, fieldHoverText, setFieldHoverText, fieldPlaceHolder,
    setFieldPlaceHolder, confirmationEmailPlaceHolder, setConfirmationEmailPlaceHolder, confirmationEmailFieldValues, setConfirmationEmailFieldValues, modifiedHelperTextFields,
    setModifiedHelperTextFields, modifiedPlaceHolderFields, setModifiedPlaceHolderFields, isReadOnly, setIsReadOnly, isHideField,
    setIsHideField, timeField, setTimeField, isFreeAddresses, setIsFreeAddresses, emailError,
    setEmailError, confirmationEmailField, setConfirmationEmailField, specialCharacterField, setSpecialCharacterField, isNegativeValues,
    setIsNegativeValues, maxFieldLength, setMaxFieldLength, maxDecimalLength, setMaxDecimalLength, maxPhoneLength,
    setMaxPhoneLength, fileType, setFileType, countryCode, setCountryCode, selectedCurrency,
    setSelectedCurrency, editableLabel, setEditableLabel, currentLabel, setCurrentLabel, isEditing,
    setIsEditing, expandedAccordion, setExpandedAccordion, accordionsLevel0, setAccordionsLevel0, accordionsLevel1,
    setAccordionsLevel1, textValues, setTextValues, editableText, setEditableText, fieldValues,
    setFieldValues, requiredField, setRequiredField, hoveredId, setHoveredId, selectedField,
    setSelectedField, titlePropertiesOpen, setTitlePropertiesOpen, sectionPropertiesOpen, setSectionPropertiesOpen, taskPropertiesOpen,
    setTaskPropertiesOpen, fieldPropertiesOpen, setFieldPropertiesOpen, hoverBlock, setHoverBlock, durationType,
    setDurationType, PD_Task, setPD_Task, UG_Approvals, setUG_Approvals, isFieldType,
    setFieldType, showMenu, setShowMenu, menuAnchor, setMenuAnchor, accordionID,
    setAccordionID, activeParent, setActiveParent, value, setValue, defaultDateToggle,
    setDefaultDateToggle, dropdownSourceToggle, setDropdownSourceToggle, defaultTimeToggle, setDefaultTimeToggle, systemOptions,
    selectedSystemValue, setSelectedSystemValue, userDefinedOptions, setUserDefinedOptions, inputValue, setInputValue,
    selectedUserValue, setSelectedUserValue, getAccordionFieldWidth, getAccordionX_Padding, getFieldLabel, getFieldIcon,
    handleBlurTitle, handleBlurDescription, handleKeyPress, reorder, handleDragEnd, handleSaveLabel,
    handleEditLabel, handleRequiredToggle, handleReadOnlyToggle, handleHideFieldToggle, handleConfirmationEmailToggle, handleTimeFieldToggle,
    handleSpecialCharacterToggle, handleNegativeValuesToggle, getDirectChildCount, getChildCount, handleFreeAddressesToggle, handleKeyDown,
    handleMenuSelect, handleAccordionToggle, addNewAccordion, addNewAccordionChild, deleteAccordion, handleDoubleClick,
    handleBlur, handleChange, handleChangeFieldValue, handleChangeSectionTitle, handleChangeTaskTitle, handleChangeFieldTitle,
    handleChangeCountryCode, handleChangeCurrencySymbol, handleChangeFieldHelperText, handleChangeFieldHoverText, handleChangeFieldPlaceHolder, handleChangeConfirmationEmailPlaceHolder,
    handleChangeMaxFieldLength, handleChangeMaxDecimalLength, handleChangeMaxPhoneLength, handleChangeFileType, handleProjectPlanChange, handleDescriptionChange,
    handleAddUserDefinedOption, validateEmail, handleTabChange, handleDateToggleChange, handleDropdownSourceToggleChange, handleTimeToggleChange,
  };

  return (
    <>
      {isStepMethod !== 'Blank Plan' && isStepMethod !== 'Clone from another template' && (
        <>
          <Grid container>
            <Grid
              xl={12}
              lg={12}
              sx={{ margin: '0 auto' }}
            >
              <Stack
                alignItems="center"
                sx={{ width: '100%', height: '100%' }}
              >
                <Box
                  sx={{
                    width: '100%',
                    height: 'calc(100dvh - 200px)',
                    marginBottom: '8px !important',
                  }}
                >
                  <Stack
                    my={laptopSmallSize ? 5 : 4}
                    alignItems="center"
                    sx={{ width: '100%' }}
                  >
                    <Box sx={{ height: '200px' }}>
                      <Stack
                        gap={4}
                        alignItems="center"
                      >
                        <Typography sx={{ fontSize: '40px' }}>
                          Create a New Project Template
                        </Typography>
                        <Typography sx={{ fontSize: '30px' }}>
                          Select an option to begin creating your project template
                        </Typography>
                      </Stack>
                    </Box>
                    <Grid
                      xl={8}
                      lg={12}
                      sx={{ margin: 'auto' }}
                    >
                      <Stack
                        display="flex"
                        justifyContent="center"
                        gap={7}
                        direction="row"
                        alignItems="center"
                        sx={{ minWidth: '70%' }}
                      >
                        <Box
                          sx={{ height: '330px', width: '300px', position: 'relative' }}
                          onMouseEnter={() => setHover2(true)}
                          onMouseLeave={() => setHover2(false)}
                        >
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              border: hover2 ? '2px solid #6366F1' : 'none',
                              borderRadius: '20px',
                              pointerEvents: 'none',
                            }}
                          />
                          <Card sx={{ height: '100%', width: '100%' }}>
                            <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                              <Stack
                                sx={{
                                  height: '80px',
                                  width: '80px',
                                  backgroundColor: '#15B79E',
                                  borderRadius: '20px',
                                }}
                              >
                                <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                                  <FontAwesomeIcon icon={faPlus} />
                                </SvgIcon>
                              </Stack>
                              <Stack
                                my={3}
                                gap={1}
                                sx={{ width: '100%', height: '98px' }}
                              >
                                <Typography variant="h6">Create Blank Template</Typography>
                                <Typography variant="body2">
                                  Start from scratch and create your project template step by step
                                </Typography>
                              </Stack>
                              {hover2 && (
                                <Button
                                  variant="contained"
                                  sx={{ transition: 'opacity 0.3s', opacity: hover2 ? 1 : 0 }}
                                  onClick={() => {
                                    setStepMethod('Blank Plan');
                                    setStep(1);
                                    if (setEditMode) setEditMode(false);
                                  }}
                                >
                                  Continue
                                </Button>
                              )}
                            </CardContent>
                          </Card>
                        </Box>

                        <Box
                          sx={{
                            height: '330px',
                            width: '300px',
                            position: 'relative',
                            cursor: 'pointer',
                          }}
                          onMouseEnter={() => setHover1(true)}
                          onMouseLeave={() => setHover1(false)}
                        >
                          <Box
                            sx={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              border: hover1 ? '2px solid #6366F1' : 'none',
                              borderRadius: '20px',
                              pointerEvents: 'none',
                            }}
                          />
                          <Card sx={{ height: '100%', width: '100%' }}>
                            <CardContent sx={{ padding: '24px', paddingBottom: '24px !important' }}>
                              <Stack
                                sx={{
                                  height: '80px',
                                  width: '80px',
                                  backgroundColor: '#6366F1',
                                  borderRadius: '20px',
                                }}
                              >
                                <SvgIcon sx={{ margin: 'auto', fontSize: '45px', color: 'white' }}>
                                  <FontAwesomeIcon icon={faRectangleList} />
                                </SvgIcon>
                              </Stack>
                              <Stack
                                my={3}
                                gap={1}
                                sx={{ width: '100%', height: '98px' }}
                              >
                                <Typography variant="h6">Clone Existing Template</Typography>
                                <Typography variant="body2">
                                  Select an existing template from the library to customize
                                </Typography>
                              </Stack>
                              {hover1 && (
                                <Button
                                  variant="contained"
                                  sx={{ transition: 'opacity 0.3s', opacity: hover1 ? 1 : 0 }}
                                  onClick={() => {
                                    setStepMethod('Clone from another template');
                                  }}
                                >
                                  Continue
                                </Button>
                              )}
                            </CardContent>
                          </Card>
                        </Box>
                      </Stack>
                    </Grid>
                  </Stack>
                </Box>
              </Stack>
            </Grid>
          </Grid>
        </>
      )}
      {isStepMethod === 'Blank Plan' && isStep === 1 && (
        <BlankPlanView context={blankPlanContext} />
      )}
      {isStepMethod === 'Clone from another template' && isStep === 0 && (
        <>
          <Grid container>
            <Grid
              xl={12}
              lg={12}
              md={12}
              xs={12}
            >
              <Box
                py={2}
                px={accordionX_Padding}
                sx={{ height: 'calc(100dvh - 84px)', width: '100%' }}
              >
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Stack gap={4}>
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 700, fontSize: '20px' }}
                      >
                        Start with a template to build your project
                      </Typography>
                      <TextField
                        fullWidth
                        placeholder="Search"
                        id="filled-start-adornment"
                        variant="filled"
                        sx={{
                          backgroundColor: 'white',
                          borderRadius: '8px',
                          flexGrow: 1,
                          '& .MuiFormLabel-asterisk': {
                            color: 'error.main',
                          },
                          '& .MuiInputBase-root': {
                            overflow: 'hidden',
                            alignItems: 'center',
                          },
                          '& .MuiFilledInput-input': {
                            paddingTop: '0 !important',
                            paddingBottom: '0 !important',
                            height: '48px',
                            lineHeight: '48px',
                          },
                        }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <SvgIcon
                                sx={{ fontSize: '16px', marginTop: '-14px', marginRight: '8px' }}
                              >
                                <FontAwesomeIcon icon={faMagnifyingGlass} />
                              </SvgIcon>
                            </InputAdornment>
                          ),
                          sx: {
                            height: '48px',
                          },
                        }}
                      />
                      <Stack gap={1}>
                        <Typography variant="subtitle1">Recommended</Typography>
                        <Grid
                          container
                          spacing={2}
                        >
                          <Grid
                            xs={4}
                            sm={4}
                            md={4}
                            lg={4}
                          >
                            <Box
                              sx={{
                                height: '74px',
                                width: '100%',
                                border: 'dashed 2px',
                                borderColor: 'text.secondary',
                                borderRadius: '12px',
                                px: 2,
                                py: 1,
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                '&:hover': {
                                  boxShadow: '0 4px 8px rgba(22, 76, 99, 0.3)',
                                },
                              }}
                              onClick={() => {
                                setStep(1);
                                setStepMethod('Blank Plan');
                              }}
                            >
                              <Stack
                                direction="row"
                                gap={1.5}
                                alignItems="center"
                              >
                                <SvgIcon sx={{ fontSize: '22px' }}>
                                  <FontAwesomeIcon icon={faPlus} />
                                </SvgIcon>
                                <Typography
                                  color={'text.secondary'}
                                  variant="subtitle1"
                                >
                                  Create blank project
                                </Typography>
                              </Stack>
                            </Box>
                          </Grid>
                          <Grid
                            xs={4}
                            sm={4}
                            md={4}
                            lg={4}
                          >
                            <Box
                              sx={{
                                height: 'auto',
                                width: '100%',
                                px: 2,
                                py: 1,
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                borderRadius: '12px',
                                '&:hover': {
                                  boxShadow: '0 4px 8px rgba(22, 76, 99, 0.3)',
                                },
                              }}
                              onClick={() => {
                                setStep(1);
                                setStepMethod('Blank Plan');
                                if (setEditMode) {
                                  setEditMode(true);
                                }
                                if (setViewRightPanel) {
                                  setViewRightPanel(true);
                                }
                                setProjectPlanName('5G Deployment');
                                setDescription(
                                  'Deploy cutting-edge 5G RAN technology to enhance network performance'
                                );
                              }}
                            >
                              <Stack
                                direction="row"
                                gap={1.5}
                                alignItems="center"
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '12px',
                                    backgroundColor: '#16B364',
                                    height: '60px',
                                    width: '60px',
                                  }}
                                >
                                  <SvgIcon sx={{ fontSize: '28px', color: 'white' }}>
                                    <FontAwesomeIcon icon={faPersonWalkingLuggage} />
                                  </SvgIcon>
                                </Box>
                                <Stack>
                                  <Typography variant="subtitle1">5G Deployment</Typography>
                                  <Typography variant="caption">
                                    Write a 1 line description
                                  </Typography>
                                </Stack>
                              </Stack>
                            </Box>
                          </Grid>
                          <Grid
                            xs={4}
                            sm={4}
                            md={4}
                            lg={4}
                          >
                            <Box
                              sx={{
                                height: 'auto',
                                width: '100%',
                                px: 2,
                                py: 1,
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                borderRadius: '12px',
                                '&:hover': {
                                  boxShadow: '0 4px 8px rgba(22, 76, 99, 0.3)',
                                },
                              }}
                            >
                              <Stack
                                direction="row"
                                gap={1.5}
                                alignItems="center"
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '12px',
                                    backgroundColor: '#9E77ED',
                                    height: '60px',
                                    width: '60px',
                                  }}
                                >
                                  <SvgIcon sx={{ fontSize: '28px', color: 'white' }}>
                                    <FontAwesomeIcon icon={faPersonWalkingLuggage} />
                                  </SvgIcon>
                                </Box>
                                <Stack>
                                  <Typography variant="subtitle1">5G Phase 2</Typography>
                                  <Typography variant="caption">
                                    Write a 1 line description
                                  </Typography>
                                </Stack>
                              </Stack>
                            </Box>
                          </Grid>
                        </Grid>
                        <Grid
                          container
                          spacing={2}
                        >
                          <Grid
                            xs={4}
                            sm={4}
                            md={4}
                            lg={4}
                          >
                            {' '}
                            <Box
                              sx={{
                                height: 'auto',
                                width: '100%',
                                px: 2,
                                py: 1,
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                borderRadius: '12px',
                                '&:hover': {
                                  boxShadow: '0 4px 8px rgba(22, 76, 99, 0.3)',
                                },
                              }}
                            >
                              <Stack
                                direction="row"
                                gap={1.5}
                                alignItems="center"
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '12px',
                                    backgroundColor: '#15B79E',
                                    height: '60px',
                                    width: '60px',
                                  }}
                                >
                                  <SvgIcon sx={{ fontSize: '28px', color: 'white' }}>
                                    <FontAwesomeIcon icon={faPersonWalkingLuggage} />
                                  </SvgIcon>
                                </Box>
                                <Stack>
                                  <Typography variant="subtitle1">5G Upgrade - West</Typography>
                                  <Typography variant="caption">
                                    Write a 1 line description
                                  </Typography>
                                </Stack>
                              </Stack>
                            </Box>
                          </Grid>
                          <Grid
                            xs={4}
                            sm={4}
                            md={4}
                            lg={4}
                          >
                            <Box
                              sx={{
                                height: 'auto',
                                width: '100%',
                                px: 2,
                                py: 1,
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                borderRadius: '12px',
                                '&:hover': {
                                  boxShadow: '0 4px 8px rgba(22, 76, 99, 0.3)',
                                },
                              }}
                            >
                              <Stack
                                direction="row"
                                gap={1.5}
                                alignItems="center"
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '12px',
                                    backgroundColor: '#06AED4',
                                    height: '60px',
                                    width: '60px',
                                  }}
                                >
                                  <SvgIcon sx={{ fontSize: '28px', color: 'white' }}>
                                    <FontAwesomeIcon icon={faPersonWalkingLuggage} />
                                  </SvgIcon>
                                </Box>
                                <Stack>
                                  <Typography variant="subtitle1">
                                    AWS Data Center Deployment
                                  </Typography>
                                  <Typography variant="caption">
                                    Write a 1 line description
                                  </Typography>
                                </Stack>
                              </Stack>
                            </Box>
                          </Grid>
                          <Grid
                            xs={4}
                            sm={4}
                            md={4}
                            lg={4}
                          >
                            <Box
                              sx={{
                                height: 'auto',
                                width: '100%',
                                px: 2,
                                py: 1,
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                borderRadius: '12px',
                                '&:hover': {
                                  boxShadow: '0 4px 8px rgba(22, 76, 99, 0.3)',
                                },
                              }}
                            >
                              <Stack
                                direction="row"
                                gap={1.5}
                                alignItems="center"
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '12px',
                                    backgroundColor: '#F79009',
                                    height: '60px',
                                    width: '60px',
                                  }}
                                >
                                  <SvgIcon sx={{ fontSize: '28px', color: 'white' }}>
                                    <FontAwesomeIcon icon={faPersonWalkingLuggage} />
                                  </SvgIcon>
                                </Box>
                                <Stack>
                                  <Typography variant="subtitle1">AWS Demo Template</Typography>
                                  <Typography variant="caption">
                                    Write a 1 line description
                                  </Typography>
                                </Stack>
                              </Stack>
                            </Box>
                          </Grid>
                        </Grid>
                        <Grid container>
                          <Grid
                            xs={4}
                            sm={4}
                            md={4}
                            lg={4}
                          >
                            <Box
                              sx={{
                                height: 'auto',
                                width: '100%',
                                px: 2,
                                py: 1,
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                borderRadius: '12px',
                                '&:hover': {
                                  boxShadow: '0 4px 8px rgba(22, 76, 99, 0.3)',
                                },
                              }}
                            >
                              <Stack
                                direction="row"
                                gap={1.5}
                                alignItems="center"
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '12px',
                                    backgroundColor: '#F04438',
                                    height: '60px',
                                    width: '60px',
                                  }}
                                >
                                  <SvgIcon sx={{ fontSize: '28px', color: 'white' }}>
                                    <FontAwesomeIcon icon={faPersonWalkingLuggage} />
                                  </SvgIcon>
                                </Box>
                                <Stack>
                                  <Typography variant="subtitle1">Believe Deployment</Typography>
                                  <Typography variant="caption">
                                    Write a 1 line description
                                  </Typography>
                                </Stack>
                              </Stack>
                            </Box>
                          </Grid>
                        </Grid>
                      </Stack>
                      <Stack gap={1}>
                        <Typography variant="subtitle1">Netcom Custom Templates</Typography>
                        <Grid
                          container
                          spacing={2}
                        >
                          <Grid
                            xs={4}
                            sm={4}
                            md={4}
                            lg={4}
                          >
                            <Box
                              sx={{
                                height: 'auto',
                                width: '100%',
                                px: 2,
                                py: 1,
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                borderRadius: '12px',
                                '&:hover': {
                                  boxShadow: '0 4px 8px rgba(22, 76, 99, 0.3)',
                                },
                              }}
                            >
                              <Stack
                                direction="row"
                                gap={1.5}
                                alignItems="center"
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '12px',
                                    backgroundColor: '#6366F1',
                                    height: '60px',
                                    width: '60px',
                                  }}
                                >
                                  <SvgIcon sx={{ fontSize: '28px', color: 'white' }}>
                                    <FontAwesomeIcon icon={faPersonWalkingLuggage} />
                                  </SvgIcon>
                                </Box>
                                <Stack>
                                  <Typography variant="subtitle1">Built to Suit</Typography>
                                  <Typography variant="caption">
                                    Write a 1 line description
                                  </Typography>
                                </Stack>
                              </Stack>
                            </Box>
                          </Grid>
                          <Grid
                            xs={4}
                            sm={4}
                            md={4}
                            lg={4}
                          >
                            <Box
                              sx={{
                                height: 'auto',
                                width: '100%',
                                px: 2,
                                py: 1,
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer',
                                borderRadius: '12px',
                                '&:hover': {
                                  boxShadow: '0 4px 8px rgba(22, 76, 99, 0.3)',
                                },
                              }}
                            >
                              <Stack
                                direction="row"
                                gap={1.5}
                                alignItems="center"
                              >
                                <Box
                                  sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '12px',
                                    backgroundColor: '#164C63',
                                    height: '60px',
                                    width: '60px',
                                  }}
                                >
                                  <SvgIcon sx={{ fontSize: '28px', color: 'white' }}>
                                    <FontAwesomeIcon icon={faPersonWalkingLuggage} />
                                  </SvgIcon>
                                </Box>
                                <Stack>
                                  <Typography variant="subtitle1">Customer Billing</Typography>
                                  <Typography variant="caption">
                                    Write a 1 line description
                                  </Typography>
                                </Stack>
                              </Stack>
                            </Box>
                          </Grid>
                        </Grid>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              </Box>
            </Grid>
          </Grid>
        </>
      )}
    </>
  );
};
