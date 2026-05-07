'use client';

import React, { useEffect, useState, useRef, FC } from 'react';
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

  const reorder = (list: any, startIndex: any, endIndex: any) => {
    const result = Array.from(list);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return result;
  };

  // Handle drag end for both levels
  const handleDragEnd = (result: any) => {
    const { source, destination, type } = result;

    if (!destination) return;

    if (type === 'LEVEL_0') {
      const items: any = reorder(accordionsLevel0, source.index, destination.index);
      setAccordionsLevel0(items);
    } else if (type.startsWith('TASK')) {
      const parentId = type.split('-')[1];
      const items = reorder(accordionsLevel1[parentId], source.index, destination.index);
      setAccordionsLevel1((prev) => ({ ...prev, [parentId]: items }));
    } else if (type.startsWith('FIELD')) {
      const parentId = type.split('-')[1];
      const items = reorder(accordionsLevel1[parentId], source.index, destination.index);
      setAccordionsLevel1((prev) => ({ ...prev, [parentId]: items }));
    }
  };

  const handleSaveLabel = (rowId: any) => {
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
      console.log('updatedState', updatedState);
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
    console.log('emailError', emailError);
    console.log('value', value.includes('@'));
    if (value.includes('@')) {
      const domain = value.split('@')[1];
      // console.log('this runs');
      console.log('domain', domain);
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

  useEffect(() => {
    console.log('fieldValues', fieldValues);
    console.log('currentLabel', currentLabel);

  }, [fieldValues, currentLabel]);

  const handleTimeToggleChange = (
    event: React.MouseEvent<HTMLElement>,
    newDefaultTimeToggle: string
  ) => {
    setDefaultTimeToggle(newDefaultTimeToggle);
  };

  function a11yProps(index: number) {
    return {
      id: `simple-tab-${index}`,
      'aria-controls': `simple-tabpanel-${index}`,
    };
  }

  interface TabPanelProps {
    children?: React.ReactNode;
    index: number;
    value: number;
  }

  function CustomTabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;

    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`simple-tabpanel-${index}`}
        aria-labelledby={`simple-tab-${index}`}
        {...other}
      >
        {value === index && (
          <Box>
            <div>{children}</div>
          </Box>
        )}
      </div>
    );
  }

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
                    height: 'calc(100vh - 200px)',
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
        <>
          <Grid container>
            <Grid
              xl={viewRightPanel ? 9 : 12}
              lg={viewRightPanel ? 9 : 12}
              md={viewRightPanel ? 9 : 12}
              xs={viewRightPanel ? 9 : 12}
            >
              <Box
                py={6}
                px={accordionX_Padding}
                sx={{ height: 'calc(100vh - 112px)', width: '100%' }}
              >
                <Stack
                  alignItems="center"
                  sx={{ height: '100%', width: '100%' }}
                >
                  <Stack
                    gap={1.5}
                    px={2}
                    sx={{ width: '100%' }}
                  >
                    <Grid
                      container
                      px={2}
                      pb={selectedField === 'Template Settings' ? 1 : 'none'}
                      sx={{
                        borderBottom:
                          selectedField === 'Template Settings' ? '2px Solid' : '0px Solid',
                        borderColor:
                          selectedField === 'Template Settings' ? 'primary.main' : '#E2E2E2',
                      }}
                    >
                      <Grid
                        xl={12}
                        lg={12}
                        md={12}
                        xs={12}
                      >
                        <Stack
                          gap={1}
                          sx={{
                            width: '100%',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            if (titlePropertiesOpen === false) {
                              setSelectedField('Template Settings');
                              setTitlePropertiesOpen(true);
                              setSectionPropertiesOpen(false);
                              setTaskPropertiesOpen(false);
                              setFieldPropertiesOpen(false);
                            }
                          }}
                        >
                          <TextField
                            fullWidth
                            value={
                              templateTitle !== ''
                                ? templateTitle
                                : selectedProject.length > 0 && selectedProject[0] !== ''
                                ? selectedProject[0]
                                : projectPlanName
                            }
                            onChange={(e) => setProjectPlanName(e.target.value)}
                            onBlur={handleBlurTitle}
                            onKeyPress={(e) => handleKeyPress(e, 'title')}
                            placeholder="Template Title"
                            // autoFocus
                            variant="outlined"
                            size="small"
                            sx={{
                              flexGrow: 1,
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
                              '& .MuiOutlinedInput-input': {
                                padding: '0px !important',
                                fontSize: '23px',
                                fontWeight: 700,
                              },
                              '& .MuiInputBase-root': {
                                overflow: 'hidden',
                                backgroundColor: 'transparent',
                              },
                              '& .MuiInputBase-input::placeholder': {
                                color: 'text.secondary',
                                opacity: 1,
                              },
                            }}
                          />

                          <TextField
                            fullWidth
                            value={
                              templateDescription !== ''
                                ? templateDescription
                                : selectedProject.length > 0 && selectedProject[0] !== ''
                                ? selectedDescription
                                : Description
                            }
                            onChange={(e) => setDescription(e.target.value)}
                            onBlur={handleBlurDescription}
                            onKeyPress={(e) => handleKeyPress(e, 'description')}
                            // autoFocus
                            placeholder="Template Description"
                            variant="outlined"
                            size="small"
                            sx={{
                              flexGrow: 1,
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
                              '& .MuiOutlinedInput-input': {
                                padding: '0px !important',
                              },
                              '& .MuiInputBase-root': {
                                overflow: 'hidden',
                                backgroundColor: 'transparent',
                              },
                              '& .MuiInputBase-input::placeholder': {
                                color: 'text.secondary',
                                opacity: 1,
                              },
                            }}
                          />
                        </Stack>
                      </Grid>
                      {/* <Grid
                        xl={2}
                        lg={2}
                        md={2}
                        xs={2}
                      >
                        <Stack
                          gap={1}
                          direction="row"
                          display="flex"
                          justifyContent="flex-end"
                          sx={{ width: '100%' }}
                        >
                          <IconButton
                            onClick={() => {
                              setStep(0);
                              setStepMethod('');
                            }}
                          >
                            <FontAwesomeIcon
                              icon={faTrash}
                              fontSize="20px"
                            />
                          </IconButton>
                          <IconButton
                            onClick={() => {
                              if (titlePropertiesOpen === false) {
                                setTitlePropertiesOpen(true);
                                setSectionPropertiesOpen(false);
                                setTaskPropertiesOpen(false);
                                setFieldPropertiesOpen(false);
                              }
                            }}
                          >
                            <FontAwesomeIcon
                              icon={faGear}
                              fontSize="20px"
                            />
                          </IconButton>
                        </Stack>
                      </Grid> */}
                    </Grid>
                    {isEditMode ? (
                      <>
                        <Scrollbar sx={{ maxHeight: 'calc(100vh - 224px)', overflowX: 'hidden' }}>
                          <GenericAccordion
                            data={data}
                            viewRightPanel={true}
                            setViewRightPanel={setViewRightPanel}
                            setData={setData}
                            titlePropertiesOpen={true}
                            setTitlePropertiesOpen={setTitlePropertiesOpen}
                            // sectionPropertiesOpen={false}
                            setSectionPropertiesOpen={setSectionPropertiesOpen}
                            // taskPropertiesOpen={false}
                            setTaskPropertiesOpen={setTaskPropertiesOpen}
                            // fieldPropertiesOpen={false}
                            setFieldPropertiesOpen={setFieldPropertiesOpen}
                            isSelectedField={selectedField}
                            setSelectedField={setSelectedField}
                            editableLabel={editableLabel}
                            setEditableLabel={setEditableLabel}
                            isEditing={isEditing}
                            setIsEditing={setIsEditing}
                            currentLabel={currentLabel}
                            setCurrentLabel={setCurrentLabel}
                            handleSaveLabel={handleSaveLabel}
                            handleEditLabel={handleEditLabel}
                          />
                        </Scrollbar>
                      </>
                    ) : isViewModeOnly ? (
                      <>
                        <Scrollbar sx={{ maxHeight: 'calc(100vh - 224px)', overflowX: 'hidden' }}>
                          <GenericAccordion
                            data={accordionData}
                            setData={setData}
                            editableLabel={editableLabel}
                            setEditableLabel={setEditableLabel}
                            isEditing={isEditing}
                            setIsEditing={setIsEditing}
                            currentLabel={currentLabel}
                            setCurrentLabel={setCurrentLabel}
                            handleSaveLabel={handleSaveLabel}
                            handleEditLabel={handleEditLabel}
                          />
                        </Scrollbar>
                      </>
                    ) : (
                      <>
                        <DragDropContext onDragEnd={handleDragEnd}>
                          <Droppable
                            droppableId="level-0"
                            type="LEVEL_0"
                          >
                            {(provided) => (
                              <div
                                {...provided.droppableProps}
                                ref={provided.innerRef}
                              >
                                {accordionsLevel0.length > 0 ? (
                                  <>
                                    {accordionsLevel0.map((accordionId, index) => (
                                      <Draggable
                                        key={accordionId}
                                        draggableId={accordionId}
                                        index={index}
                                      >
                                        {(provided) => (
                                          <Accordion
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            // {...provided.draggableProps}
                                            // {...provided.dragHandleProps}
                                            expanded={expandedAccordion[accordionId] === true}
                                            sx={{
                                              border: 'none',
                                              boxShadow: 'none',
                                              '&.Mui-expanded': {
                                                margin: '0px',
                                              },
                                            }}
                                          >
                                            <AccordionSummary
                                              {...provided.dragHandleProps} // Drag handle for accordion
                                              aria-controls={`${accordionId}-content`}
                                              id={`${accordionId}-header`}
                                              // onClick={() => {
                                              //   setSelectedField(accordionId);
                                              //   setTitlePropertiesOpen(false);
                                              //   setTaskPropertiesOpen(false);
                                              //   setFieldPropertiesOpen(false);
                                              //   if (sectionPropertiesOpen === false) {
                                              //     setSectionPropertiesOpen(true);
                                              //   }
                                              // }}
                                              onMouseDown={() => {
                                                // Trigger selection on touch/click/hold
                                                setSelectedField(accordionId);
                                                setTitlePropertiesOpen(false);
                                                setTaskPropertiesOpen(false);
                                                setFieldPropertiesOpen(false);
                                                if (sectionPropertiesOpen === false) {
                                                  setSectionPropertiesOpen(true);
                                                }
                                                setSelectedAccordionId(accordionId);
                                              }}
                                              sx={{
                                                cursor: 'pointer',
                                                minHeight: '40px',
                                                maxHeight: '48px',
                                                borderBottom:
                                                  selectedField === accordionId
                                                    ? '2px Solid'
                                                    : '0px Solid',
                                                borderColor:
                                                  selectedField === accordionId
                                                    ? 'primary.main'
                                                    : '#E2E2E2',
                                                '&.Mui-expanded': {
                                                  minHeight: '40px',
                                                  maxHeight: '48px',
                                                },
                                              }}
                                              onMouseEnter={() => setHoveredId(accordionId)}
                                              onMouseLeave={() => setHoveredId(null)}
                                            >
                                              <Stack
                                                direction="row"
                                                alignItems="center"
                                                justifyContent="space-between"
                                                sx={{ width: '100%' }}
                                              >
                                                <Stack
                                                  direction="row"
                                                  alignItems="center"
                                                  justifyContent="center"
                                                  gap={1.5}
                                                >
                                                  <Stack
                                                    direction="row"
                                                    alignItems="center"
                                                    justifyContent="center"
                                                  >
                                                    <IconButton
                                                      sx={{
                                                        color: 'primary.main',
                                                      }}
                                                      onClick={(e) => {
                                                        setMenuAnchor(e.currentTarget);
                                                        setShowMenu(1);
                                                      }}
                                                    >
                                                      <FontAwesomeIcon
                                                        icon={faPlus}
                                                        fontSize="20px"
                                                      />
                                                    </IconButton>
                                                    <IconButton
                                                      sx={{ color: 'primary.main' }}
                                                      onClick={() => {
                                                        console.log('Expanded Icon 1', hoverBlock);
                                                        handleAccordionToggle(accordionId);
                                                        expandedAccordion[accordionId]
                                                          ? setHoverBlock(0)
                                                          : setHoverBlock(2);
                                                      }}
                                                    >
                                                      <FontAwesomeIcon
                                                        icon={
                                                          expandedAccordion[accordionId]
                                                            ? faChevronUp
                                                            : faChevronDown
                                                        }
                                                        fontSize="20px"
                                                      />
                                                    </IconButton>
                                                  </Stack>
                                                  {editableText[accordionId] ? (
                                                    <TextField
                                                      fullWidth
                                                      // autoFocus
                                                      variant="outlined"
                                                      size="small"
                                                      value={
                                                        sectionTitles[accordionId] ||
                                                        textValues[accordionId] ||
                                                        'Section Title'
                                                      }
                                                      onChange={(e) =>
                                                        handleChangeSectionTitle(e, accordionId)
                                                      }
                                                      onBlur={() => handleBlur(accordionId)}
                                                      InputProps={{
                                                        style: { fontSize: '1rem', color: '#000' },
                                                      }}
                                                      sx={{
                                                        flexGrow: 1,
                                                        '&.MuiTextField-root .MuiInputBase-root': {
                                                          borderColor: 'transparent',
                                                        },
                                                        '&.MuiTextField-root .MuiInputBase-root:hover':
                                                          {
                                                            borderColor: 'transparent',
                                                          },
                                                        '& .MuiFormLabel-asterisk': {
                                                          color: 'error.main',
                                                        },
                                                        '& .MuiInputBase-root': {
                                                          overflow: 'hidden',
                                                        },
                                                        '& .MuiFilledInput-input': {
                                                          paddingTop: '14px !important',
                                                          paddingBottom: '14px !important',
                                                        },
                                                        '& .MuiInputBase-input::placeholder': {
                                                          color: 'success.main',
                                                          opacity: 1,
                                                        },
                                                      }}
                                                    />
                                                  ) : (
                                                    <Typography
                                                      color={'primary'}
                                                      variant="subtitle1"
                                                      onDoubleClick={() =>
                                                        handleDoubleClick(accordionId)
                                                      }
                                                    >
                                                      {sectionTitles[accordionId] ||
                                                        textValues[accordionId] ||
                                                        'Section Title'}
                                                    </Typography>
                                                  )}
                                                  <Typography
                                                    variant="body2"
                                                    color={'text.secondary'}
                                                  >
                                                    {getDirectChildCount(accordionId)}
                                                  </Typography>
                                                </Stack>
                                                <Stack
                                                  direction="row"
                                                  alignItems="center"
                                                  justifyContent="center"
                                                  gap={1}
                                                  sx={{
                                                    display:
                                                      hoveredId === accordionId ? 'flex' : 'none',
                                                  }}
                                                >
                                                  <IconButton
                                                    onClick={() => {
                                                      deleteAccordion(accordionId, 0);

                                                      // Remove the corresponding section title
                                                      setSectionTitles((prevTitles) => {
                                                        const updatedTitles = { ...prevTitles };
                                                        delete updatedTitles[accordionId]; // Remove the title for the deleted accordion
                                                        return updatedTitles;
                                                      });
                                                      setActiveParent(null);
                                                      setFieldPropertiesOpen(false);
                                                    }}
                                                  >
                                                    <FontAwesomeIcon
                                                      icon={faTrash}
                                                      fontSize="20px"
                                                    />
                                                  </IconButton>
                                                  <IconButton
                                                    onClick={() => {
                                                      setTitlePropertiesOpen(false);
                                                      setTaskPropertiesOpen(false);
                                                      setFieldPropertiesOpen(false);
                                                      if (sectionPropertiesOpen === false) {
                                                        setSectionPropertiesOpen(true);
                                                      }
                                                      setSelectedAccordionId(accordionId);
                                                    }}
                                                  >
                                                    <FontAwesomeIcon
                                                      icon={faGear}
                                                      fontSize="20px"
                                                    />
                                                  </IconButton>
                                                  <IconButton {...provided.dragHandleProps}>
                                                    <FontAwesomeIcon
                                                      icon={faGripDotsVertical}
                                                      fontSize="20px"
                                                    />
                                                  </IconButton>
                                                </Stack>
                                              </Stack>
                                            </AccordionSummary>

                                            {/* Tasks (LEVEL 1) */}
                                            <AccordionDetails
                                              sx={{
                                                padding: '0px',
                                              }}
                                            >
                                              {accordionsLevel1[accordionId] &&
                                              accordionsLevel1[accordionId].length > 0 ? (
                                                <>
                                                  <Droppable
                                                    droppableId={`TASK-${accordionId}`}
                                                    type={`TASK-${accordionId}`}
                                                  >
                                                    {(provided) => (
                                                      <div
                                                        ref={provided.innerRef}
                                                        {...provided.droppableProps}
                                                      >
                                                        {accordionsLevel1[accordionId]?.map(
                                                          (accordionChildId, taskIndex) => (
                                                            <div key={accordionChildId}>
                                                              {accordionChildId.includes(
                                                                '_field'
                                                              ) ? (
                                                                <Stack
                                                                  mt={1}
                                                                  mx={2}
                                                                  pl={2.5}
                                                                >
                                                                  <Table
                                                                    className="editable-tasks-drawer noRowBorders standardPadding"
                                                                    sx={{
                                                                      minWidth: 700,
                                                                      '& .MuiTableCell-body:first-child':
                                                                        {
                                                                          width: '200px !important',
                                                                          color: 'text.secondary',
                                                                        },
                                                                    }}
                                                                  >
                                                                    <TableBody>
                                                                      <TableRow
                                                                        onMouseEnter={() =>
                                                                          setHoveredId(
                                                                            accordionChildId
                                                                          )
                                                                        }
                                                                        onMouseLeave={() =>
                                                                          setHoveredId(null)
                                                                        }
                                                                      >
                                                                        <TableCell>
                                                                          <Stack
                                                                            direction="row"
                                                                            alignItems="center"
                                                                            gap={1}
                                                                          >
                                                                            {editableText[
                                                                              accordionChildId
                                                                            ] ? (
                                                                              <TextField
                                                                                fullWidth
                                                                                autoFocus
                                                                                variant="outlined"
                                                                                size="small"
                                                                                value={
                                                                                  textValues[
                                                                                    accordionChildId
                                                                                  ] || ''
                                                                                }
                                                                                onChange={(e) =>
                                                                                  handleChange(
                                                                                    e,
                                                                                    accordionChildId
                                                                                  )
                                                                                }
                                                                                onBlur={() =>
                                                                                  handleBlur(
                                                                                    accordionChildId
                                                                                  )
                                                                                }
                                                                                InputProps={{
                                                                                  style: {
                                                                                    fontSize:
                                                                                      '1rem',
                                                                                    color: '#000',
                                                                                  },
                                                                                }}
                                                                                sx={{
                                                                                  flexGrow: 1,
                                                                                  '&.MuiTextField-root .MuiInputBase-root':
                                                                                    {
                                                                                      borderColor:
                                                                                        'transparent',
                                                                                    },
                                                                                  '&.MuiTextField-root .MuiInputBase-root:hover':
                                                                                    {
                                                                                      borderColor:
                                                                                        'transparent',
                                                                                    },
                                                                                  '& .MuiFormLabel-asterisk':
                                                                                    {
                                                                                      color:
                                                                                        'error.main',
                                                                                    },
                                                                                  '& .MuiInputBase-root':
                                                                                    {
                                                                                      overflow:
                                                                                        'hidden',
                                                                                    },
                                                                                  '& .MuiFilledInput-input':
                                                                                    {
                                                                                      paddingTop:
                                                                                        '14px !important',
                                                                                      paddingBottom:
                                                                                        '14px !important',
                                                                                    },
                                                                                  '& .MuiInputBase-input::placeholder':
                                                                                    {
                                                                                      color:
                                                                                        'success.main',
                                                                                      opacity: 1,
                                                                                    },
                                                                                }}
                                                                              />
                                                                            ) : (
                                                                              <Typography
                                                                                color={'black'}
                                                                                variant="body2"
                                                                                onDoubleClick={() =>
                                                                                  handleDoubleClick(
                                                                                    accordionChildId
                                                                                  )
                                                                                }
                                                                              >
                                                                                {textValues[
                                                                                  accordionChildId
                                                                                ] ||
                                                                                  (accordionChildId.includes(
                                                                                    '_number'
                                                                                  )
                                                                                    ? 'Number'
                                                                                    : accordionChildId.includes(
                                                                                        '_date'
                                                                                      )
                                                                                    ? 'Date'
                                                                                    : accordionChildId.includes(
                                                                                        '_email'
                                                                                      )
                                                                                    ? 'Email'
                                                                                    : accordionChildId.includes(
                                                                                        '_alphanumeric'
                                                                                      )
                                                                                    ? 'Alphanumeric'
                                                                                    : accordionChildId.includes(
                                                                                        '_decimal'
                                                                                      )
                                                                                    ? 'Decimal'
                                                                                    : accordionChildId.includes(
                                                                                        '_currency'
                                                                                      )
                                                                                    ? 'Currency'
                                                                                    : accordionChildId.includes(
                                                                                        '_paragraph'
                                                                                      )
                                                                                    ? 'Description'
                                                                                    : accordionChildId.includes(
                                                                                        '_phone'
                                                                                      )
                                                                                    ? 'Phone number'
                                                                                    : accordionChildId.includes(
                                                                                        '_link'
                                                                                      )
                                                                                    ? 'Link'
                                                                                    : 'Text Block')}
                                                                              </Typography>
                                                                            )}
                                                                            {requiredField[
                                                                              accordionChildId
                                                                            ] && (
                                                                              <sup
                                                                                className="required-asterisk"
                                                                                style={{
                                                                                  color: 'red',
                                                                                }}
                                                                              >
                                                                                *
                                                                              </sup>
                                                                            )}
                                                                          </Stack>
                                                                        </TableCell>

                                                                        <TableCell
                                                                          sx={{ width: '500px' }}
                                                                        >
                                                                          <Stack
                                                                            direction="row"
                                                                            alignItems="center"
                                                                            gap={1}
                                                                          >
                                                                            <TextField
                                                                              // fullWidth
                                                                              placeholder={`Enter ${
                                                                                accordionChildId.includes(
                                                                                  '_number'
                                                                                )
                                                                                  ? 'number'
                                                                                  : accordionChildId.includes(
                                                                                      '_date'
                                                                                    )
                                                                                  ? 'date'
                                                                                  : accordionChildId.includes(
                                                                                      '_email'
                                                                                    )
                                                                                  ? 'email'
                                                                                  : accordionChildId.includes(
                                                                                      '_alphanumeric'
                                                                                    )
                                                                                  ? 'alphanumeric value'
                                                                                  : accordionChildId.includes(
                                                                                      '_decimal'
                                                                                    )
                                                                                  ? 'decimal value'
                                                                                  : accordionChildId.includes(
                                                                                      '_currency'
                                                                                    )
                                                                                  ? 'currency value'
                                                                                  : accordionChildId.includes(
                                                                                      '_paragraph'
                                                                                    )
                                                                                  ? 'description'
                                                                                  : accordionChildId.includes(
                                                                                      '_phone'
                                                                                    )
                                                                                  ? 'phone number'
                                                                                  : accordionChildId.includes(
                                                                                      '_link'
                                                                                    )
                                                                                  ? 'link'
                                                                                  : 'text'
                                                                              }`}
                                                                              value={
                                                                                fieldValues[
                                                                                  accordionChildId
                                                                                ] || ''
                                                                              }
                                                                              onChange={(e) => {
                                                                                const { value } =
                                                                                  e.target;
                                                                                setFieldValues(
                                                                                  (prev) => ({
                                                                                    ...prev,
                                                                                    [accordionChildId]:
                                                                                      value,
                                                                                  })
                                                                                );
                                                                              }}
                                                                              type={
                                                                                accordionChildId.includes(
                                                                                  '_number'
                                                                                ) ||
                                                                                accordionChildId.includes(
                                                                                  '_currency'
                                                                                ) ||
                                                                                accordionChildId.includes(
                                                                                  '_decimal'
                                                                                )
                                                                                  ? 'number'
                                                                                  : accordionChildId.includes(
                                                                                      '_date'
                                                                                    )
                                                                                  ? 'date'
                                                                                  : accordionChildId.includes(
                                                                                      '_email'
                                                                                    )
                                                                                  ? 'email'
                                                                                  : accordionChildId.includes(
                                                                                      '_alphanumeric'
                                                                                    )
                                                                                  ? 'alphanumeric'
                                                                                  : 'text'
                                                                              }
                                                                              InputProps={{
                                                                                style: {
                                                                                  fontSize: '1rem',
                                                                                  color: '#000',
                                                                                },
                                                                              }}
                                                                              sx={{
                                                                                width: '100px',
                                                                                flexGrow: 1,
                                                                                '& .MuiFormLabel-asterisk':
                                                                                  {
                                                                                    color:
                                                                                      'error.main',
                                                                                  },
                                                                                '& .MuiInputBase-root':
                                                                                  {
                                                                                    overflow:
                                                                                      'hidden',
                                                                                  },
                                                                                '& .MuiFilledInput-input':
                                                                                  {
                                                                                    paddingTop:
                                                                                      '14px !important',
                                                                                    paddingBottom:
                                                                                      '14px !important',
                                                                                  },
                                                                              }}
                                                                            />
                                                                            <Checkbox
                                                                              sx={{
                                                                                color:
                                                                                  'text.secondary',
                                                                                '&.Mui-checked': {
                                                                                  color:
                                                                                    'error.main',
                                                                                },
                                                                              }}
                                                                              icon={
                                                                                <FontAwesomeIcon
                                                                                  icon={faAsterisk}
                                                                                />
                                                                              }
                                                                              checkedIcon={
                                                                                <FontAwesomeIcon
                                                                                  icon={faAsterisk}
                                                                                />
                                                                              }
                                                                              checked={
                                                                                !!requiredField[
                                                                                  accordionChildId
                                                                                ]
                                                                              }
                                                                              onChange={() =>
                                                                                handleRequiredToggle(
                                                                                  accordionChildId
                                                                                )
                                                                              }
                                                                            />
                                                                          </Stack>
                                                                        </TableCell>
                                                                        <TableCell>
                                                                          <Stack
                                                                            direction="row"
                                                                            justifyContent="flex-end"
                                                                            gap={1}
                                                                            sx={{
                                                                              display:
                                                                                hoveredId ===
                                                                                accordionChildId
                                                                                  ? 'flex'
                                                                                  : 'none',
                                                                            }}
                                                                          >
                                                                            <IconButton
                                                                              onClick={() =>
                                                                                deleteAccordion(
                                                                                  accordionChildId,
                                                                                  1
                                                                                )
                                                                              }
                                                                            >
                                                                              <FontAwesomeIcon
                                                                                icon={faTrash}
                                                                                fontSize="20px"
                                                                              />
                                                                            </IconButton>
                                                                            <IconButton
                                                                              onClick={() => {
                                                                                setTitlePropertiesOpen(
                                                                                  false
                                                                                );
                                                                                setTaskPropertiesOpen(
                                                                                  false
                                                                                );
                                                                                setSectionPropertiesOpen(
                                                                                  false
                                                                                );
                                                                                if (
                                                                                  fieldPropertiesOpen ===
                                                                                  false
                                                                                ) {
                                                                                  setFieldPropertiesOpen(
                                                                                    true
                                                                                  );
                                                                                }
                                                                              }}
                                                                            >
                                                                              <FontAwesomeIcon
                                                                                icon={faGear}
                                                                                fontSize="20px"
                                                                              />
                                                                            </IconButton>
                                                                            <IconButton
                                                                            // {...provided.dragHandleProps}
                                                                            >
                                                                              <FontAwesomeIcon
                                                                                icon={
                                                                                  faGripDotsVertical
                                                                                }
                                                                                fontSize="20px"
                                                                              />
                                                                            </IconButton>
                                                                          </Stack>
                                                                        </TableCell>
                                                                      </TableRow>
                                                                    </TableBody>
                                                                  </Table>
                                                                </Stack>
                                                              ) : (
                                                                <>
                                                                  <Draggable
                                                                    key={accordionChildId}
                                                                    draggableId={accordionChildId}
                                                                    index={taskIndex}
                                                                  >
                                                                    {(provided) => (
                                                                      <Accordion
                                                                        ref={provided.innerRef}
                                                                        {...provided.draggableProps}
                                                                        expanded={
                                                                          expandedAccordion[
                                                                            accordionChildId
                                                                          ] === true
                                                                        }
                                                                        sx={{
                                                                          border: 'none',
                                                                          boxShadow: 'none',
                                                                          '&.Mui-expanded': {
                                                                            margin: '0px',
                                                                          },
                                                                        }}
                                                                      >
                                                                        <AccordionSummary
                                                                          {...provided.dragHandleProps}
                                                                          aria-controls={`${accordionChildId}-content`}
                                                                          id={`${accordionChildId}-header`}
                                                                          onMouseEnter={() =>
                                                                            setHoveredId(
                                                                              accordionChildId
                                                                            )
                                                                          }
                                                                          onMouseLeave={() =>
                                                                            setHoveredId(null)
                                                                          }
                                                                          // onClick={() => {
                                                                          //   setSelectedField(
                                                                          //     accordionChildId
                                                                          //   );
                                                                          //   setTitlePropertiesOpen(
                                                                          //     false
                                                                          //   );
                                                                          //   setFieldPropertiesOpen(
                                                                          //     false
                                                                          //   );
                                                                          //   setSectionPropertiesOpen(
                                                                          //     false
                                                                          //   );
                                                                          //   if (
                                                                          //     taskPropertiesOpen ===
                                                                          //     false
                                                                          //   ) {
                                                                          //     setTaskPropertiesOpen(
                                                                          //       true
                                                                          //     );
                                                                          //   }
                                                                          // }}
                                                                          onMouseDown={() => {
                                                                            // Trigger selection on touch/click/hold
                                                                            setSelectedField(
                                                                              accordionChildId
                                                                            );
                                                                            setTitlePropertiesOpen(
                                                                              false
                                                                            );
                                                                            setFieldPropertiesOpen(
                                                                              false
                                                                            );
                                                                            setSectionPropertiesOpen(
                                                                              false
                                                                            );
                                                                            if (
                                                                              taskPropertiesOpen ===
                                                                              false
                                                                            ) {
                                                                              setTaskPropertiesOpen(
                                                                                true
                                                                              );
                                                                            }
                                                                            setSelectedAccordionId(
                                                                              accordionChildId
                                                                            );
                                                                          }}
                                                                          sx={{
                                                                            cursor: 'pointer',
                                                                            minHeight: '40px',
                                                                            maxHeight: '48px',
                                                                            borderBottom:
                                                                              selectedField ===
                                                                              accordionChildId
                                                                                ? '2px Solid'
                                                                                : '0px Solid',
                                                                            borderColor:
                                                                              selectedField ===
                                                                              accordionChildId
                                                                                ? 'primary.main'
                                                                                : '#E2E2E2',
                                                                            '&.Mui-expanded': {
                                                                              minHeight: '40px',
                                                                              maxHeight: '48px',
                                                                            },
                                                                          }}
                                                                        >
                                                                          <Stack
                                                                            direction="row"
                                                                            alignItems="center"
                                                                            justifyContent="space-between"
                                                                            sx={{
                                                                              width: '100%',
                                                                              paddingLeft:
                                                                                '20px !important',
                                                                            }}
                                                                          >
                                                                            <Stack
                                                                              direction="row"
                                                                              alignItems="center"
                                                                              justifyContent="center"
                                                                              gap={1.5}
                                                                            >
                                                                              <Stack
                                                                                direction="row"
                                                                                alignItems="center"
                                                                                justifyContent="center"
                                                                              >
                                                                                <IconButton
                                                                                  sx={{
                                                                                    opacity:
                                                                                      hoveredId ===
                                                                                      accordionChildId
                                                                                        ? 1
                                                                                        : 0,
                                                                                    transition:
                                                                                      'opacity 0.01s ease',
                                                                                  }}
                                                                                  onClick={(e) => {
                                                                                    setMenuAnchor(
                                                                                      e.currentTarget
                                                                                    );
                                                                                    setShowMenu(3);
                                                                                  }}
                                                                                >
                                                                                  <FontAwesomeIcon
                                                                                    icon={faPlus}
                                                                                    fontSize="20px"
                                                                                  />
                                                                                </IconButton>
                                                                                <IconButton
                                                                                  onClick={() => {
                                                                                    handleAccordionToggle(
                                                                                      accordionChildId
                                                                                    );
                                                                                    expandedAccordion[
                                                                                      accordionChildId
                                                                                    ]
                                                                                      ? setHoverBlock(
                                                                                          2
                                                                                        )
                                                                                      : setHoverBlock(
                                                                                          3
                                                                                        );
                                                                                    console.log(
                                                                                      'Expanded Icon 2',
                                                                                      hoverBlock
                                                                                    );
                                                                                  }}
                                                                                >
                                                                                  <FontAwesomeIcon
                                                                                    icon={
                                                                                      expandedAccordion[
                                                                                        accordionChildId
                                                                                      ]
                                                                                        ? faChevronUp
                                                                                        : faChevronDown
                                                                                    }
                                                                                    fontSize="20px"
                                                                                  />
                                                                                </IconButton>
                                                                              </Stack>
                                                                              {editableText[
                                                                                accordionChildId
                                                                              ] ? (
                                                                                <TextField
                                                                                  fullWidth
                                                                                  autoFocus
                                                                                  variant="outlined"
                                                                                  size="small"
                                                                                  value={
                                                                                    taskTitles[
                                                                                      accordionChildId
                                                                                    ] ||
                                                                                    textValues[
                                                                                      accordionChildId
                                                                                    ] ||
                                                                                    'Task Title'
                                                                                  }
                                                                                  onChange={(e) =>
                                                                                    handleChangeTaskTitle(
                                                                                      e,
                                                                                      accordionChildId
                                                                                    )
                                                                                  }
                                                                                  onBlur={() =>
                                                                                    handleBlur(
                                                                                      accordionChildId
                                                                                    )
                                                                                  }
                                                                                  InputProps={{
                                                                                    style: {
                                                                                      fontSize:
                                                                                        '1rem',
                                                                                      color: '#000',
                                                                                    },
                                                                                  }}
                                                                                />
                                                                              ) : (
                                                                                <Typography
                                                                                  sx={{
                                                                                    fontWeight: 500,
                                                                                  }}
                                                                                  variant="body2"
                                                                                  onDoubleClick={() =>
                                                                                    handleDoubleClick(
                                                                                      accordionChildId
                                                                                    )
                                                                                  }
                                                                                >
                                                                                  {taskTitles[
                                                                                    accordionChildId
                                                                                  ] ||
                                                                                    textValues[
                                                                                      accordionChildId
                                                                                    ] ||
                                                                                    'Task Title'}
                                                                                </Typography>
                                                                              )}
                                                                              <Typography variant="body2">
                                                                                {getChildCount(
                                                                                  accordionChildId
                                                                                )}
                                                                              </Typography>
                                                                            </Stack>
                                                                            <Stack
                                                                              direction="row"
                                                                              alignItems="center"
                                                                              justifyContent="center"
                                                                              gap={1}
                                                                              sx={{
                                                                                display:
                                                                                  hoveredId ===
                                                                                  accordionChildId
                                                                                    ? 'flex'
                                                                                    : 'none',
                                                                              }}
                                                                            >
                                                                              <IconButton
                                                                                onClick={() => {
                                                                                  deleteAccordion(
                                                                                    accordionChildId,
                                                                                    1
                                                                                  );
                                                                                  // Remove the corresponding section title
                                                                                  setTaskTitles(
                                                                                    (
                                                                                      prevTitles
                                                                                    ) => {
                                                                                      const updatedTitles =
                                                                                        {
                                                                                          ...prevTitles,
                                                                                        };
                                                                                      delete updatedTitles[
                                                                                        accordionChildId
                                                                                      ]; // Remove the title for the deleted accordion
                                                                                      return updatedTitles;
                                                                                    }
                                                                                  );
                                                                                }}
                                                                              >
                                                                                <FontAwesomeIcon
                                                                                  icon={faTrash}
                                                                                  fontSize="20px"
                                                                                />
                                                                              </IconButton>
                                                                              <IconButton
                                                                                onClick={() => {
                                                                                  setTitlePropertiesOpen(
                                                                                    false
                                                                                  );
                                                                                  setFieldPropertiesOpen(
                                                                                    false
                                                                                  );
                                                                                  setSectionPropertiesOpen(
                                                                                    false
                                                                                  );
                                                                                  if (
                                                                                    taskPropertiesOpen ===
                                                                                    false
                                                                                  ) {
                                                                                    setTaskPropertiesOpen(
                                                                                      true
                                                                                    );
                                                                                  }
                                                                                }}
                                                                              >
                                                                                <FontAwesomeIcon
                                                                                  icon={faGear}
                                                                                  fontSize="20px"
                                                                                />
                                                                              </IconButton>
                                                                              <IconButton
                                                                                {...provided.dragHandleProps}
                                                                              >
                                                                                <FontAwesomeIcon
                                                                                  icon={
                                                                                    faGripDotsVertical
                                                                                  }
                                                                                  fontSize="20px"
                                                                                />
                                                                              </IconButton>
                                                                            </Stack>
                                                                          </Stack>
                                                                        </AccordionSummary>
                                                                        {/* Fields (LEVEL 2) */}
                                                                        <AccordionDetails
                                                                          sx={{
                                                                            padding: '0px',
                                                                            paddingTop: '12px',
                                                                          }}
                                                                        >
                                                                          {accordionsLevel1[
                                                                            accordionChildId
                                                                          ] &&
                                                                          accordionsLevel1[
                                                                            accordionChildId
                                                                          ].length > 0 ? (
                                                                            <>
                                                                              <Droppable
                                                                                droppableId={`FIELD-${accordionChildId}`}
                                                                                type={`FIELD-${accordionChildId}`}
                                                                              >
                                                                                {(provided) => (
                                                                                  <div
                                                                                    ref={
                                                                                      provided.innerRef
                                                                                    }
                                                                                    {...provided.droppableProps}
                                                                                  >
                                                                                    {accordionsLevel1[
                                                                                      accordionChildId
                                                                                    ]?.map(
                                                                                      (
                                                                                        fieldId,
                                                                                        fieldIndex
                                                                                      ) => (
                                                                                        <div
                                                                                          key={
                                                                                            fieldId
                                                                                          }
                                                                                        >
                                                                                          <Stack
                                                                                            ml={2}
                                                                                            pl={4.5}
                                                                                          >
                                                                                            <Table
                                                                                              className=" noRowBorders "
                                                                                              sx={{
                                                                                                minWidth: 700,
                                                                                                '& .MuiTableCell-body:first-child':
                                                                                                  {
                                                                                                    width:
                                                                                                      '200px !important',
                                                                                                    color:
                                                                                                      'text.secondary',
                                                                                                  },
                                                                                              }}
                                                                                            >
                                                                                              <TableBody>
                                                                                                <Draggable
                                                                                                  key={
                                                                                                    fieldId
                                                                                                  }
                                                                                                  draggableId={
                                                                                                    fieldId
                                                                                                  }
                                                                                                  index={
                                                                                                    fieldIndex
                                                                                                  }
                                                                                                >
                                                                                                  {(
                                                                                                    provided
                                                                                                  ) => (
                                                                                                    <Tooltip
                                                                                                      title={
                                                                                                        fieldHoverText[
                                                                                                          fieldId
                                                                                                        ] ||
                                                                                                        ''
                                                                                                        // getFieldLabel(
                                                                                                        //   fieldId
                                                                                                        // )
                                                                                                      }
                                                                                                      arrow
                                                                                                      placement="left"
                                                                                                    >
                                                                                                      <TableRow
                                                                                                        ref={
                                                                                                          provided.innerRef
                                                                                                        }
                                                                                                        {...provided.draggableProps}
                                                                                                        {...provided.dragHandleProps}
                                                                                                        onMouseEnter={() =>
                                                                                                          setHoveredId(
                                                                                                            fieldId
                                                                                                          )
                                                                                                        }
                                                                                                        onMouseLeave={() =>
                                                                                                          setHoveredId(
                                                                                                            null
                                                                                                          )
                                                                                                        }
                                                                                                        onMouseDown={() => {
                                                                                                          // Trigger selection on touch/click/hold
                                                                                                          setSelectedField(
                                                                                                            fieldId
                                                                                                          );
                                                                                                          console.log(
                                                                                                            fieldId
                                                                                                          );
                                                                                                          setFieldType(
                                                                                                            fieldId
                                                                                                          );
                                                                                                          setTitlePropertiesOpen(
                                                                                                            false
                                                                                                          );
                                                                                                          setSectionPropertiesOpen(
                                                                                                            false
                                                                                                          );
                                                                                                          setTaskPropertiesOpen(
                                                                                                            false
                                                                                                          );
                                                                                                          if (
                                                                                                            fieldPropertiesOpen ===
                                                                                                            false
                                                                                                          ) {
                                                                                                            setFieldPropertiesOpen(
                                                                                                              true
                                                                                                            );
                                                                                                          }
                                                                                                          setSelectedAccordionId(
                                                                                                            fieldId
                                                                                                          );
                                                                                                        }}
                                                                                                        sx={{
                                                                                                          border:
                                                                                                            selectedField ===
                                                                                                            fieldId
                                                                                                              ? '1px solid'
                                                                                                              : '1px solid',
                                                                                                          borderColor:
                                                                                                            selectedField ===
                                                                                                            fieldId
                                                                                                              ? 'primary.main'
                                                                                                              : 'transparent',
                                                                                                          height:
                                                                                                            'auto',
                                                                                                          borderRadius:
                                                                                                            '12px',
                                                                                                          cursor:
                                                                                                            'pointer',
                                                                                                        }}
                                                                                                      >
                                                                                                        <TableCell>
                                                                                                          <Stack
                                                                                                            direction="row"
                                                                                                            alignItems="center"
                                                                                                            ml={
                                                                                                              0.5
                                                                                                            }
                                                                                                            gap={
                                                                                                              1.5
                                                                                                            }
                                                                                                          >
                                                                                                            <IconButton
                                                                                                              sx={{
                                                                                                                opacity:
                                                                                                                  hoveredId ===
                                                                                                                  fieldId
                                                                                                                    ? 1
                                                                                                                    : 0,
                                                                                                                transition:
                                                                                                                  'opacity 0.01s ease',
                                                                                                              }}
                                                                                                              onClick={(
                                                                                                                e
                                                                                                              ) => {
                                                                                                                setMenuAnchor(
                                                                                                                  e.currentTarget
                                                                                                                );
                                                                                                                setShowMenu(
                                                                                                                  55
                                                                                                                );
                                                                                                                setActiveParent(
                                                                                                                  accordionChildId
                                                                                                                );
                                                                                                              }}
                                                                                                            >
                                                                                                              <FontAwesomeIcon
                                                                                                                icon={
                                                                                                                  faPlus
                                                                                                                }
                                                                                                                fontSize="20px"
                                                                                                              />
                                                                                                            </IconButton>
                                                                                                            <Stack
                                                                                                              direction="row"
                                                                                                              alignItems="center"
                                                                                                              gap={
                                                                                                                0.5
                                                                                                              }
                                                                                                            >
                                                                                                              {editableText[
                                                                                                                fieldId
                                                                                                              ] ? (
                                                                                                                <TextField
                                                                                                                  fullWidth
                                                                                                                  autoFocus
                                                                                                                  variant="outlined"
                                                                                                                  size="small"
                                                                                                                  value={
                                                                                                                    fieldTitles[
                                                                                                                      fieldId
                                                                                                                    ] ||
                                                                                                                    textValues[
                                                                                                                      fieldId
                                                                                                                    ] ||
                                                                                                                    ''
                                                                                                                  }
                                                                                                                  onChange={(
                                                                                                                    e
                                                                                                                  ) =>
                                                                                                                    handleChangeFieldTitle(
                                                                                                                      e,
                                                                                                                      fieldId
                                                                                                                    )
                                                                                                                  }
                                                                                                                  onBlur={() =>
                                                                                                                    handleBlur(
                                                                                                                      fieldId
                                                                                                                    )
                                                                                                                  }
                                                                                                                  InputProps={{
                                                                                                                    style:
                                                                                                                      {
                                                                                                                        fontSize:
                                                                                                                          '1rem',
                                                                                                                        color:
                                                                                                                          '#000',
                                                                                                                      },
                                                                                                                  }}
                                                                                                                  sx={{
                                                                                                                    flexGrow: 1,
                                                                                                                    '&.MuiTextField-root .MuiInputBase-root':
                                                                                                                      {
                                                                                                                        borderColor:
                                                                                                                          'transparent',
                                                                                                                      },
                                                                                                                    '&.MuiTextField-root .MuiInputBase-root:hover':
                                                                                                                      {
                                                                                                                        borderColor:
                                                                                                                          'transparent',
                                                                                                                      },
                                                                                                                    '& .MuiFormLabel-asterisk':
                                                                                                                      {
                                                                                                                        color:
                                                                                                                          'error.main',
                                                                                                                      },
                                                                                                                    '& .MuiInputBase-root':
                                                                                                                      {
                                                                                                                        overflow:
                                                                                                                          'hidden',
                                                                                                                      },
                                                                                                                    '& .MuiFilledInput-input':
                                                                                                                      {
                                                                                                                        paddingTop:
                                                                                                                          '14px !important',
                                                                                                                        paddingBottom:
                                                                                                                          '14px !important',
                                                                                                                      },
                                                                                                                    '& .MuiInputBase-input::placeholder':
                                                                                                                      {
                                                                                                                        color:
                                                                                                                          'success.main',
                                                                                                                        opacity: 1,
                                                                                                                      },
                                                                                                                  }}
                                                                                                                />
                                                                                                              ) : (
                                                                                                                <Typography
                                                                                                                  color={
                                                                                                                    'text.secondary'
                                                                                                                  }
                                                                                                                  variant="body2"
                                                                                                                  onDoubleClick={() =>
                                                                                                                    handleDoubleClick(
                                                                                                                      fieldId
                                                                                                                    )
                                                                                                                  }
                                                                                                                >
                                                                                                                  {fieldTitles[
                                                                                                                    fieldId
                                                                                                                  ] ||
                                                                                                                    textValues[
                                                                                                                      fieldId
                                                                                                                    ] ||
                                                                                                                    getFieldLabel(
                                                                                                                      fieldId
                                                                                                                    )}
                                                                                                                </Typography>
                                                                                                              )}
                                                                                                              {requiredField[
                                                                                                                fieldId
                                                                                                              ] && (
                                                                                                                <sup
                                                                                                                  className="required-asterisk"
                                                                                                                  style={{
                                                                                                                    color:
                                                                                                                      'red',
                                                                                                                  }}
                                                                                                                >
                                                                                                                  *
                                                                                                                </sup>
                                                                                                              )}
                                                                                                            </Stack>
                                                                                                          </Stack>
                                                                                                        </TableCell>

                                                                                                        <TableCell
                                                                                                          sx={{
                                                                                                            width: accordionFieldWidth,
                                                                                                          }}
                                                                                                        >
                                                                                                          <Stack
                                                                                                            direction="row"
                                                                                                            alignItems="center"
                                                                                                            gap={
                                                                                                              1
                                                                                                            }
                                                                                                          >
                                                                                                            <Box
                                                                                                              sx={{
                                                                                                                position:
                                                                                                                  'relative',
                                                                                                                width:
                                                                                                                  '100%',
                                                                                                              }}
                                                                                                            >
                                                                                                              {fieldId.includes(
                                                                                                                '_document'
                                                                                                              ) ? (
                                                                                                                <>
                                                                                                                  <FileDropzone
                                                                                                                    accept={fileType[
                                                                                                                      fieldId
                                                                                                                    ]?.reduce(
                                                                                                                      (
                                                                                                                        acc,
                                                                                                                        type
                                                                                                                      ) => {
                                                                                                                        // Ensure that `type` is always a valid key in `fileTypeMap`
                                                                                                                        const mimeType =
                                                                                                                          fileTypeMap[
                                                                                                                            type
                                                                                                                          ];
                                                                                                                        if (
                                                                                                                          mimeType
                                                                                                                        ) {
                                                                                                                          acc[
                                                                                                                            mimeType
                                                                                                                          ] =
                                                                                                                            [];
                                                                                                                        }
                                                                                                                        return acc;
                                                                                                                      },
                                                                                                                      {} as Record<
                                                                                                                        string,
                                                                                                                        []
                                                                                                                      >
                                                                                                                    )} // Type the accumulator to ensure it's a Record<string, []>
                                                                                                                    caption={
                                                                                                                      'Max size: 10MB'
                                                                                                                    }
                                                                                                                    width={
                                                                                                                      434
                                                                                                                    }
                                                                                                                    uploaderText="Choose a file or drag here"
                                                                                                                  />
                                                                                                                  <Typography
                                                                                                                    color="text.secondary"
                                                                                                                    // variant="body2"
                                                                                                                    sx={{
                                                                                                                      marginTop:
                                                                                                                        '8px',
                                                                                                                      fontSize:
                                                                                                                        '0.75rem',
                                                                                                                      fontWeight: 500,
                                                                                                                    }}
                                                                                                                  >
                                                                                                                    {modifiedHelperTextFields[
                                                                                                                      fieldId
                                                                                                                    ]
                                                                                                                      ? fieldHelperText[
                                                                                                                          fieldId
                                                                                                                        ] // Show modified helper text if it exists
                                                                                                                      : getFieldLabel(
                                                                                                                          fieldId
                                                                                                                        )}
                                                                                                                  </Typography>
                                                                                                                </>
                                                                                                              ) : (
                                                                                                                <>
                                                                                                                  <TextField
                                                                                                                    fullWidth
                                                                                                                    placeholder={
                                                                                                                      modifiedPlaceHolderFields[
                                                                                                                        fieldId
                                                                                                                      ]
                                                                                                                        ? fieldPlaceHolder[
                                                                                                                            fieldId
                                                                                                                          ] // Show modified placeholder text if it exists
                                                                                                                        : getFieldLabel(
                                                                                                                            fieldId
                                                                                                                          ) // Show the default placeholder text otherwise
                                                                                                                    }
                                                                                                                    value={
                                                                                                                      fieldValues[
                                                                                                                        fieldId
                                                                                                                      ] ||
                                                                                                                      ''
                                                                                                                    }
                                                                                                                    helperText={
                                                                                                                      fieldId &&
                                                                                                                      confirmationEmailField[
                                                                                                                        fieldId
                                                                                                                      ]
                                                                                                                        ? '' // Hide helper text for the email field when confirmationEmailField is checked
                                                                                                                        : fieldId.includes(
                                                                                                                            '_email'
                                                                                                                          )
                                                                                                                        ? modifiedHelperTextFields[
                                                                                                                            fieldId
                                                                                                                          ]
                                                                                                                          ? fieldHelperText[
                                                                                                                              fieldId
                                                                                                                            ] // Show modified helper text if it exists
                                                                                                                          : 'example@sample.com' // Show initial default helper text for email fields
                                                                                                                        : modifiedHelperTextFields[
                                                                                                                            fieldId
                                                                                                                          ]
                                                                                                                        ? fieldHelperText[
                                                                                                                            fieldId
                                                                                                                          ] // Show modified helper text if it exists
                                                                                                                        : getFieldLabel(
                                                                                                                            fieldId
                                                                                                                          ) // Show the default helper text otherwise
                                                                                                                    }
                                                                                                                    disabled={
                                                                                                                      isReadOnly[
                                                                                                                        fieldId
                                                                                                                      ]
                                                                                                                    }
                                                                                                                    onChange={(
                                                                                                                      e
                                                                                                                    ) =>
                                                                                                                      handleChangeFieldValue(
                                                                                                                        e,
                                                                                                                        fieldId
                                                                                                                      )
                                                                                                                    }
                                                                                                                    type={
                                                                                                                      fieldId.includes(
                                                                                                                        '_phone'
                                                                                                                      )
                                                                                                                        ? 'tel'
                                                                                                                        : fieldId.includes(
                                                                                                                            '_number'
                                                                                                                          ) ||
                                                                                                                          fieldId.includes(
                                                                                                                            '_currency'
                                                                                                                          ) ||
                                                                                                                          fieldId.includes(
                                                                                                                            '_decimal'
                                                                                                                          )
                                                                                                                        ? 'number'
                                                                                                                        : fieldId.includes(
                                                                                                                            '_date'
                                                                                                                          )
                                                                                                                        ? 'date'
                                                                                                                        : fieldId.includes(
                                                                                                                            '_email'
                                                                                                                          )
                                                                                                                        ? 'email'
                                                                                                                        : 'text'
                                                                                                                    }
                                                                                                                    inputProps={{
                                                                                                                      pattern:
                                                                                                                        fieldId.includes(
                                                                                                                          '_phone'
                                                                                                                        )
                                                                                                                          ? '^+?(1|44|92|91|61)[s-()]?[0-9]{1,4}[s-()]?[0-9]{3}[s-()]?[0-9]{3}[s-()]?[0-9]{3}$' // phone number pattern
                                                                                                                          : undefined,
                                                                                                                      maxLength:
                                                                                                                        fieldId.includes(
                                                                                                                          '_phone'
                                                                                                                        )
                                                                                                                          ? 15
                                                                                                                          : undefined, // Max length for phone numbers
                                                                                                                    }}
                                                                                                                    InputProps={{
                                                                                                                      endAdornment:
                                                                                                                        getFieldIcon(
                                                                                                                          fieldId
                                                                                                                        ) ? (
                                                                                                                          <InputAdornment position="end">
                                                                                                                            <FontAwesomeIcon
                                                                                                                              icon={
                                                                                                                                getFieldIcon(
                                                                                                                                  fieldId
                                                                                                                                ) as IconProp
                                                                                                                              } // Type assertion to ensure compatibility
                                                                                                                              style={{
                                                                                                                                color:
                                                                                                                                  '#555',
                                                                                                                                marginRight:
                                                                                                                                  '8px',
                                                                                                                              }}
                                                                                                                            />
                                                                                                                          </InputAdornment>
                                                                                                                        ) : null,
                                                                                                                      style:
                                                                                                                        {
                                                                                                                          fontSize:
                                                                                                                            '1rem',
                                                                                                                          color:
                                                                                                                            '#000',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                    sx={{
                                                                                                                      width:
                                                                                                                        '100%',
                                                                                                                      flexGrow: 1,
                                                                                                                      '& .MuiFormLabel-asterisk':
                                                                                                                        {
                                                                                                                          color:
                                                                                                                            'error.main',
                                                                                                                        },
                                                                                                                      '& .MuiInputBase-root':
                                                                                                                        {
                                                                                                                          overflow:
                                                                                                                            'hidden',
                                                                                                                        },
                                                                                                                      '& .MuiFilledInput-input':
                                                                                                                        {
                                                                                                                          paddingTop:
                                                                                                                            '14px !important',
                                                                                                                          paddingBottom:
                                                                                                                            '14px !important',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                  />
                                                                                                                </>
                                                                                                              )}
                                                                                                              {/* Conditionally render a second TextField if confirmationEmailField is true */}
                                                                                                              {fieldId &&
                                                                                                                confirmationEmailField[
                                                                                                                  fieldId
                                                                                                                ] && (
                                                                                                                  <TextField
                                                                                                                    fullWidth
                                                                                                                    placeholder={
                                                                                                                      confirmationEmailPlaceHolder[
                                                                                                                        fieldId
                                                                                                                      ] ||
                                                                                                                      'Confirmation Email'
                                                                                                                    }
                                                                                                                    value={
                                                                                                                      confirmationEmailFieldValues[
                                                                                                                        fieldId
                                                                                                                      ] ||
                                                                                                                      ''
                                                                                                                    }
                                                                                                                    helperText={
                                                                                                                      fieldId.includes(
                                                                                                                        '_email'
                                                                                                                      )
                                                                                                                        ? modifiedHelperTextFields[
                                                                                                                            fieldId
                                                                                                                          ]
                                                                                                                          ? fieldHelperText[
                                                                                                                              fieldId
                                                                                                                            ] // Show modified helper text if it exists
                                                                                                                          : 'example@sample.com'
                                                                                                                        : ''
                                                                                                                    }
                                                                                                                    onChange={(
                                                                                                                      e
                                                                                                                    ) => {
                                                                                                                      const {
                                                                                                                        value,
                                                                                                                      } =
                                                                                                                        e.target;
                                                                                                                      setConfirmationEmailFieldValues(
                                                                                                                        (
                                                                                                                          prev
                                                                                                                        ) => ({
                                                                                                                          ...prev,
                                                                                                                          [fieldId]:
                                                                                                                            value,
                                                                                                                        })
                                                                                                                      );
                                                                                                                    }}
                                                                                                                    onBlur={() =>
                                                                                                                      fieldId &&
                                                                                                                      handleBlur(
                                                                                                                        fieldId
                                                                                                                      )
                                                                                                                    }
                                                                                                                    InputProps={{
                                                                                                                      style:
                                                                                                                        {
                                                                                                                          fontSize:
                                                                                                                            '1rem',
                                                                                                                          color:
                                                                                                                            '#000',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                    sx={{
                                                                                                                      width:
                                                                                                                        '100%',
                                                                                                                      marginTop:
                                                                                                                        '10px', // Add margin top to the confirmation email field
                                                                                                                      flexGrow: 1,
                                                                                                                      '& .MuiFormLabel-asterisk':
                                                                                                                        {
                                                                                                                          color:
                                                                                                                            'error.main',
                                                                                                                        },
                                                                                                                      '& .MuiInputBase-root':
                                                                                                                        {
                                                                                                                          overflow:
                                                                                                                            'hidden',
                                                                                                                        },
                                                                                                                      '& .MuiFilledInput-input':
                                                                                                                        {
                                                                                                                          paddingTop:
                                                                                                                            '14px !important',
                                                                                                                          paddingBottom:
                                                                                                                            '14px !important',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                  />
                                                                                                                )}
                                                                                                              {/*  Conditionally render the time input field  */}
                                                                                                              {timeField[
                                                                                                                fieldId
                                                                                                              ] &&
                                                                                                                fieldId.includes(
                                                                                                                  '_date'
                                                                                                                ) && (
                                                                                                                  <TextField
                                                                                                                    fullWidth
                                                                                                                    type="time"
                                                                                                                    value={
                                                                                                                      fieldValues[
                                                                                                                        `${fieldId}_time`
                                                                                                                      ] ||
                                                                                                                      ''
                                                                                                                    }
                                                                                                                    helperText={
                                                                                                                      fieldId.includes(
                                                                                                                        '_email'
                                                                                                                      )
                                                                                                                        ? modifiedHelperTextFields[
                                                                                                                            fieldId
                                                                                                                          ]
                                                                                                                          ? fieldHelperText[
                                                                                                                              fieldId
                                                                                                                            ] // Show modified helper text if it exists
                                                                                                                          : 'example@sample.com'
                                                                                                                        : ''
                                                                                                                    }
                                                                                                                    onChange={(
                                                                                                                      e
                                                                                                                    ) =>
                                                                                                                      handleChangeFieldValue(
                                                                                                                        e,
                                                                                                                        `${fieldId}_time`
                                                                                                                      )
                                                                                                                    }
                                                                                                                    InputProps={{
                                                                                                                      style:
                                                                                                                        {
                                                                                                                          fontSize:
                                                                                                                            '1rem',
                                                                                                                          color:
                                                                                                                            '#000',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                    sx={{
                                                                                                                      width:
                                                                                                                        '100%',
                                                                                                                      marginTop:
                                                                                                                        '10px', // Add margin top to the confirmation email field
                                                                                                                      flexGrow: 1,
                                                                                                                      '& .MuiFormLabel-asterisk':
                                                                                                                        {
                                                                                                                          color:
                                                                                                                            'error.main',
                                                                                                                        },
                                                                                                                      '& .MuiInputBase-root':
                                                                                                                        {
                                                                                                                          overflow:
                                                                                                                            'hidden',
                                                                                                                        },
                                                                                                                      '& .MuiFilledInput-input':
                                                                                                                        {
                                                                                                                          paddingTop:
                                                                                                                            '14px !important',
                                                                                                                          paddingBottom:
                                                                                                                            '14px !important',
                                                                                                                        },
                                                                                                                    }}
                                                                                                                  />
                                                                                                                )}
                                                                                                              {emailError[
                                                                                                                fieldId
                                                                                                              ] && (
                                                                                                                <Alert
                                                                                                                  severity="error"
                                                                                                                  sx={{
                                                                                                                    mt: 1,
                                                                                                                    backgroundColor:
                                                                                                                      '#FDECEA',
                                                                                                                    border:
                                                                                                                      '1px solid #F44336',
                                                                                                                    color:
                                                                                                                      '#D32F2F',
                                                                                                                    fontSize:
                                                                                                                      '12px',
                                                                                                                    borderRadius:
                                                                                                                      '8px',
                                                                                                                    padding:
                                                                                                                      '8px',
                                                                                                                    display:
                                                                                                                      'flex',
                                                                                                                    alignItems:
                                                                                                                      'center',
                                                                                                                  }}
                                                                                                                >
                                                                                                                  Free
                                                                                                                  email
                                                                                                                  accounts
                                                                                                                  are
                                                                                                                  not
                                                                                                                  allowed.
                                                                                                                </Alert>
                                                                                                              )}
                                                                                                              {isHideField[
                                                                                                                fieldId
                                                                                                              ] && (
                                                                                                                <Alert
                                                                                                                  severity="warning"
                                                                                                                  sx={{
                                                                                                                    mt: 1,
                                                                                                                    backgroundColor:
                                                                                                                      '#FFF9E6',
                                                                                                                    border:
                                                                                                                      '1px solid #F5C518',
                                                                                                                    color:
                                                                                                                      '#5C3B00',
                                                                                                                    fontSize:
                                                                                                                      '12px',
                                                                                                                    borderRadius:
                                                                                                                      '8px',
                                                                                                                    padding:
                                                                                                                      '8px',
                                                                                                                    display:
                                                                                                                      'flex',
                                                                                                                    alignItems:
                                                                                                                      'center',
                                                                                                                  }}
                                                                                                                >
                                                                                                                  This
                                                                                                                  field
                                                                                                                  is
                                                                                                                  hidden
                                                                                                                  and
                                                                                                                  will
                                                                                                                  not
                                                                                                                  be
                                                                                                                  seen
                                                                                                                  on
                                                                                                                  the
                                                                                                                  form
                                                                                                                </Alert>
                                                                                                              )}
                                                                                                            </Box>
                                                                                                            <Checkbox
                                                                                                              sx={{
                                                                                                                opacity:
                                                                                                                  hoveredId ===
                                                                                                                  fieldId
                                                                                                                    ? 1
                                                                                                                    : 0,
                                                                                                                transition:
                                                                                                                  'opacity 0.01s ease',
                                                                                                                color:
                                                                                                                  'text.secondary',
                                                                                                                '&.Mui-checked':
                                                                                                                  {
                                                                                                                    color:
                                                                                                                      'error.main',
                                                                                                                  },
                                                                                                              }}
                                                                                                              icon={
                                                                                                                <FontAwesomeIcon
                                                                                                                  icon={
                                                                                                                    faAsterisk
                                                                                                                  }
                                                                                                                />
                                                                                                              }
                                                                                                              checkedIcon={
                                                                                                                <FontAwesomeIcon
                                                                                                                  icon={
                                                                                                                    faAsterisk
                                                                                                                  }
                                                                                                                />
                                                                                                              }
                                                                                                              checked={
                                                                                                                !!requiredField[
                                                                                                                  fieldId
                                                                                                                ]
                                                                                                              }
                                                                                                              onChange={() =>
                                                                                                                handleRequiredToggle(
                                                                                                                  fieldId
                                                                                                                )
                                                                                                              }
                                                                                                            />
                                                                                                          </Stack>
                                                                                                        </TableCell>
                                                                                                        <TableCell>
                                                                                                          <Stack
                                                                                                            direction="row"
                                                                                                            justifyContent="flex-end"
                                                                                                            gap={
                                                                                                              1
                                                                                                            }
                                                                                                            sx={{
                                                                                                              display:
                                                                                                                hoveredId ===
                                                                                                                fieldId
                                                                                                                  ? 'flex'
                                                                                                                  : 'none',
                                                                                                            }}
                                                                                                          >
                                                                                                            <IconButton
                                                                                                              onClick={() => {
                                                                                                                deleteAccordion(
                                                                                                                  fieldId,
                                                                                                                  1
                                                                                                                );
                                                                                                                // Remove the corresponding section title
                                                                                                                setFieldTitles(
                                                                                                                  (
                                                                                                                    prevTitles
                                                                                                                  ) => {
                                                                                                                    const updatedTitles =
                                                                                                                      {
                                                                                                                        ...prevTitles,
                                                                                                                      };
                                                                                                                    delete updatedTitles[
                                                                                                                      fieldId
                                                                                                                    ]; // Remove the title for the deleted accordion
                                                                                                                    return updatedTitles;
                                                                                                                  }
                                                                                                                );
                                                                                                              }}
                                                                                                            >
                                                                                                              <FontAwesomeIcon
                                                                                                                icon={
                                                                                                                  faTrash
                                                                                                                }
                                                                                                                fontSize="20px"
                                                                                                              />
                                                                                                            </IconButton>
                                                                                                            <IconButton
                                                                                                              onClick={() => {
                                                                                                                setSelectedField(
                                                                                                                  fieldId
                                                                                                                );
                                                                                                                setTitlePropertiesOpen(
                                                                                                                  false
                                                                                                                );
                                                                                                                setSectionPropertiesOpen(
                                                                                                                  false
                                                                                                                );
                                                                                                                setTaskPropertiesOpen(
                                                                                                                  false
                                                                                                                );
                                                                                                                if (
                                                                                                                  fieldPropertiesOpen ===
                                                                                                                  false
                                                                                                                ) {
                                                                                                                  setFieldPropertiesOpen(
                                                                                                                    true
                                                                                                                  );
                                                                                                                }
                                                                                                                setSelectedAccordionId(
                                                                                                                  fieldId
                                                                                                                );
                                                                                                              }}
                                                                                                            >
                                                                                                              <FontAwesomeIcon
                                                                                                                icon={
                                                                                                                  faGear
                                                                                                                }
                                                                                                                fontSize="20px"
                                                                                                              />
                                                                                                            </IconButton>
                                                                                                            <IconButton
                                                                                                              {...provided.dragHandleProps}
                                                                                                            >
                                                                                                              <FontAwesomeIcon
                                                                                                                icon={
                                                                                                                  faGripDotsVertical
                                                                                                                }
                                                                                                                fontSize="20px"
                                                                                                              />
                                                                                                            </IconButton>
                                                                                                          </Stack>
                                                                                                        </TableCell>
                                                                                                      </TableRow>
                                                                                                    </Tooltip>
                                                                                                  )}
                                                                                                </Draggable>
                                                                                              </TableBody>
                                                                                            </Table>
                                                                                          </Stack>
                                                                                        </div>
                                                                                      )
                                                                                    )}
                                                                                    {
                                                                                      provided.placeholder
                                                                                    }
                                                                                  </div>
                                                                                )}
                                                                              </Droppable>
                                                                            </>
                                                                          ) : (
                                                                            <>
                                                                              <Stack
                                                                                direction="row"
                                                                                alignItems="center"
                                                                                justifyContent="center"
                                                                                gap={0.5}
                                                                                my={1}
                                                                                mx={2}
                                                                                pl={7}
                                                                              >
                                                                                <IconButton
                                                                                  onClick={(e) => {
                                                                                    setMenuAnchor(
                                                                                      e.currentTarget
                                                                                    );
                                                                                    setShowMenu(5);
                                                                                    setActiveParent(
                                                                                      accordionChildId
                                                                                    );
                                                                                  }}
                                                                                >
                                                                                  <FontAwesomeIcon
                                                                                    icon={faPlus}
                                                                                    fontSize="20px"
                                                                                  />
                                                                                </IconButton>
                                                                                {/* Field Blocks 5 */}
                                                                                <TextField
                                                                                  fullWidth
                                                                                  onKeyDown={(
                                                                                    e
                                                                                  ) => {
                                                                                    handleKeyDown(
                                                                                      e,
                                                                                      accordionChildId
                                                                                    );
                                                                                    setShowMenu(5);
                                                                                  }}
                                                                                  placeholder='Type "/" to insert Add Section'
                                                                                  autoFocus
                                                                                  variant="outlined"
                                                                                  size="small"
                                                                                  sx={{
                                                                                    flexGrow: 1,
                                                                                    '& .MuiOutlinedInput-root':
                                                                                      {
                                                                                        '& fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                        '&:hover fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                        '&.Mui-focused fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                      },
                                                                                    '& .MuiOutlinedInput-input':
                                                                                      {
                                                                                        padding:
                                                                                          '8px !important',
                                                                                      },
                                                                                    '& .MuiInputBase-root':
                                                                                      {
                                                                                        overflow:
                                                                                          'hidden',
                                                                                        backgroundColor:
                                                                                          'transparent',
                                                                                      },
                                                                                    '& .MuiInputBase-input::placeholder':
                                                                                      {
                                                                                        color:
                                                                                          'text.secondary',
                                                                                        opacity: 1,
                                                                                      },
                                                                                  }}
                                                                                />
                                                                                {showMenu === 5 && (
                                                                                  <Menu
                                                                                    anchorEl={
                                                                                      menuAnchor
                                                                                    }
                                                                                    open={
                                                                                      showMenu === 5
                                                                                    }
                                                                                    onClose={() =>
                                                                                      setShowMenu(0)
                                                                                    }
                                                                                    sx={{
                                                                                      '& .MuiList-root':
                                                                                        {
                                                                                          py: 0,
                                                                                        },
                                                                                    }}
                                                                                  >
                                                                                    <Typography
                                                                                      sx={{
                                                                                        pl: 1,
                                                                                        fontSize:
                                                                                          '14px',
                                                                                        fontWeight: 600,
                                                                                        color:
                                                                                          'text.primary',
                                                                                      }}
                                                                                    >
                                                                                      FIELDS
                                                                                    </Typography>
                                                                                    {menuOptions
                                                                                      .filter(
                                                                                        (option) =>
                                                                                          option.type !==
                                                                                          'HEADER'
                                                                                      )
                                                                                      .map(
                                                                                        (
                                                                                          option
                                                                                        ) => (
                                                                                          <MenuItem
                                                                                            key={
                                                                                              option.label
                                                                                            }
                                                                                            onClick={() => {
                                                                                              handleMenuSelect(
                                                                                                option.label,
                                                                                                option.type
                                                                                              );
                                                                                              setShowMenu(
                                                                                                0
                                                                                              );
                                                                                            }}
                                                                                            sx={{
                                                                                              '&.MuiMenuItem-root':
                                                                                                {
                                                                                                  maxHeight:
                                                                                                    '28px !important',
                                                                                                  minHeight:
                                                                                                    '26px !important',
                                                                                                  paddingLeft:
                                                                                                    '12px !important',
                                                                                                },
                                                                                              color:
                                                                                                'text.primary',
                                                                                              cursor:
                                                                                                'pointer',
                                                                                              '&.MuiList-root':
                                                                                                {
                                                                                                  maxHeight:
                                                                                                    '28px !important',
                                                                                                  minHeight:
                                                                                                    '26px !important',
                                                                                                },
                                                                                            }}
                                                                                          >
                                                                                            <Stack
                                                                                              direction="row"
                                                                                              spacing={
                                                                                                2
                                                                                              }
                                                                                              display="flex"
                                                                                              justifyContent="center"
                                                                                              alignContent="center"
                                                                                              alignItems="center"
                                                                                            >
                                                                                              <SvgIcon
                                                                                                sx={{
                                                                                                  fontSize: 14,
                                                                                                }}
                                                                                                color={
                                                                                                  'action'
                                                                                                }
                                                                                              >
                                                                                                <FontAwesomeIcon
                                                                                                  icon={
                                                                                                    option.icon
                                                                                                  }
                                                                                                />
                                                                                              </SvgIcon>
                                                                                              <Stack>
                                                                                                <Typography
                                                                                                  variant="body2"
                                                                                                  sx={{
                                                                                                    fontWeight: 500,
                                                                                                    fontSize:
                                                                                                      {
                                                                                                        xs: 14,
                                                                                                        lg: 16,
                                                                                                      },
                                                                                                  }}
                                                                                                >
                                                                                                  {
                                                                                                    option.label
                                                                                                  }
                                                                                                </Typography>
                                                                                              </Stack>
                                                                                            </Stack>
                                                                                          </MenuItem>
                                                                                        )
                                                                                      )}
                                                                                  </Menu>
                                                                                )}
                                                                              </Stack>
                                                                            </>
                                                                          )}
                                                                          {accordionsLevel1[
                                                                            accordionChildId
                                                                          ] &&
                                                                            accordionsLevel1[
                                                                              accordionChildId
                                                                            ].length > 0 && (
                                                                              <Stack
                                                                                direction="row"
                                                                                alignItems="center"
                                                                                justifyContent="center"
                                                                                gap={0.5}
                                                                                mx={2}
                                                                                my={1}
                                                                                ml={9}
                                                                                onMouseEnter={() =>
                                                                                  setHoveredId(
                                                                                    `Block 5 - 3 ${accordionChildId}`
                                                                                  )
                                                                                }
                                                                                onMouseLeave={() =>
                                                                                  setHoveredId(null)
                                                                                }
                                                                                sx={{
                                                                                  opacity:
                                                                                    hoveredId ===
                                                                                    `Block 5 - 3 ${accordionChildId}`
                                                                                      ? 1
                                                                                      : 0,
                                                                                  transition:
                                                                                    'opacity 0.1s',
                                                                                }}
                                                                              >
                                                                                <IconButton
                                                                                  onClick={(e) => {
                                                                                    setMenuAnchor(
                                                                                      e.currentTarget
                                                                                    );
                                                                                    setShowMenu(55);
                                                                                    setActiveParent(
                                                                                      accordionChildId
                                                                                    );
                                                                                  }}
                                                                                >
                                                                                  <FontAwesomeIcon
                                                                                    icon={faPlus}
                                                                                    fontSize="20px"
                                                                                  />
                                                                                </IconButton>
                                                                                {/* Field Blocks 6 */}
                                                                                <TextField
                                                                                  fullWidth
                                                                                  onKeyDown={(
                                                                                    e
                                                                                  ) => {
                                                                                    handleKeyDown(
                                                                                      e,
                                                                                      accordionChildId
                                                                                    );
                                                                                    setShowMenu(55);
                                                                                  }}
                                                                                  placeholder='Type "/" to insert Add Section'
                                                                                  autoFocus
                                                                                  variant="outlined"
                                                                                  size="small"
                                                                                  sx={{
                                                                                    flexGrow: 1,
                                                                                    '& .MuiOutlinedInput-root':
                                                                                      {
                                                                                        '& fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                        '&:hover fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                        '&.Mui-focused fieldset':
                                                                                          {
                                                                                            borderColor:
                                                                                              'transparent',
                                                                                          },
                                                                                      },
                                                                                    '& .MuiOutlinedInput-input':
                                                                                      {
                                                                                        padding:
                                                                                          '8px !important',
                                                                                      },
                                                                                    '& .MuiInputBase-root':
                                                                                      {
                                                                                        overflow:
                                                                                          'hidden',
                                                                                        backgroundColor:
                                                                                          'transparent',
                                                                                      },
                                                                                    '& .MuiInputBase-input::placeholder':
                                                                                      {
                                                                                        color:
                                                                                          'text.secondary',
                                                                                        opacity: 0.5,
                                                                                      },
                                                                                  }}
                                                                                />
                                                                                {showMenu ===
                                                                                  55 && (
                                                                                  <Menu
                                                                                    anchorEl={
                                                                                      menuAnchor
                                                                                    }
                                                                                    open={
                                                                                      showMenu ===
                                                                                      55
                                                                                    }
                                                                                    onClose={() =>
                                                                                      setShowMenu(0)
                                                                                    }
                                                                                    sx={{
                                                                                      '& .MuiList-root':
                                                                                        {
                                                                                          py: 0,
                                                                                        },
                                                                                    }}
                                                                                  >
                                                                                    <Typography
                                                                                      sx={{
                                                                                        pl: 1,
                                                                                        fontSize:
                                                                                          '14px',
                                                                                        fontWeight: 600,
                                                                                        color:
                                                                                          'text.primary',
                                                                                      }}
                                                                                    >
                                                                                      FIELDS
                                                                                    </Typography>
                                                                                    {menuOptions
                                                                                      .filter(
                                                                                        (option) =>
                                                                                          option.type !==
                                                                                          'HEADER'
                                                                                      )
                                                                                      .map(
                                                                                        (
                                                                                          option
                                                                                        ) => (
                                                                                          <MenuItem
                                                                                            key={
                                                                                              option.label
                                                                                            }
                                                                                            onClick={() => {
                                                                                              handleMenuSelect(
                                                                                                option.label,
                                                                                                option.type
                                                                                              );
                                                                                              setActiveParent(
                                                                                                accordionChildId
                                                                                              );
                                                                                              setShowMenu(
                                                                                                0
                                                                                              );
                                                                                            }}
                                                                                            sx={{
                                                                                              '&.MuiMenuItem-root':
                                                                                                {
                                                                                                  maxHeight:
                                                                                                    '28px !important',
                                                                                                  minHeight:
                                                                                                    '26px !important',
                                                                                                  paddingLeft:
                                                                                                    '12px !important',
                                                                                                },
                                                                                              color:
                                                                                                'text.primary',
                                                                                              cursor:
                                                                                                'pointer',
                                                                                              '&.MuiList-root':
                                                                                                {
                                                                                                  maxHeight:
                                                                                                    '28px !important',
                                                                                                  minHeight:
                                                                                                    '26px !important',
                                                                                                },
                                                                                            }}
                                                                                          >
                                                                                            <Stack
                                                                                              direction="row"
                                                                                              spacing={
                                                                                                2
                                                                                              }
                                                                                              display="flex"
                                                                                              justifyContent="center"
                                                                                              alignContent="center"
                                                                                              alignItems="center"
                                                                                            >
                                                                                              <SvgIcon
                                                                                                sx={{
                                                                                                  fontSize: 14,
                                                                                                }}
                                                                                                color={
                                                                                                  'action'
                                                                                                }
                                                                                              >
                                                                                                <FontAwesomeIcon
                                                                                                  icon={
                                                                                                    option.icon
                                                                                                  }
                                                                                                />
                                                                                              </SvgIcon>
                                                                                              <Stack>
                                                                                                <Typography
                                                                                                  variant="body2"
                                                                                                  sx={{
                                                                                                    fontWeight: 500,
                                                                                                    fontSize:
                                                                                                      {
                                                                                                        xs: 14,
                                                                                                        lg: 16,
                                                                                                      },
                                                                                                  }}
                                                                                                >
                                                                                                  {
                                                                                                    option.label
                                                                                                  }
                                                                                                </Typography>
                                                                                              </Stack>
                                                                                            </Stack>
                                                                                          </MenuItem>
                                                                                        )
                                                                                      )}
                                                                                  </Menu>
                                                                                )}
                                                                              </Stack>
                                                                            )}
                                                                        </AccordionDetails>
                                                                      </Accordion>
                                                                    )}
                                                                  </Draggable>
                                                                </>
                                                              )}
                                                            </div>
                                                          )
                                                        )}
                                                        {provided.placeholder}
                                                      </div>
                                                    )}
                                                  </Droppable>
                                                </>
                                              ) : (
                                                <>
                                                  <Stack
                                                    direction="row"
                                                    alignItems="center"
                                                    justifyContent="center"
                                                    gap={1}
                                                    mx={2}
                                                    my={1}
                                                    pl={2.5}
                                                  >
                                                    <IconButton
                                                      onClick={(e) => {
                                                        setMenuAnchor(e.currentTarget);
                                                        setShowMenu(4);
                                                        setActiveParent(accordionId);
                                                      }}
                                                    >
                                                      <FontAwesomeIcon
                                                        icon={faPlus}
                                                        fontSize="20px"
                                                      />
                                                    </IconButton>
                                                    {/* Field Blocks 4 */}
                                                    <TextField
                                                      fullWidth
                                                      onKeyDown={(e) => {
                                                        handleKeyDown(e, accordionId);
                                                        setShowMenu(4);
                                                      }}
                                                      placeholder='Type "/" to insert Add Section'
                                                      autoFocus
                                                      variant="outlined"
                                                      size="small"
                                                      sx={{
                                                        flexGrow: 1,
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
                                                        '& .MuiOutlinedInput-input': {
                                                          padding: '8px !important',
                                                        },
                                                        '& .MuiInputBase-root': {
                                                          overflow: 'hidden',
                                                          backgroundColor: 'transparent',
                                                        },
                                                        '& .MuiInputBase-input::placeholder': {
                                                          color: 'text.secondary',
                                                          opacity: 1,
                                                        },
                                                      }}
                                                    />
                                                    {showMenu === 4 && (
                                                      <Menu
                                                        anchorEl={menuAnchor}
                                                        open={showMenu === 4}
                                                        onClose={() => setShowMenu(0)}
                                                        sx={{
                                                          '& .MuiList-root': {
                                                            py: 0,
                                                          },
                                                        }}
                                                      >
                                                        <Typography
                                                          sx={{
                                                            pl: 1,
                                                            fontSize: '14px',
                                                            fontWeight: 600,
                                                            color: 'text.primary',
                                                          }}
                                                        >
                                                          HEADERS
                                                        </Typography>
                                                        {menuOptions
                                                          .filter(
                                                            (option) => option.type === 'HEADER'
                                                          )
                                                          .map((option) => (
                                                            <MenuItem
                                                              key={option.label}
                                                              onClick={() => {
                                                                handleMenuSelect(
                                                                  option.label,
                                                                  option.type
                                                                );
                                                                setShowMenu(0);
                                                              }}
                                                              sx={{
                                                                '&.MuiMenuItem-root': {
                                                                  maxHeight: '28px !important',
                                                                  paddingLeft: '12px !important',
                                                                },
                                                                color: 'text.primary',
                                                                cursor: 'pointer',
                                                              }}
                                                            >
                                                              <Stack
                                                                direction="row"
                                                                spacing={2}
                                                                display="flex"
                                                                justifyContent="center"
                                                                alignContent="center"
                                                                alignItems="center"
                                                              >
                                                                <SvgIcon
                                                                  sx={{ fontSize: 14 }}
                                                                  color={'action'}
                                                                >
                                                                  <FontAwesomeIcon
                                                                    icon={option.icon}
                                                                  />
                                                                </SvgIcon>
                                                                <Stack>
                                                                  <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                      fontWeight: 500,
                                                                      fontSize: { xs: 14, lg: 16 },
                                                                    }}
                                                                  >
                                                                    {option.label}
                                                                  </Typography>
                                                                </Stack>
                                                              </Stack>
                                                            </MenuItem>
                                                          ))}
                                                        <Divider sx={{ my: 1 }} />
                                                        <Typography
                                                          sx={{
                                                            py: 1,
                                                            pl: 1,
                                                            fontSize: '14px',
                                                            fontWeight: 600,
                                                            color: 'text.primary',
                                                          }}
                                                        >
                                                          FIELDS
                                                        </Typography>
                                                        {menuOptions
                                                          .filter(
                                                            (option) => option.type !== 'HEADER'
                                                          )
                                                          .map((option) => (
                                                            <MenuItem
                                                              key={option.label}
                                                              onClick={() => {
                                                                handleMenuSelect(
                                                                  option.label,
                                                                  option.type
                                                                );
                                                                setShowMenu(0);
                                                              }}
                                                              sx={{
                                                                '&.MuiMenuItem-root': {
                                                                  maxHeight: '28px !important',
                                                                  minHeight: '26px !important',
                                                                  paddingLeft: '12px !important',
                                                                },
                                                                color: 'text.primary',
                                                                cursor: 'pointer',
                                                                '&.MuiList-root': {
                                                                  maxHeight: '28px !important',
                                                                  minHeight: '26px !important',
                                                                },
                                                              }}
                                                            >
                                                              <Stack
                                                                direction="row"
                                                                spacing={2}
                                                                display="flex"
                                                                justifyContent="center"
                                                                alignContent="center"
                                                                alignItems="center"
                                                              >
                                                                <SvgIcon
                                                                  sx={{ fontSize: 14 }}
                                                                  color={'action'}
                                                                >
                                                                  <FontAwesomeIcon
                                                                    icon={option.icon}
                                                                  />
                                                                </SvgIcon>
                                                                <Stack>
                                                                  <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                      fontWeight: 500,
                                                                      fontSize: { xs: 14, lg: 16 },
                                                                    }}
                                                                  >
                                                                    {option.label}
                                                                  </Typography>
                                                                </Stack>
                                                              </Stack>
                                                            </MenuItem>
                                                          ))}
                                                      </Menu>
                                                    )}
                                                  </Stack>
                                                </>
                                              )}
                                              {accordionsLevel1[accordionId] &&
                                                accordionsLevel1[accordionId].length > 0 && (
                                                  <Stack
                                                    direction="row"
                                                    alignItems="center"
                                                    justifyContent="center"
                                                    gap={0.5}
                                                    mx={2}
                                                    my={1}
                                                    pl={2.5}
                                                    onMouseEnter={() =>
                                                      setHoveredId(`Block 3 ${accordionId}`)
                                                    }
                                                    onMouseLeave={() => setHoveredId(null)}
                                                    sx={{
                                                      opacity:
                                                        hoveredId === `Block 3 ${accordionId}`
                                                          ? 1
                                                          : 0,
                                                      display: hoverBlock === 2 ? 'flex' : 'none',
                                                      transition: 'opacity 0.1s',
                                                    }}
                                                  >
                                                    <IconButton
                                                      onClick={(e) => {
                                                        setMenuAnchor(e.currentTarget);
                                                        setShowMenu(3);
                                                        setActiveParent(accordionId);
                                                      }}
                                                    >
                                                      <FontAwesomeIcon
                                                        icon={faPlus}
                                                        fontSize="20px"
                                                      />
                                                    </IconButton>
                                                    {/* Field Blocks 3 */}
                                                    <TextField
                                                      fullWidth
                                                      onKeyDown={(e) => {
                                                        handleKeyDown(e, accordionId);
                                                        setShowMenu(3);
                                                      }}
                                                      placeholder='Type "/" to insert Add Section'
                                                      autoFocus
                                                      variant="outlined"
                                                      size="small"
                                                      sx={{
                                                        flexGrow: 1,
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
                                                        '& .MuiOutlinedInput-input': {
                                                          padding: '8px !important',
                                                        },
                                                        '& .MuiInputBase-root': {
                                                          overflow: 'hidden',
                                                          backgroundColor: 'transparent',
                                                        },
                                                        '& .MuiInputBase-input::placeholder': {
                                                          color: 'text.secondary',
                                                          opacity: 1,
                                                        },
                                                      }}
                                                    />
                                                    {showMenu === 3 && (
                                                      <Menu
                                                        anchorEl={menuAnchor}
                                                        open={showMenu === 3}
                                                        onClose={() => setShowMenu(0)}
                                                        sx={{
                                                          '& .MuiList-root': {
                                                            py: 0,
                                                          },
                                                        }}
                                                      >
                                                        <Typography
                                                          sx={{
                                                            pl: 1,
                                                            fontSize: '14px',
                                                            fontWeight: 600,
                                                            color: 'text.primary',
                                                          }}
                                                        >
                                                          HEADERS
                                                        </Typography>
                                                        {menuOptions
                                                          .filter(
                                                            (option) => option.type === 'HEADER'
                                                          )
                                                          .map((option) => (
                                                            <MenuItem
                                                              key={option.label}
                                                              onClick={() => {
                                                                handleMenuSelect(
                                                                  option.label,
                                                                  option.type
                                                                );
                                                                setShowMenu(0);
                                                              }}
                                                              sx={{
                                                                '&.MuiMenuItem-root': {
                                                                  maxHeight: '28px !important',
                                                                  paddingLeft: '12px !important',
                                                                },
                                                                color: 'text.primary',
                                                                cursor: 'pointer',
                                                              }}
                                                            >
                                                              <Stack
                                                                direction="row"
                                                                spacing={2}
                                                                display="flex"
                                                                justifyContent="center"
                                                                alignContent="center"
                                                                alignItems="center"
                                                              >
                                                                <SvgIcon
                                                                  sx={{ fontSize: 14 }}
                                                                  color={'action'}
                                                                >
                                                                  <FontAwesomeIcon
                                                                    icon={option.icon}
                                                                  />
                                                                </SvgIcon>
                                                                <Stack>
                                                                  <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                      fontWeight: 500,
                                                                      fontSize: { xs: 14, lg: 16 },
                                                                    }}
                                                                  >
                                                                    {option.label}
                                                                  </Typography>
                                                                </Stack>
                                                              </Stack>
                                                            </MenuItem>
                                                          ))}
                                                        <Divider sx={{ my: 1 }} />
                                                        <Typography
                                                          sx={{
                                                            py: 1,
                                                            pl: 1,
                                                            fontSize: '14px',
                                                            fontWeight: 600,
                                                            color: 'text.primary',
                                                          }}
                                                        >
                                                          FIELDS
                                                        </Typography>
                                                        {menuOptions
                                                          .filter(
                                                            (option) => option.type !== 'HEADER'
                                                          )
                                                          .map((option) => (
                                                            <MenuItem
                                                              key={option.label}
                                                              onClick={() => {
                                                                handleMenuSelect(
                                                                  option.label,
                                                                  option.type
                                                                );
                                                                setShowMenu(0);
                                                              }}
                                                              sx={{
                                                                '&.MuiMenuItem-root': {
                                                                  maxHeight: '28px !important',
                                                                  minHeight: '26px !important',
                                                                  paddingLeft: '12px !important',
                                                                },
                                                                color: 'text.primary',
                                                                cursor: 'pointer',
                                                                '&.MuiList-root': {
                                                                  maxHeight: '28px !important',
                                                                  minHeight: '26px !important',
                                                                },
                                                              }}
                                                            >
                                                              <Stack
                                                                direction="row"
                                                                spacing={2}
                                                                display="flex"
                                                                justifyContent="center"
                                                                alignContent="center"
                                                                alignItems="center"
                                                              >
                                                                <SvgIcon
                                                                  sx={{ fontSize: 14 }}
                                                                  color={'action'}
                                                                >
                                                                  <FontAwesomeIcon
                                                                    icon={option.icon}
                                                                  />
                                                                </SvgIcon>
                                                                <Stack>
                                                                  <Typography
                                                                    variant="body2"
                                                                    sx={{
                                                                      fontWeight: 500,
                                                                      fontSize: { xs: 14, lg: 16 },
                                                                    }}
                                                                  >
                                                                    {option.label}
                                                                  </Typography>
                                                                </Stack>
                                                              </Stack>
                                                            </MenuItem>
                                                          ))}
                                                      </Menu>
                                                    )}
                                                  </Stack>
                                                )}
                                            </AccordionDetails>
                                          </Accordion>
                                        )}
                                      </Draggable>
                                    ))}
                                    {provided.placeholder}
                                  </>
                                ) : (
                                  <>
                                    <Stack
                                      direction="row"
                                      alignItems="center"
                                      justifyContent="center"
                                      gap={1}
                                      mx={2}
                                      my={1}
                                    >
                                      <IconButton
                                        onClick={(e) => {
                                          setMenuAnchor(e.currentTarget);
                                          setShowMenu(2);
                                        }}
                                      >
                                        <FontAwesomeIcon
                                          icon={faPlus}
                                          fontSize="20px"
                                        />
                                      </IconButton>
                                      {/* Field Blocks 2 */}
                                      <TextField
                                        fullWidth
                                        onKeyDown={(e) => {
                                          handleKeyDown(e);
                                          setShowMenu(2);
                                        }}
                                        placeholder='Type "/" to insert Add Section'
                                        // autoFocus
                                        variant="outlined"
                                        size="small"
                                        sx={{
                                          flexGrow: 1,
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
                                          '& .MuiOutlinedInput-input': {
                                            padding: '8px !important',
                                          },
                                          '& .MuiInputBase-root': {
                                            overflow: 'hidden',
                                            backgroundColor: 'transparent',
                                          },
                                          '& .MuiInputBase-input::placeholder': {
                                            color: 'text.secondary',
                                            opacity: 1,
                                          },
                                        }}
                                      />
                                      {showMenu === 2 && (
                                        <Menu
                                          anchorEl={menuAnchor}
                                          open={showMenu === 2}
                                          onClose={() => setShowMenu(0)}
                                          sx={{
                                            '& .MuiList-root': {
                                              py: 0,
                                            },
                                          }}
                                        >
                                          <Typography
                                            sx={{
                                              pl: 1,
                                              fontSize: '14px',
                                              fontWeight: 600,
                                              color: 'text.primary',
                                            }}
                                          >
                                            HEADERS
                                          </Typography>
                                          {menuOptions
                                            .filter((option) => option.type === 'HEADER')
                                            .map((option) => (
                                              <MenuItem
                                                key={option.label}
                                                onClick={() => {
                                                  handleMenuSelect(option.label, option.type);
                                                  setShowMenu(0);
                                                }}
                                                sx={{
                                                  '&.MuiMenuItem-root': {
                                                    maxHeight: '28px !important',
                                                    paddingLeft: '12px !important',
                                                  },
                                                  color: 'text.primary',
                                                  cursor: 'pointer',
                                                }}
                                              >
                                                <Stack
                                                  direction="row"
                                                  spacing={2}
                                                  display="flex"
                                                  justifyContent="center"
                                                  alignContent="center"
                                                  alignItems="center"
                                                >
                                                  <SvgIcon
                                                    sx={{ fontSize: 14 }}
                                                    color={'action'}
                                                  >
                                                    <FontAwesomeIcon icon={option.icon} />
                                                  </SvgIcon>
                                                  <Stack>
                                                    <Typography
                                                      variant="body2"
                                                      sx={{
                                                        fontWeight: 500,
                                                        fontSize: { xs: 14, lg: 16 },
                                                      }}
                                                    >
                                                      {option.label}
                                                    </Typography>
                                                  </Stack>
                                                </Stack>
                                              </MenuItem>
                                            ))}
                                          <Divider sx={{ my: 1 }} />
                                          <Typography
                                            sx={{
                                              py: 1,
                                              pl: 1,
                                              fontSize: '14px',
                                              fontWeight: 600,
                                              color: 'text.primary',
                                            }}
                                          >
                                            FIELDS
                                          </Typography>
                                          {menuOptions
                                            .filter((option) => option.type !== 'HEADER')
                                            .map((option) => (
                                              <MenuItem
                                                key={option.label}
                                                onClick={() => {
                                                  handleMenuSelect(option.label, option.type);
                                                  setShowMenu(0);
                                                }}
                                                sx={{
                                                  '&.MuiMenuItem-root': {
                                                    maxHeight: '28px !important',
                                                    minHeight: '26px !important',
                                                    paddingLeft: '12px !important',
                                                  },
                                                  color: 'text.primary',
                                                  cursor: 'pointer',
                                                  '&.MuiList-root': {
                                                    maxHeight: '28px !important',
                                                    minHeight: '26px !important',
                                                  },
                                                }}
                                              >
                                                <Stack
                                                  direction="row"
                                                  spacing={2}
                                                  display="flex"
                                                  justifyContent="center"
                                                  alignContent="center"
                                                  alignItems="center"
                                                >
                                                  <SvgIcon
                                                    sx={{ fontSize: 14 }}
                                                    color={'action'}
                                                  >
                                                    <FontAwesomeIcon icon={option.icon} />
                                                  </SvgIcon>
                                                  <Stack>
                                                    <Typography
                                                      variant="body2"
                                                      sx={{
                                                        fontWeight: 500,
                                                        fontSize: { xs: 14, lg: 16 },
                                                      }}
                                                    >
                                                      {option.label}
                                                    </Typography>
                                                  </Stack>
                                                </Stack>
                                              </MenuItem>
                                            ))}
                                        </Menu>
                                      )}
                                    </Stack>
                                  </>
                                )}
                              </div>
                            )}
                          </Droppable>
                        </DragDropContext>
                        {accordionsLevel0.length > 0 && (
                          <>
                            <Stack
                              direction="row"
                              alignItems="center"
                              justifyContent="center"
                              gap={1}
                              mx={2}
                              sx={{
                                display:
                                  hoverBlock === 0 ? 'flex' : hoverBlock === 1 ? 'flex' : 'none',
                                transition: 'opacity 0.3s',
                              }}
                            >
                              <IconButton
                                sx={{ color: 'text.secondary' }}
                                onClick={(e) => {
                                  setMenuAnchor(e.currentTarget);
                                  setShowMenu(1);
                                  setActiveParent(null);
                                }}
                              >
                                <FontAwesomeIcon
                                  icon={faPlus}
                                  fontSize="20px"
                                />
                              </IconButton>
                              {/* Field Blocks 1 */}
                              <TextField
                                fullWidth
                                onKeyDown={(e) => {
                                  handleKeyDown(e);
                                  setShowMenu(1);
                                }}
                                placeholder='Type "/" to insert Add Section'
                                autoFocus
                                variant="outlined"
                                size="small"
                                sx={{
                                  flexGrow: 1,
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
                                  '& .MuiOutlinedInput-input': {
                                    padding: '8px !important',
                                  },
                                  '& .MuiInputBase-root': {
                                    overflow: 'hidden',
                                    backgroundColor: 'transparent',
                                  },
                                  '& .MuiInputBase-input::placeholder': {
                                    color: 'text.secondary',
                                    opacity: 1,
                                  },
                                }}
                              />
                              {showMenu === 1 && (
                                <Menu
                                  anchorEl={menuAnchor}
                                  open={showMenu === 1}
                                  onClose={() => setShowMenu(0)}
                                  sx={{
                                    '& .MuiList-root': {
                                      py: 0,
                                    },
                                  }}
                                >
                                  <Typography
                                    sx={{
                                      pl: 1,
                                      fontSize: '14px',
                                      fontWeight: 600,
                                      color: 'text.primary',
                                    }}
                                  >
                                    HEADERS
                                  </Typography>
                                  {menuOptions
                                    .filter((option) => option.type === 'HEADER')
                                    .map((option) => (
                                      <MenuItem
                                        key={option.label}
                                        onClick={() => {
                                          handleMenuSelect(option.label, option.type);
                                          setShowMenu(0);
                                        }}
                                        sx={{
                                          '&.MuiMenuItem-root': {
                                            maxHeight: '28px !important',
                                            paddingLeft: '12px !important',
                                          },
                                          color: 'text.primary',
                                          cursor: 'pointer',
                                        }}
                                      >
                                        <Stack
                                          direction="row"
                                          spacing={2}
                                          display="flex"
                                          justifyContent="center"
                                          alignContent="center"
                                          alignItems="center"
                                        >
                                          <SvgIcon
                                            sx={{ fontSize: 14 }}
                                            color={'action'}
                                          >
                                            <FontAwesomeIcon icon={option.icon} />
                                          </SvgIcon>
                                          <Stack>
                                            <Typography
                                              variant="body2"
                                              sx={{
                                                fontWeight: 500,
                                                fontSize: { xs: 14, lg: 16 },
                                              }}
                                            >
                                              {option.label}
                                            </Typography>
                                          </Stack>
                                        </Stack>
                                      </MenuItem>
                                    ))}
                                  <Divider sx={{ my: 1 }} />
                                  <Typography
                                    sx={{
                                      py: 1,
                                      pl: 1,
                                      fontSize: '14px',
                                      fontWeight: 600,
                                      color: 'text.primary',
                                    }}
                                  >
                                    FIELDS
                                  </Typography>
                                  {menuOptions
                                    .filter((option) => option.type !== 'HEADER')
                                    .map((option) => (
                                      <MenuItem
                                        key={option.label}
                                        onClick={() => {
                                          handleMenuSelect(option.label, option.type);
                                          setShowMenu(0);
                                        }}
                                        sx={{
                                          '&.MuiMenuItem-root': {
                                            maxHeight: '28px !important',
                                            minHeight: '26px !important',
                                            paddingLeft: '12px !important',
                                          },
                                          color: 'text.primary',
                                          cursor: 'pointer',
                                          '&.MuiList-root': {
                                            maxHeight: '28px !important',
                                            minHeight: '26px !important',
                                          },
                                        }}
                                      >
                                        <Stack
                                          direction="row"
                                          spacing={2}
                                          display="flex"
                                          justifyContent="center"
                                          alignContent="center"
                                          alignItems="center"
                                        >
                                          <SvgIcon
                                            sx={{ fontSize: 14 }}
                                            color={'action'}
                                          >
                                            <FontAwesomeIcon icon={option.icon} />
                                          </SvgIcon>
                                          <Stack>
                                            <Typography
                                              variant="body2"
                                              sx={{
                                                fontWeight: 500,
                                                fontSize: { xs: 14, lg: 16 },
                                              }}
                                            >
                                              {option.label}
                                            </Typography>
                                          </Stack>
                                        </Stack>
                                      </MenuItem>
                                    ))}
                                </Menu>
                              )}
                            </Stack>
                          </>
                        )}
                      </>
                    )}
                  </Stack>
                </Stack>
              </Box>
            </Grid>
            {viewRightPanel && (
              <>
                {titlePropertiesOpen && (
                  <Grid
                    xl={3}
                    lg={3}
                    md={3}
                    xs={3}
                  >
                    <Box
                      py={2}
                      px={2}
                      sx={{
                        height: 'calc(100vh - 84px)',
                        width: '100%',
                        backgroundColor: 'primary.light',
                      }}
                    >
                      <Stack
                        gap={2}
                        display="flex"
                        justifyContent="flex-start"
                        // sx={{backgroundColor:'lightblue'}}
                      >
                        <Stack gap={0.5}>
                          <Typography variant="subtitle1">Template Settings</Typography>
                          <Typography
                            variant="body2"
                            color={'text.secondary'}
                          >
                            Tag a user, reference a specific question, or add a custom label to your
                            comment
                          </Typography>
                        </Stack>
                        <Stack
                          gap={1}
                          sx={{ borderBottom: 1, borderColor: 'divider', px: 2, mx: '-16px' }}
                        >
                          <Tabs
                            value={value}
                            onChange={handleTabChange}
                            textColor="primary"
                            aria-label="secondary tabs example"
                          >
                            <Tab
                              label="General"
                              {...a11yProps(0)}
                            />
                            <Tab
                              label="Options"
                              {...a11yProps(1)}
                            />
                          </Tabs>
                        </Stack>
                        <Scrollbar
                          sx={{
                            maxHeight: 'calc(100vh - 265px)',
                            overflowX: 'hidden',
                          }}
                        >
                          <CustomTabPanel
                            value={value}
                            index={0}
                          >
                            <Stack
                              gap={2}
                              sx={{ width: '100%' }}
                            >
                              <TextField
                                fullWidth
                                label="Title"
                                sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                placeholder="Template Title"
                                onChange={(e) => setProjectPlanName(e.target.value)}
                                onBlur={handleBlurTitle}
                                onKeyPress={(e) => handleKeyPress(e, 'title')}
                                // autoFocus
                                value={
                                  selectedProject.length > 0 && selectedProject[0] !== ''
                                    ? selectedProject[0]
                                    : projectPlanName
                                }
                              />
                              <TextField
                                fullWidth
                                multiline
                                rows={3}
                                label="Description"
                                sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                placeholder="Template Description"
                                value={
                                  selectedProject.length > 0 && selectedProject[0] !== ''
                                    ? selectedDescription
                                    : Description
                                }
                                onChange={(e) => setDescription(e.target.value)}
                                onBlur={handleBlurDescription}
                                onKeyPress={(e) => handleKeyPress(e, 'description')}
                                // autoFocus
                              />

                              {/* <Stack>
                          <Stack
                            direction="row"
                            alignItems="center"
                          >
                            <Switch
                              sx={{
                                '&.MuiSwitch-root': { width: '22px', height: '14px',padding:'0px' },
                                '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                '& .MuiSwitch-track': {
                                  backgroundColor: 'transparent',
                                  borderColor: 'primary.main',
                                  border: '1px Solid',
                                },
                                '& .MuiSwitch-switchBase': {
                                  top: '-7px',
                                  left:'-7px',
                                  right: '0px',
                                },
                                '& .MuiSwitch-switchBase.Mui-checked': {
                                  left: '-32px',
                                },
                              }}
                            />
                            <Typography variant="body2">
                              <strong>Required</strong>
                            </Typography>
                          </Stack>
                          <Typography
                            variant="body2"
                            color={'text.secondary'}
                            sx={{ ml: '12px' }}
                          >
                            Prevent submission if this field is empty
                          </Typography>
                        </Stack> */}
                              {/* <Stack
                          gap={0.5}
                          sx={{ ml: '12px', mt: '8px' }}
                        >
                          <Typography variant="body2">
                            <strong>Default Date</strong>
                          </Typography>
                          <ToggleButtonGroup
                            color="primary"
                            value={defaultDateToggle}
                            exclusive
                            onChange={handleDateToggleChange}
                            aria-label="Platform"
                            sx={{ height: '40px' }}
                          >
                            <ToggleButton
                              sx={{ backgroundColor: 'white' }}
                              value="None"
                            >
                              None
                            </ToggleButton>
                            <ToggleButton
                              sx={{ backgroundColor: 'white' }}
                              value="Current"
                            >
                              Current
                            </ToggleButton>
                            <ToggleButton
                              sx={{ backgroundColor: 'white' }}
                              value="Custom"
                            >
                              Custom
                            </ToggleButton>
                          </ToggleButtonGroup>
                          <Typography
                            variant="body2"
                            color={'text.secondary'}
                          >
                            Pre-populate with a current or custom date
                          </Typography>
                        </Stack> */}
                              {/* <Divider sx={{ borderColor: 'text.secondary' }} />
                        <Stack>
                          <Stack
                            direction="row"
                            alignItems="center"
                          >
                            <Switch
                              sx={{
                                '&.MuiSwitch-root': { width: '22px', height: '14px',padding:'0px' },
                                '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                '& .MuiSwitch-track': {
                                  backgroundColor: 'transparent',
                                  borderColor: 'primary.main',
                                  border: '1px Solid',
                                },
                                '& .MuiSwitch-switchBase': {
                                  top: '-7px',
                                  left:'-7px',
                                  right: '0px',
                                },
                                '& .MuiSwitch-switchBase.Mui-checked': {
                                  left: '-32px',
                                },
                              }}
                            />
                            <Typography variant="body2">
                              <strong>Time Field</strong>
                            </Typography>
                          </Stack>
                          <Typography
                            variant="body2"
                            color={'text.secondary'}
                            sx={{ ml: '12px' }}
                          >
                            Allow users to specify a time with date.
                          </Typography>
                        </Stack> */}
                              {/* <Stack
                          gap={0.5}
                          sx={{ ml: '12px', mt: '8px' }}
                        >
                          <Typography variant="body2">
                            <strong>Default Time</strong>
                          </Typography>
                          <ToggleButtonGroup
                            color="primary"
                            value={defaultDateToggle}
                            exclusive
                            onChange={handleTimeToggleChange}
                            aria-label="Platform"
                            sx={{ height: '40px' }}
                          >
                            <ToggleButton
                              sx={{ backgroundColor: 'white' }}
                              value="None"
                            >
                              None
                            </ToggleButton>
                            <ToggleButton
                              sx={{ backgroundColor: 'white' }}
                              value="Current"
                            >
                              Current
                            </ToggleButton>
                            <ToggleButton
                              sx={{ backgroundColor: 'white' }}
                              value="Custom"
                            >
                              Custom
                            </ToggleButton>
                          </ToggleButtonGroup>
                          <Typography
                            variant="body2"
                            color={'text.secondary'}
                          >
                            Pre-populate with a current or custom date
                          </Typography>
                        </Stack> */}
                            </Stack>
                          </CustomTabPanel>
                          <CustomTabPanel
                            value={value}
                            index={1}
                          >
                            <Stack
                              justifyContent="space-between"
                              sx={{ height: 'calc(100vh - 270px)' }}
                            >
                              <Autocomplete
                                id="Create From"
                                className="no-label-autocomplete-field"
                                fullWidth
                                options={projectsList
                                  .map((project) => project.label)
                                  .concat(selectedProject)}
                                onChange={(_, newValue) => {
                                  const selected = projectsList.find(
                                    (project) => project.label === newValue
                                  );
                                  setSelectedProject([(newValue ?? '') as string]);
                                  setSelectedDescription(selected ? selected.description : '');
                                }}
                                value={
                                  selectedProject.length > 0 && selectedProject[0] !== ''
                                    ? selectedProject[0]
                                    : null
                                }
                                filterSelectedOptions
                                sx={{
                                  '& .MuiFilledInput-root': {
                                    pt: 1,
                                    pb: 0,
                                  },
                                  '& .MuiInputBase-input': { marginTop: '8px' },
                                }}
                                ChipProps={{
                                  size: 'small',
                                }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    fullWidth
                                    placeholder="Clone From"
                                    required
                                    sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                  />
                                )}
                              />
                              <Button
                                variant="outlined"
                                color="error"
                                onClick={() => {
                                  setStep(0);
                                  setStepMethod('');
                                }}
                              >
                                Delete
                              </Button>
                            </Stack>
                            {/* <Stack
                        gap={4}
                        sx={{ width: '100%' }}
                      >
                        <Stack
                          gap={0.5}
                          sx={{ ml: '12px', mt: '8px' }}
                        >
                          <Typography variant="body2">
                            <strong>Default Date</strong>
                          </Typography>
                          <ToggleButtonGroup
                            color="primary"
                            value={defaultDateToggle}
                            exclusive
                            onChange={handleDateToggleChange}
                            aria-label="Platform"
                            sx={{ height: '40px' }}
                          >
                            <ToggleButton
                              sx={{ backgroundColor: 'white' }}
                              value="None"
                            >
                              None
                            </ToggleButton>
                            <ToggleButton
                              sx={{ backgroundColor: 'white' }}
                              value="Current"
                            >
                              Current
                            </ToggleButton>
                            <ToggleButton
                              sx={{ backgroundColor: 'white' }}
                              value="Custom"
                            >
                              Custom
                            </ToggleButton>
                          </ToggleButtonGroup>
                          <Typography
                            variant="body2"
                            color={'text.secondary'}
                          >
                            Pre-populate with a current or custom date
                          </Typography>
                        </Stack>
                        <Stack gap={0.5}>
                          <Typography
                            sx={{ ml: '4px' }}
                            variant="body2"
                          >
                            <strong>Select Date</strong>
                          </Typography>
                          <TextField
                            fullWidth
                            type="date"
                            sx={{
                              backgroundColor: 'white',
                              borderRadius: '8px',
                              flexGrow: 1,
                              '& .MuiFormLabel-asterisk': {
                                color: 'error.main',
                              },
                              '& .MuiInputBase-root': {
                                overflow: 'hidden',
                              },
                              '& .MuiFilledInput-input': {
                                paddingTop: '14px !important',
                                paddingBottom: '14px !important',
                              },
                            }}
                          />
                        </Stack>
                        <Stack>
                          <Stack
                            direction="row"
                            alignItems="center"
                          >
                            <Switch
                              sx={{
                                '&.MuiSwitch-root': { width: '22px', height: '14px',padding:'0px' },
                                '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                '& .MuiSwitch-track': {
                                  backgroundColor: 'transparent',
                                  borderColor: 'primary.main',
                                  border: '1px Solid',
                                },
                                '& .MuiSwitch-switchBase': {
                                  top: '-7px',
                                  left:'-7px',
                                  right: '0px',
                                },
                                '& .MuiSwitch-switchBase.Mui-checked': {
                                  left: '-32px',
                                },
                              }}
                            />
                            <Typography variant="body2">
                              <strong>Input Mask</strong>
                            </Typography>
                          </Stack>
                          <TextField
                            fullWidth
                            label="Phone Number"
                            placeholder="(###) ###-####"
                            sx={{
                              backgroundColor: 'white',
                              borderRadius: '8px',
                              flexGrow: 1,
                              '& .MuiFormLabel-asterisk': {
                                color: 'error.main',
                              },
                              '& .MuiInputBase-root': {
                                overflow: 'hidden',
                              },
                            }}
                          />
                          <Typography
                            variant="body2"
                            color={'text.secondary'}
                            sx={{ ml: '4px', mt: '4px' }}
                          >
                            Only accept phone numbers that match your specified format Use “#” to
                            represent each digit.
                          </Typography>
                        </Stack>
                      </Stack> */}
                          </CustomTabPanel>
                        </Scrollbar>
                      </Stack>
                    </Box>
                  </Grid>
                )}
                {sectionPropertiesOpen && (
                  <Grid
                    xl={3}
                    lg={3}
                    md={3}
                    xs={3}
                  >
                    <Box
                      py={2}
                      px={2}
                      sx={{
                        height: 'calc(100vh - 84px)',
                        width: '100%',
                        backgroundColor: 'primary.light',
                      }}
                    >
                      <Stack
                        gap={2}
                        display="flex"
                        justifyContent="flex-start"
                      >
                        <Stack gap={0.5}>
                          <Typography variant="subtitle1">Section Settings</Typography>
                          <Typography
                            variant="body2"
                            color={'text.secondary'}
                          >
                            Tag a user, reference a specific question, or add a custom label to your
                            comment
                          </Typography>
                        </Stack>
                        <Stack
                          gap={1}
                          sx={{ borderBottom: 1, borderColor: 'divider', px: 2, mx: '-16px' }}
                        >
                          {/* <Tabs
                            value={value}
                            onChange={handleTabChange}
                            textColor="primary"
                            aria-label="secondary tabs example"
                          >
                            <Tab
                              label="General"
                              {...a11yProps(0)}
                            />
                            <Tab
                              label="Options"
                              {...a11yProps(1)}
                            />
                          </Tabs> */}
                        </Stack>
                        <Scrollbar
                          sx={{
                            maxHeight: 'calc(100vh - 265px)',
                            overflowX: 'hidden',
                          }}
                        >
                          {/* <CustomTabPanel
                            value={value}
                            index={0}
                          > */}
                          <Stack
                            gap={3}
                            sx={{ width: '100%' }}
                          >
                            <TextField
                              fullWidth
                              label="Section Title"
                              sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                              placeholder="Enter Section Title"
                              value={
                                selectedAccordionId && sectionTitles[selectedAccordionId]
                                  ? sectionTitles[selectedAccordionId]
                                  : ''
                              }
                              onChange={(e) =>
                                selectedAccordionId &&
                                handleChangeSectionTitle(e, selectedAccordionId)
                              }
                              onBlur={() => selectedAccordionId && handleBlur(selectedAccordionId)}
                            />
                          <Stack
                            gap={3}
                            sx={{ width: '100%' }}
                          >
                            <TextField
                              fullWidth
                              label="Section Title"
                              sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                              placeholder="Enter Section Title"
                              value={
                                selectedAccordionId && sectionTitles[selectedAccordionId]
                                  ? sectionTitles[selectedAccordionId]
                                  : ''
                              }
                              onChange={(e) =>
                                selectedAccordionId &&
                                handleChangeSectionTitle(e, selectedAccordionId)
                              }
                              onBlur={() => selectedAccordionId && handleBlur(selectedAccordionId)}
                            />

                            {/* <Stack
                            {/* <Stack
                                gap={1}
                                ml={0.5}
                              >
                                <Typography variant="body2">
                                  <strong>Default State</strong>
                                </Typography>
                                <ToggleButtonGroup
                                  color="primary"
                                  value={defaultDateToggle}
                                  exclusive
                                  onChange={handleDateToggleChange}
                                  aria-label="Platform"
                                  sx={{ height: '40px' }}
                                >
                                  <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="None"
                                  >
                                    None
                                  </ToggleButton>
                                  <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="Current"
                                  >
                                    Current
                                  </ToggleButton>
                                  <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="Custom"
                                  >
                                    Custom
                                  </ToggleButton>
                                </ToggleButtonGroup>
                                <Typography
                                  variant="body2"
                                  color={'text.secondary'}
                                >
                                  Pre-populate with a current or custom date
                                </Typography>
                              </Stack>
                              <Divider sx={{ borderColor: 'text.secondary' }} />
                              <Stack
                                gap={0.5}
                                ml={0.5}
                              >
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography variant="body2">
                                    <strong>Time Field</strong>
                                  </Typography>
                                  <Switch
                                    sx={{
                                      '&.MuiSwitch-root': {
                                        width: '22px',
                                        height: '14px',
                                        padding: '0px',
                                      },
                                      '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                      '& .MuiSwitch-track': {
                                        backgroundColor: 'transparent',
                                        borderColor: 'primary.main',
                                        border: '1px Solid',
                                      },
                                      '& .MuiSwitch-switchBase': {
                                        top: '-7px',
                                        left: '-7px',
                                        right: '0px',
                                      },
                                      '& .MuiSwitch-switchBase.Mui-checked': {
                                        left: '-32px',
                                      },
                                    }}
                                  />
                                </Stack>
                                <Typography
                                  variant="body2"
                                  color={'text.secondary'}
                                >
                                  Allow users to specify a time with date.
                                </Typography>
                              </Stack>
                              <Stack
                                gap={1}
                                ml={0.5}
                              >
                                <Typography variant="body2">
                                  <strong>Default Time</strong>
                                </Typography>
                                <ToggleButtonGroup
                                  color="primary"
                                  value={defaultDateToggle}
                                  exclusive
                                  onChange={handleTimeToggleChange}
                                  aria-label="Platform"
                                  sx={{ height: '40px' }}
                                >
                                  <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="None"
                                  >
                                    None
                                  </ToggleButton>
                                  <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="Current"
                                  >
                                    Current
                                  </ToggleButton>
                                  <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="Custom"
                                  >
                                    Custom
                                  </ToggleButton>
                                </ToggleButtonGroup>
                                <Typography
                                  variant="body2"
                                  color={'text.secondary'}
                                >
                                  Pre-populate with a current or custom date
                                </Typography>
                              </Stack> */}
                          </Stack>
                          </Stack>
                          {/* </CustomTabPanel> */}
                          {/* <CustomTabPanel
                            value={value}
                            index={1}
                          >
                            <Stack
                              gap={3}
                              sx={{ width: '100%' }}
                            >
                              <Stack
                                gap={1}
                                ml={0.5}
                              >
                                <Typography variant="body2">
                                  <strong>Default Date</strong>
                                </Typography>
                                <ToggleButtonGroup
                                  color="primary"
                                  value={defaultDateToggle}
                                  exclusive
                                  onChange={handleDateToggleChange}
                                  aria-label="Platform"
                                  sx={{ height: '40px' }}
                                >
                                  <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="None"
                                  >
                                    None
                                  </ToggleButton>
                                  <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="Current"
                                  >
                                    Current
                                  </ToggleButton>
                                  <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="Custom"
                                  >
                                    Custom
                                  </ToggleButton>
                                </ToggleButtonGroup>
                                <Typography
                                  variant="body2"
                                  color={'text.secondary'}
                                >
                                  Pre-populate with a current or custom date
                                </Typography>
                              </Stack>
                              <Stack
                                gap={0.5}
                                ml={0.5}
                              >
                                <Typography variant="body2">
                                  <strong>Select Date</strong>
                                </Typography>
                                <TextField
                                  fullWidth
                                  type="date"
                                  sx={{
                                    backgroundColor: 'white',
                                    borderRadius: '8px',
                                    flexGrow: 1,
                                    '& .MuiFormLabel-asterisk': {
                                      color: 'error.main',
                                    },
                                    '& .MuiInputBase-root': {
                                      overflow: 'hidden',
                                    },
                                    '& .MuiFilledInput-input': {
                                      paddingTop: '14px !important',
                                      paddingBottom: '14px !important',
                                    },
                                  }}
                                />
                              </Stack>
                              <Stack
                                gap={0.5}
                                ml={0.5}
                              >
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography variant="body2">
                                    <strong>Input Mask</strong>
                                  </Typography>
                                  <Switch
                                    sx={{
                                      '&.MuiSwitch-root': {
                                        width: '22px',
                                        height: '14px',
                                        padding: '0px',
                                      },
                                      '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                      '& .MuiSwitch-track': {
                                        backgroundColor: 'transparent',
                                        borderColor: 'primary.main',
                                        border: '1px Solid',
                                      },
                                      '& .MuiSwitch-switchBase': {
                                        top: '-7px',
                                        left: '-7px',
                                        right: '0px',
                                      },
                                      '& .MuiSwitch-switchBase.Mui-checked': {
                                        left: '-32px',
                                      },
                                    }}
                                  />
                                </Stack>
                                <TextField
                                  fullWidth
                                  label="Phone Number"
                                  placeholder="(###) ###-####"
                                  sx={{
                                    backgroundColor: 'white',
                                    borderRadius: '8px',
                                    flexGrow: 1,
                                    '& .MuiFormLabel-asterisk': {
                                      color: 'error.main',
                                    },
                                    '& .MuiInputBase-root': {
                                      overflow: 'hidden',
                                    },
                                  }}
                                />
                                <Typography
                                  variant="body2"
                                  color={'text.secondary'}
                                  sx={{ ml: '4px', mt: '4px' }}
                                >
                                  Only accept phone numbers that match your specified format Use “#”
                                  to represent each digit.
                                </Typography>
                              </Stack>
                            </Stack>
                          </CustomTabPanel> */}
                        </Scrollbar>
                      </Stack>
                    </Box>
                  </Grid>
                )}
                {taskPropertiesOpen && (
                  <Grid
                    xl={3}
                    lg={3}
                    md={3}
                    xs={3}
                  >
                    <Box
                      py={2}
                      px={2}
                      sx={{
                        height: 'calc(100vh - 84px)',
                        width: '100%',
                        backgroundColor: 'primary.light',
                      }}
                    >
                      <Stack
                        gap={2}
                        display="flex"
                        justifyContent="flex-start"
                        // sx={{backgroundColor:'lightblue'}}
                      >
                        <Stack gap={0.5}>
                          <Typography variant="subtitle1">Task Settings</Typography>
                          <Typography
                            variant="body2"
                            color={'text.secondary'}
                          >
                            Configure essential attributes for the project task
                          </Typography>
                        </Stack>
                        <Stack
                          gap={1}
                          sx={{ borderBottom: 1, borderColor: 'divider', px: 2, mx: '-16px' }}
                        >
                          <Tabs
                            value={value}
                            onChange={handleTabChange}
                            textColor="primary"
                            aria-label="secondary tabs example"
                          >
                            <Tab
                              label="General"
                              {...a11yProps(0)}
                            />
                            <Tab
                              label="Options"
                              {...a11yProps(1)}
                            />
                          </Tabs>
                        </Stack>
                        <Scrollbar
                          sx={{
                            maxHeight: 'calc(100vh - 265px)',
                            overflowX: 'hidden',
                          }}
                        >
                          <CustomTabPanel
                            value={value}
                            index={0}
                          >
                            <Stack
                              gap={3}
                              sx={{ width: '100%' }}
                            >
                              <TextField
                                fullWidth
                                label="Task Title"
                                sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                placeholder="Enter Task Title"
                                value={
                                  selectedAccordionId && taskTitles[selectedAccordionId]
                                    ? taskTitles[selectedAccordionId]
                                    : ''
                                }
                                onChange={(e) =>
                                  selectedAccordionId &&
                                  handleChangeTaskTitle(e, selectedAccordionId)
                                }
                                onBlur={() =>
                                  selectedAccordionId && handleBlur(selectedAccordionId)
                                }
                              />
                              <Stack
                                gap={1}
                                ml={0.5}
                              >
                                <Typography variant="body2">
                                  <strong>Dates Tracking</strong>
                                </Typography>
                                <ToggleButtonGroup
                                  color="primary"
                                  value={defaultDateToggle}
                                  exclusive
                                  onChange={handleDateToggleChange}
                                  aria-label="Platform"
                                  sx={{ height: '40px' }}
                                >
                                  <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="None"
                                  >
                                    Forecast
                                  </ToggleButton>
                                  <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="Current"
                                  >
                                    Actual Dates
                                  </ToggleButton>
                                  {/* <ToggleButton
                                    sx={{ backgroundColor: 'white' }}
                                    value="Custom"
                                  >
                                    Custom
                                  </ToggleButton> */}
                                </ToggleButtonGroup>
                                <Typography
                                  variant="body2"
                                  color={'text.secondary'}
                                >
                                  Enable Forecast and Actual Dates tracking for this task
                                </Typography>
                              </Stack>
                            </Stack>
                          </CustomTabPanel>
                          <CustomTabPanel
                            value={value}
                            index={1}
                          >
                            <Stack
                              gap={3}
                              sx={{ width: '100%' }}
                            >
                              <Stack
                                gap={1}
                                ml={0.5}
                              >
                                <Typography variant="body2">
                                  <strong>Duration</strong>
                                </Typography>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={2}
                                >
                                  <TextField
                                    type="number"
                                    placeholder="0"
                                    sx={{
                                      '& .MuiFilledInput-input': {
                                        padding: '16px',
                                      },
                                      '& .MuiInputBase-root': {
                                        overflow: 'hidden',
                                        backgroundColor: 'white',
                                      },
                                      '& .MuiInputBase-input::placeholder': {
                                        color: 'text.secondary',
                                        opacity: 1,
                                      },
                                    }}
                                  />
                                  <Autocomplete
                                    id="duration-type"
                                    className="no-label-autocomplete-field"
                                    fullWidth
                                    options={['Day(s)', 'Week(s)', 'Month(s)', 'Year(s)']}
                                    onChange={(_, newValue) => {
                                      setDurationType(newValue ?? '');
                                    }}
                                    value={durationType}
                                    sx={{
                                      '& .MuiFilledInput-root': {
                                        pt: 1,
                                        pb: 0,
                                      },
                                      '& .MuiInputBase-input': { marginTop: '8px' },
                                    }}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        fullWidth
                                        placeholder="Select Unit"
                                        required
                                        sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                      />
                                    )}
                                  />
                                </Stack>
                                <Typography
                                  variant="body2"
                                  color={'text.secondary'}
                                >
                                  Specify task duration with a number and time unit
                                </Typography>
                              </Stack>
                              <Divider sx={{ borderColor: 'text.secondary' }} />
                              <Stack gap={0.5}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                  ml={0.5}
                                >
                                  <Typography variant="body2">
                                    <strong>Approvals</strong>
                                  </Typography>
                                  <Switch
                                    sx={{
                                      '&.MuiSwitch-root': {
                                        width: '22px',
                                        height: '14px',
                                        padding: '0px',
                                      },
                                      '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                      '& .MuiSwitch-track': {
                                        backgroundColor: 'transparent',
                                        borderColor: 'primary.main',
                                        border: '1px Solid',
                                      },
                                      '& .MuiSwitch-switchBase': {
                                        top: '-7px',
                                        left: '-7px',
                                        right: '0px',
                                      },
                                      '& .MuiSwitch-switchBase.Mui-checked': {
                                        left: '-32px',
                                      },
                                    }}
                                  />
                                </Stack>
                                <Autocomplete
                                  id="PD-Tasks"
                                  className="no-label-autocomplete-field"
                                  fullWidth
                                  options={[
                                    'David Taylor',
                                    'Olivia Tomas',
                                    'Simon Moore',
                                    'Zoe Jackson',
                                    'Amy Clark',
                                    'Sara Miller',
                                    'Grace Russell',
                                  ]}
                                  onChange={(_, newValue) => {
                                    setUG_Approvals(newValue ?? '');
                                  }}
                                  value={UG_Approvals}
                                  sx={{
                                    '& .MuiFilledInput-root': {
                                      pt: 1,
                                      pb: 0,
                                    },
                                    '& .MuiInputBase-input': { marginTop: '8px' },
                                  }}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      fullWidth
                                      placeholder="Select Approver"
                                      required
                                      sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                    />
                                  )}
                                />
                                <Stack ml={1.5}>
                                  <FormGroup>
                                    <FormControlLabel
                                      sx={{ '& .MuiFormControlLabel-label': { fontSize: '14px' } }}
                                      control={
                                        <Checkbox
                                          sx={{
                                            '&.MuiCheckbox-root': {
                                              padding: '4px',
                                              width: '28px',
                                              height: '28px',
                                            },
                                          }}
                                          defaultChecked
                                        />
                                      }
                                      label="Admin"
                                    />
                                    <FormControlLabel
                                      sx={{ '& .MuiFormControlLabel-label': { fontSize: '14px' } }}
                                      control={
                                        <Checkbox
                                          defaultChecked
                                          sx={{
                                            '&.MuiCheckbox-root': {
                                              padding: '4px',
                                              width: '28px',
                                              height: '28px',
                                            },
                                          }}
                                        />
                                      }
                                      label="Project manager"
                                    />
                                  </FormGroup>
                                </Stack>
                                <Typography
                                  ml={0.5}
                                  variant="body2"
                                  color={'text.secondary'}
                                >
                                  Enable approvals and assign roles to review and approve
                                </Typography>
                              </Stack>
                              <Divider sx={{ borderColor: 'text.secondary' }} />
                              <Stack gap={0.5}>
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                  ml={0.5}
                                >
                                  <Typography variant="body2">
                                    <strong>Dependencies</strong>
                                  </Typography>
                                  <Switch
                                    sx={{
                                      '&.MuiSwitch-root': {
                                        width: '22px',
                                        height: '14px',
                                        padding: '0px',
                                      },
                                      '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                      '& .MuiSwitch-track': {
                                        backgroundColor: 'transparent',
                                        borderColor: 'primary.main',
                                        border: '1px Solid',
                                      },
                                      '& .MuiSwitch-switchBase': {
                                        top: '-7px',
                                        left: '-7px',
                                        right: '0px',
                                      },
                                      '& .MuiSwitch-switchBase.Mui-checked': {
                                        left: '-32px',
                                      },
                                    }}
                                  />
                                </Stack>
                                <Autocomplete
                                  id="PD-Tasks"
                                  className="no-label-autocomplete-field"
                                  fullWidth
                                  options={[
                                    'Site & Structural',
                                    'Power',
                                    'Regulatory',
                                    'Leasing',
                                    'Zoning & Permits',
                                    'Equipment',
                                    'Site Acceptance & Closeout',
                                  ]}
                                  onChange={(_, newValue) => {
                                    setPD_Task(newValue ?? '');
                                  }}
                                  value={PD_Task}
                                  sx={{
                                    '& .MuiFilledInput-root': {
                                      pt: 1,
                                      pb: 0,
                                    },
                                    '& .MuiInputBase-input': { marginTop: '8px' },
                                  }}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      fullWidth
                                      placeholder="Select Predecessor Tasks"
                                      required
                                      sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                    />
                                  )}
                                />
                                <Stack ml={1.5}>
                                  <FormGroup>
                                    <FormControlLabel
                                      sx={{ '& .MuiFormControlLabel-label': { fontSize: '14px' } }}
                                      control={
                                        <Checkbox
                                          sx={{
                                            '&.MuiCheckbox-root': {
                                              padding: '4px',
                                              width: '28px',
                                              height: '28px',
                                            },
                                          }}
                                          defaultChecked
                                        />
                                      }
                                      label="Zoning Jurisdiction Requirements"
                                    />
                                    <FormControlLabel
                                      sx={{ '& .MuiFormControlLabel-label': { fontSize: '14px' } }}
                                      control={
                                        <Checkbox
                                          defaultChecked
                                          sx={{
                                            '&.MuiCheckbox-root': {
                                              padding: '4px',
                                              width: '28px',
                                              height: '28px',
                                            },
                                          }}
                                        />
                                      }
                                      label="Cost Tracking"
                                    />
                                  </FormGroup>
                                </Stack>
                                <Typography
                                  ml={0.5}
                                  variant="body2"
                                  color={'text.secondary'}
                                >
                                  Specify tasks that must be completed before this task can begin
                                </Typography>
                              </Stack>
                            </Stack>
                          </CustomTabPanel>
                        </Scrollbar>
                      </Stack>
                    </Box>
                  </Grid>
                )}
                {fieldPropertiesOpen && (
                  <Grid
                    xl={3}
                    lg={3}
                    md={3}
                    xs={3}
                  >
                    <Box
                      py={2}
                      px={2}
                      sx={{
                        height: 'calc(100vh - 84px)',
                        width: '100%',
                        backgroundColor: 'primary.light',
                      }}
                    >
                      <Stack
                        gap={2}
                        display="flex"
                        justifyContent="flex-start"
                      >
                        <Stack gap={0.5}>
                          <Typography variant="subtitle1">Field Settings</Typography>
                          <Typography
                            variant="body2"
                            color={'text.secondary'}
                          >
                            Tag a user, reference a specific question, or add a custom label to your
                            comment
                          </Typography>
                        </Stack>
                        <Stack
                          gap={1}
                          sx={{ borderBottom: 1, borderColor: 'divider', px: 2, mx: '-16px' }}
                        >
                          <Tabs
                            value={value}
                            onChange={handleTabChange}
                            textColor="primary"
                            aria-label="secondary tabs example"
                          >
                            <Tab
                              label="General"
                              {...a11yProps(0)}
                            />
                            <Tab
                              label="Options"
                              {...a11yProps(1)}
                            />
                            <Tab
                              label="Advanced"
                              {...a11yProps(2)}
                            />
                          </Tabs>
                        </Stack>
                        <Scrollbar
                          sx={{
                            maxHeight: 'calc(100vh - 265px)',
                            overflowX: 'hidden',
                          }}
                        >
                          <CustomTabPanel
                            value={value}
                            index={0}
                          >
                            <Stack
                              gap={3}
                              sx={{ width: '100%' }}
                            >
                              <TextField
                                fullWidth
                                label="Field Label"
                                sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                              //   value={
                              //     selectedAccordionId && fieldTitles[selectedAccordionId]
                              //     ? fieldTitles[selectedAccordionId]
                              //     : selectedAccordionId
                              //     ? getFieldLabel(selectedAccordionId)
                              //     : ''
                              // }
                                value={
                                    editableLabel
                                    ? editableLabel
                                    : currentLabel
                                    ? currentLabel
                                    : selectedAccordionId && fieldTitles[selectedAccordionId]
                                    ? fieldTitles[selectedAccordionId]
                                    : selectedAccordionId
                                    ? getFieldLabel(selectedAccordionId)
                                    : ''
                                }
                                onChange={(e) =>
                                  selectedAccordionId &&
                                  handleChangeFieldTitle(e, selectedAccordionId)
                                }
                                onBlur={() =>
                                  selectedAccordionId && handleBlur(selectedAccordionId)
                                }
                                // onChange={(e) => {
                                //   if (selectedField) {
                                //     console.log('e.target.value',e.target.value);
                                //     handleEditLabel(selectedField, currentLabel )
                                //    // setEditableLabel(e.target.value); // Track changes for editable labels
                                //   } else if (selectedAccordionId) {
                                //     handleChangeFieldTitle(e, selectedAccordionId);
                                //   }
                                // }}
                                // onBlur={() => {
                                //   if (selectedField) {
                                //     handleSaveLabel(selectedField); // Save changes for editable fields
                                //   } else if (selectedAccordionId && !editableLabel) {
                                //     handleBlur(selectedAccordionId);
                                //   }
                                // }}
                              />
                              <Stack
                                gap={0.5}
                                ml={0.5}
                              >
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography variant="body2">
                                    <strong>Required</strong>
                                  </Typography>
                                  <Switch
                                    checked={
                                      selectedAccordionId
                                        ? requiredField[selectedAccordionId] || false
                                        : false
                                    } // Bind switch to state
                                    onChange={() => {
                                      if (selectedAccordionId)
                                        handleRequiredToggle(selectedAccordionId);
                                    }}
                                    sx={{
                                      '&.MuiSwitch-root': {
                                        width: '22px',
                                        height: '14px',
                                        padding: '0px',
                                      },
                                      '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                      '& .MuiSwitch-track': {
                                        backgroundColor: 'transparent',
                                        borderColor: 'primary.main',
                                        border: '1px Solid',
                                      },
                                      '& .MuiSwitch-switchBase': {
                                        top: '-7px',
                                        left: '-7px',
                                        right: '0px',
                                      },
                                      '& .MuiSwitch-switchBase.Mui-checked': {
                                        left: '-32px',
                                      },
                                    }}
                                  />
                                </Stack>
                                <Typography
                                  variant="body2"
                                  color={'text.secondary'}
                                >
                                  Prevent submission if this field is empty
                                </Typography>
                              </Stack>

                              {!isFieldType.includes('_document') &&
                                !isFieldType.includes('_date') && (
                                  <TextField
                                    fullWidth
                                    label="Place Holder"
                                    sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                    value={
                                      selectedAccordionId &&
                                      modifiedPlaceHolderFields[selectedAccordionId]
                                        ? fieldPlaceHolder[selectedAccordionId] // Show modified helper text if it exists
                                        : selectedAccordionId
                                        ? getFieldLabel(selectedAccordionId) // Fallback to default label if not modified
                                        : ''
                                    }
                                    onChange={(e) =>
                                      selectedAccordionId &&
                                      handleChangeFieldPlaceHolder(e, selectedAccordionId)
                                    }
                                    onBlur={() =>
                                      selectedAccordionId && handleBlur(selectedAccordionId)
                                    }
                                  />
                                )}
                              {!isFieldType.includes('_document') &&
                                !isFieldType.includes('_date') && (
                                  <TextField
                                    fullWidth
                                    label="Place Holder"
                                    sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                    value={
                                      selectedAccordionId &&
                                      modifiedPlaceHolderFields[selectedAccordionId]
                                        ? fieldPlaceHolder[selectedAccordionId] // Show modified helper text if it exists
                                        : selectedAccordionId
                                        ? getFieldLabel(selectedAccordionId) // Fallback to default label if not modified
                                        : ''
                                    }
                                    onChange={(e) =>
                                      selectedAccordionId &&
                                      handleChangeFieldPlaceHolder(e, selectedAccordionId)
                                    }
                                    onBlur={() =>
                                      selectedAccordionId && handleBlur(selectedAccordionId)
                                    }
                                  />
                                )}

                                <TextField
                                  fullWidth
                                  label="Helper Text"
                                  sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                  value={
                                    selectedAccordionId
                                      ? fieldHelperText[selectedAccordionId]
                                        ? fieldHelperText[selectedAccordionId] // Show custom helper text if exists
                                        : selectedAccordionId.includes('_email')
                                        ? fieldHelperText[selectedAccordionId] ?? 'example@sample.com' // Default for email if not edited
                                        : modifiedHelperTextFields[selectedAccordionId]
                                        ? fieldHelperText[selectedAccordionId] ?? '' // Ensure fallback value is not null
                                        : getFieldLabel(selectedAccordionId) ?? '' // Fallback to default label and ensure it's a string
                                      : ''
                                  }
                                  onChange={(e) =>
                                    selectedAccordionId &&
                                    handleChangeFieldHelperText(e, selectedAccordionId)
                                  }
                                  onBlur={() =>
                                 
                                  selectedAccordionId && handleBlur(selectedAccordionId)
                                
                                }
                                />

                              {isFieldType.includes('_date') && (
                                <>
                                    <Stack
                                      gap={1}
                                      ml={0.5}
                                    >
                                      <Typography variant="body2">
                                        <strong>Default Date</strong>
                                      </Typography>
                                      <ToggleButtonGroup
                                        color="primary"
                                        value={defaultDateToggle}
                                        exclusive
                                        onChange={handleDateToggleChange}
                                        aria-label="Platform"
                                        sx={{ height: '40px' }}
                                      >
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="None"
                                        >
                                          None
                                        </ToggleButton>
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="Current"
                                        >
                                          Current
                                        </ToggleButton>
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="Custom"
                                        >
                                          Custom
                                        </ToggleButton>
                                      </ToggleButtonGroup>
                                      <Typography
                                        variant="body2"
                                        color={'text.secondary'}
                                      >
                                        Pre-populate with a current or custom date
                                      </Typography>
                                    </Stack>
                                    <Divider sx={{ borderColor: 'text.secondary' }} />
                                    <Stack
                                      gap={0.5}
                                      ml={0.5}
                                    >
                                      <Stack
                                        direction="row"
                                        alignItems="center"
                                        gap={1}
                                      >
                                        <Typography variant="body2">
                                          <strong>Time Field</strong>
                                        </Typography>
                                        <Switch
                                          checked={
                                            selectedAccordionId
                                              ? timeField[selectedAccordionId] || false
                                              : false
                                          } // Bind switch to state
                                          onChange={() => {
                                            if (selectedAccordionId)
                                              handleTimeFieldToggle(selectedAccordionId);
                                          }}
                                          sx={{
                                            '&.MuiSwitch-root': {
                                              width: '22px',
                                              height: '14px',
                                              padding: '0px',
                                            },
                                            '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                            '& .MuiSwitch-track': {
                                              backgroundColor: 'transparent',
                                              borderColor: 'primary.main',
                                              border: '1px Solid',
                                            },
                                            '& .MuiSwitch-switchBase': {
                                              top: '-7px',
                                              left: '-7px',
                                              right: '0px',
                                            },
                                            '& .MuiSwitch-switchBase.Mui-checked': {
                                              left: '-32px',
                                            },
                                          }}
                                        />
                                      </Stack>
                                      <Typography
                                        variant="body2"
                                        color={'text.secondary'}
                                      >
                                        Allow users to specify a time with date.
                                      </Typography>
                                    </Stack>
                                    <Stack
                                      gap={1}
                                      ml={0.5}
                                    >
                                      <Typography variant="body2">
                                        <strong>Default Time</strong>
                                      </Typography>
                                      <ToggleButtonGroup
                                        color="primary"
                                        value={defaultDateToggle}
                                        exclusive
                                        onChange={handleTimeToggleChange}
                                        aria-label="Platform"
                                        sx={{ height: '40px' }}
                                      >
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="None"
                                        >
                                          None
                                        </ToggleButton>
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="Current"
                                        >
                                          Current
                                        </ToggleButton>
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="Custom"
                                        >
                                          Custom
                                        </ToggleButton>
                                      </ToggleButtonGroup>
                                      <Typography
                                        variant="body2"
                                        color={'text.secondary'}
                                      >
                                        Pre-populate with a current or custom date
                                      </Typography>
                                    </Stack>
                                </>
                              )}
                              </Stack>
                            </CustomTabPanel>
                            <CustomTabPanel
                              value={value}
                              index={1}
                            >
                              <Stack
                                gap={3}
                                sx={{ width: '100%' }}
                              >
                                {isFieldType.includes('_date') && (
                                  <>
                                    <Stack
                                      gap={1}
                                      ml={0.5}
                                    >
                                      <Typography variant="body2">
                                        <strong>Default Date</strong>
                                      </Typography>
                                      <ToggleButtonGroup
                                        color="primary"
                                        value={defaultDateToggle}
                                        exclusive
                                        onChange={handleDateToggleChange}
                                        aria-label="Platform"
                                        sx={{ height: '40px' }}
                                      >
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="None"
                                        >
                                          None
                                        </ToggleButton>
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="Current"
                                        >
                                          Current
                                        </ToggleButton>
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="Custom"
                                        >
                                          Custom
                                        </ToggleButton>
                                      </ToggleButtonGroup>
                                      <Typography
                                        variant="body2"
                                        color={'text.secondary'}
                                      >
                                        Pre-populate with a current or custom date
                                      </Typography>
                                    </Stack>
                                    <Stack
                                      gap={1}
                                      ml={0.5}
                                    >
                                      <Typography variant="body2">
                                        <strong>Date Format</strong>
                                      </Typography>
                                      <ToggleButtonGroup
                                        color="primary"
                                        value={defaultDateToggle}
                                        exclusive
                                        onChange={handleDateToggleChange}
                                        aria-label="Platform"
                                        sx={{ height: '40px' }}
                                      >
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="None"
                                        >
                                          MM-DD-YYYY
                                        </ToggleButton>
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="Current"
                                        >
                                          DD-MM-YYYY
                                        </ToggleButton>
                                        <ToggleButton
                                          sx={{ backgroundColor: 'white' }}
                                          value="Custom"
                                        >
                                          YYYY-MM-DD
                                        </ToggleButton>
                                      </ToggleButtonGroup>
                                      <Typography
                                        variant="body2"
                                        color={'text.secondary'}
                                      >
                                        Pre-populate with a current or custom date
                                      </Typography>
                                    </Stack>
                                    <Stack
                                      gap={0.5}
                                      ml={0.5}
                                    >
                                      <Typography
                                        sx={{ ml: '4px' }}
                                        variant="body2"
                                      >
                                        <strong>Select Date</strong>
                                      </Typography>
                                      <TextField
                                        fullWidth
                                        type="date"
                                        sx={{
                                          backgroundColor: 'white',
                                          borderRadius: '8px',
                                          flexGrow: 1,
                                          '& .MuiFormLabel-asterisk': {
                                            color: 'error.main',
                                          },
                                          '& .MuiInputBase-root': {
                                            overflow: 'hidden',
                                          },
                                          '& .MuiFilledInput-input': {
                                            paddingTop: '14px !important',
                                            paddingBottom: '14px !important',
                                          },
                                        }}
                                      />
                                    </Stack>
                                    <Stack
                                      gap={1}
                                      ml={0.5}
                                    >
                                      <Stack
                                        direction="row"
                                        alignItems="center"
                                        gap={1}
                                      >
                                        <Typography variant="body2">
                                          <strong>Input Mask</strong>
                                        </Typography>
                                        <Switch
                                          sx={{
                                            '&.MuiSwitch-root': {
                                              width: '22px',
                                              height: '14px',
                                              padding: '0px',
                                            },
                                            '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                            '& .MuiSwitch-track': {
                                              backgroundColor: 'transparent',
                                              borderColor: 'primary.main',
                                              border: '1px Solid',
                                            },
                                            '& .MuiSwitch-switchBase': {
                                              top: '-7px',
                                              left: '-7px',
                                              right: '0px',
                                            },
                                            '& .MuiSwitch-switchBase.Mui-checked': {
                                              left: '-32px',
                                            },
                                          }}
                                        />
                                      </Stack>
                                      <TextField
                                        fullWidth
                                        label="Phone Number"
                                        placeholder="(###) ###-####"
                                        sx={{
                                          backgroundColor: 'white',
                                          borderRadius: '8px',
                                          flexGrow: 1,
                                          '& .MuiFormLabel-asterisk': {
                                            color: 'error.main',
                                          },
                                          '& .MuiInputBase-root': {
                                            overflow: 'hidden',
                                          },
                                        }}
                                      />
                                      <Typography
                                        variant="body2"
                                        color={'text.secondary'}
                                      >
                                        Only accept phone numbers that match your specified format Use
                                        “#” to represent each digit.
                                      </Typography>
                                    </Stack>
                                  </>
                                )}
                                {(isFieldType.includes('_alphanumeric') ||
                                isFieldType.includes('_paragraph')) && (
                                <Stack
                                  gap={0.5}
                                  ml={0.5}
                                >
                                  <Stack
                                    direction="row"
                                    alignItems="center"
                                    gap={1}
                                  >
                                    <Typography variant="body2">
                                      <strong>Allow Special Characters</strong>
                                    </Typography>
                                    <Switch
                                      checked={
                                        selectedAccordionId
                                          ? specialCharacterField[selectedAccordionId] || false
                                          : false
                                      }
                                      onChange={() => {
                                        if (selectedAccordionId)
                                          handleSpecialCharacterToggle(selectedAccordionId);
                                      }}
                                      sx={{
                                        '&.MuiSwitch-root': {
                                          width: '22px',
                                          height: '14px',
                                          padding: '0px',
                                        },
                                        '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                        '& .MuiSwitch-track': {
                                          backgroundColor: 'transparent',
                                          borderColor: 'primary.main',
                                          border: '1px solid',
                                        },
                                        '& .MuiSwitch-switchBase': {
                                          top: '-7px',
                                          left: '-7px',
                                          right: '0px',
                                        },
                                        '& .MuiSwitch-switchBase.Mui-checked': {
                                          left: '-32px',
                                        },
                                      }}
                                    />
                                  </Stack>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    Enable/Disable Special Characters
                                  </Typography>
                                </Stack>
                              )}
                              {(isFieldType.includes('_decimal') ||
                                isFieldType.includes('_number')) && (
                                <Stack
                                  gap={0.5}
                                  ml={0.5}
                                >
                                  <Stack
                                    direction="row"
                                    alignItems="center"
                                    gap={1}
                                  >
                                    <Typography variant="body2">
                                      <strong>Allow Negative Values</strong>
                                    </Typography>
                                    <Switch
                                      checked={
                                        selectedAccordionId
                                          ? isNegativeValues[selectedAccordionId] || false
                                          : false
                                      }
                                      onChange={() => {
                                        if (selectedAccordionId)
                                          handleNegativeValuesToggle(selectedAccordionId);
                                      }}
                                      sx={{
                                        '&.MuiSwitch-root': {
                                          width: '22px',
                                          height: '14px',
                                          padding: '0px',
                                        },
                                        '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                        '& .MuiSwitch-track': {
                                          backgroundColor: 'transparent',
                                          borderColor: 'primary.main',
                                          border: '1px solid',
                                        },
                                        '& .MuiSwitch-switchBase': {
                                          top: '-7px',
                                          left: '-7px',
                                          right: '0px',
                                        },
                                        '& .MuiSwitch-switchBase.Mui-checked': {
                                          left: '-32px',
                                        },
                                      }}
                                    />
                                  </Stack>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                  >
                                    Enable/Disable Negative Values
                                  </Typography>
                                </Stack>
                              )}
                              {isFieldType.includes('_email') && (
                                  <>
                                    <Stack
                                      gap={0.5}
                                      ml={0.5}
                                    >
                                      <Stack
                                        direction="row"
                                        alignItems="center"
                                        gap={1}
                                      >
                                        <Typography variant="body2">
                                          <strong>Disallow Free Addresses</strong>
                                        </Typography>
                                        <Switch
                                          checked={
                                            selectedAccordionId
                                              ? isFreeAddresses[selectedAccordionId] || false
                                              : false
                                          } // Bind switch to state
                                          onChange={() => {
                                            if (selectedAccordionId)
                                              handleFreeAddressesToggle(selectedAccordionId);
                                          }}
                                          sx={{
                                            '&.MuiSwitch-root': {
                                              width: '22px',
                                              height: '14px',
                                              padding: '0px',
                                            },
                                            '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                            '& .MuiSwitch-track': {
                                              backgroundColor: 'transparent',
                                              borderColor: 'primary.main',
                                              border: '1px Solid',
                                            },
                                            '& .MuiSwitch-switchBase': {
                                              top: '-7px',
                                              left: '-7px',
                                              right: '0px',
                                            },
                                            '& .MuiSwitch-switchBase.Mui-checked': {
                                              left: '-32px',
                                            },
                                          }}
                                        />
                                      </Stack>
                                      <Typography
                                        variant="body2"
                                        color={'text.secondary'}
                                      >
                                        Don't accept free email addresses (e.g., Gmail or Hotmail)
                                      </Typography>
                                    </Stack>
                                    <Stack
                                      gap={0.5}
                                      ml={0.5}
                                    >
                                      <Stack
                                        direction="row"
                                        alignItems="center"
                                        gap={1}
                                      >
                                        <Typography variant="body2">
                                          <strong>Confirmation Field</strong>
                                        </Typography>
                                        <Switch
                                          checked={
                                            selectedAccordionId
                                              ? confirmationEmailField[selectedAccordionId] || false
                                              : false
                                          } // Bind switch to state
                                          onChange={() => {
                                            if (selectedAccordionId)
                                              handleConfirmationEmailToggle(selectedAccordionId);
                                          }}
                                          sx={{
                                            '&.MuiSwitch-root': {
                                              width: '22px',
                                              height: '14px',
                                              padding: '0px',
                                            },
                                            '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                            '& .MuiSwitch-track': {
                                              backgroundColor: 'transparent',
                                              borderColor: 'primary.main',
                                              border: '1px Solid',
                                            },
                                            '& .MuiSwitch-switchBase': {
                                              top: '-7px',
                                              left: '-7px',
                                              right: '0px',
                                            },
                                            '& .MuiSwitch-switchBase.Mui-checked': {
                                              left: '-32px',
                                            },
                                          }}
                                        />
                                      </Stack>
                                      <Typography
                                        variant="body2"
                                        color={'text.secondary'}
                                      >
                                        Let users confirm their email by entering it twice
                                      </Typography>
                                    </Stack>

                                  {selectedAccordionId &&
                                    confirmationEmailField[selectedAccordionId] && (
                                      <TextField
                                        fullWidth
                                        label="Place Holder"
                                        sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                        value={
                                          selectedAccordionId &&
                                          confirmationEmailPlaceHolder[selectedAccordionId]
                                            ? confirmationEmailPlaceHolder[selectedAccordionId]
                                            : 'Confirmation Email' // Default to 'Confirmation email' if not set
                                        }
                                        // value={
                                        //   selectedAccordionId && confirmationEmailPlaceHolder[selectedAccordionId]
                                        //     ? confirmationEmailPlaceHolder[selectedAccordionId]
                                        //     : selectedAccordionId
                                        //     ? getFieldLabel(selectedAccordionId)
                                        //     : ''
                                        // }
                                        onChange={(e) =>
                                          selectedAccordionId &&
                                          handleChangeConfirmationEmailPlaceHolder(
                                            e,
                                            selectedAccordionId
                                          )
                                        }
                                        onBlur={() =>
                                          selectedAccordionId && handleBlur(selectedAccordionId)
                                        }
                                      />
                                    )}
                                </>
                              )}
                              {isFieldType.includes('_dropdown') && (
                                <>
                                  <Stack
                                    gap={1}
                                    ml={0.5}
                                  >
                                    <Typography variant="body2">
                                      <strong>Source</strong>
                                    </Typography>
                                    <ToggleButtonGroup
                                      color="primary"
                                      value={dropdownSourceToggle}
                                      exclusive
                                      onChange={handleDropdownSourceToggleChange}
                                      aria-label="Source Type"
                                      sx={{ height: '40px' }}
                                    >
                                      <ToggleButton
                                        sx={{ backgroundColor: 'white' }}
                                        value="System Defined"
                                      >
                                        System Defined
                                      </ToggleButton>
                                      <ToggleButton
                                        sx={{ backgroundColor: 'white' }}
                                        value="User Defined"
                                      >
                                        User Defined
                                      </ToggleButton>
                                    </ToggleButtonGroup>
                                    <Typography
                                      variant="body2"
                                      color={'text.secondary'}
                                    >
                                      Select either System Defined or User Defined to customize the
                                      dropdown options.
                                    </Typography>
                                  </Stack>
                                  <Divider sx={{ borderColor: 'text.secondary' }} />
                                  {dropdownSourceToggle === 'System Defined' && (
                                    <>
                                      <Stack
                                        gap={1}
                                        ml={0.5}
                                      >
                                        <Typography variant="body2">
                                          <strong>System Defined</strong>
                                        </Typography>
                                        <Autocomplete
                                          options={systemOptions}
                                          value={selectedSystemValue}
                                          onChange={(event, newValue) =>
                                            setSelectedSystemValue(newValue)
                                          }
                                          renderInput={(params) => (
                                            <TextField
                                              {...params}
                                              // label="Select Option"
                                              variant="outlined"
                                              placeholder="Type to search"
                                              sx={{
                                                backgroundColor: 'white',
                                                borderRadius: '8px',
                                                flexGrow: 1,
                                                '& .MuiFormLabel-asterisk': {
                                                  color: 'error.main',
                                                },
                                                '& .MuiInputBase-root': {
                                                  overflow: 'hidden',
                                                },
                                                '& .MuiFilledInput-input': {
                                                  paddingTop: '14px !important',
                                                  paddingBottom: '14px !important',
                                                },
                                              }}
                                            />
                                          )}
                                        />
                                        <Typography
                                          variant="body2"
                                          color={'text.secondary'}
                                        >
                                          Choose a predefined option from the list.
                                        </Typography>
                                      </Stack>
                                    </>
                                  )}
                                  {dropdownSourceToggle === 'User Defined' && (
                                    <Stack
                                      gap={1}
                                      ml={0.5}
                                    >
                                      <Typography variant="body2">
                                        <strong>User Defined</strong>
                                      </Typography>

                                      <Autocomplete
                                        options={userDefinedOptions}
                                        value={selectedUserValue || undefined} // Ensures value is string | undefined
                                        disableClearable
                                        getOptionLabel={(option) => option}
                                        onChange={(event, newValue) => {
                                          if (
                                            typeof newValue === 'string' &&
                                            userDefinedOptions.includes(newValue)
                                          ) {
                                            setSelectedUserValue(newValue); // Update selected value state
                                          }
                                        }}
                                        renderInput={(params) => (
                                          <TextField
                                            {...params}
                                            label="Select Option"
                                            variant="outlined"
                                            placeholder="No options available"
                                            sx={{
                                              backgroundColor: 'white',
                                              borderRadius: '8px',
                                              flexGrow: 1,
                                              '& .MuiFormLabel-asterisk': {
                                                color: 'error.main',
                                              },
                                              '& .MuiInputBase-root': {
                                                overflow: 'hidden',
                                              },
                                              '& .MuiFilledInput-input': {
                                                paddingTop: '14px !important',
                                                paddingBottom: '14px !important',
                                              },
                                            }}
                                          />
                                        )}
                                        noOptionsText="No options available"
                                      />

                                      <TextField
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        onKeyDown={handleAddUserDefinedOption}
                                        label="Enter Custom Option"
                                        variant="outlined"
                                        placeholder="Type and press Enter"
                                        sx={{
                                          backgroundColor: 'white',
                                          borderRadius: '8px',
                                          flexGrow: 1,
                                          '& .MuiFormLabel-asterisk': {
                                            color: 'error.main',
                                          },
                                          '& .MuiInputBase-root': {
                                            overflow: 'hidden',
                                          },
                                          '& .MuiFilledInput-input': {
                                            paddingTop: '14px !important',
                                            paddingBottom: '14px !important',
                                          },
                                        }}
                                      />

                                      <Stack
                                        direction="row"
                                        spacing={1}
                                        flexWrap="wrap"
                                      >
                                        {userDefinedOptions.map((option, index) => (
                                          <Chip
                                            key={index}
                                            label={option}
                                            onDelete={() =>
                                              setUserDefinedOptions((prev) =>
                                                prev.filter((_, i) => i !== index)
                                              )
                                            }
                                          />
                                        ))}
                                      </Stack>
                                    </Stack>
                                  )}
                                </>
                              )}
                                 {(isFieldType.includes('_alphanumeric') ||
                                isFieldType.includes('_paragraph')) && (
                                <>
                                  <Stack
                                    gap={1}
                                    ml={0.5}
                                  >
                                    <TextField
                                      fullWidth
                                      label="Max Length"
                                      placeholder="Enter Character Limit"
                                      sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                      type="number"
                                      value={
                                        selectedAccordionId && maxFieldLength[selectedAccordionId]
                                          ? maxFieldLength[selectedAccordionId]
                                          : ''
                                      }
                                      onChange={(e) =>
                                        selectedAccordionId &&
                                        handleChangeMaxFieldLength(e, selectedAccordionId)
                                      }
                                      onBlur={() =>
                                        selectedAccordionId && handleBlur(selectedAccordionId)
                                      }
                                    />
                                    <Typography
                                      variant="body2"
                                      color={'text.secondary'}
                                      sx={{ marginLeft: '4px' }}
                                    >
                                      Maximum Character Limit
                                    </Typography>
                                  </Stack>
                                </>
                              )}
                              {(isFieldType.includes('_currency') ||
                                isFieldType.includes('_decimal')) && (
                                <>
                                  <Stack
                                    gap={1}
                                    ml={0.5}
                                  >
                                    <TextField
                                      fullWidth
                                      label="Max Decimal Places"
                                      placeholder="Enter Decimal Count"
                                      sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                      type="number"
                                      value={
                                        selectedAccordionId && maxDecimalLength[selectedAccordionId]
                                          ? maxDecimalLength[selectedAccordionId]
                                          : ''
                                      }
                                      onChange={(e) =>
                                        selectedAccordionId &&
                                        handleChangeMaxDecimalLength(e, selectedAccordionId)
                                      }
                                      onBlur={() =>
                                        selectedAccordionId && handleBlur(selectedAccordionId)
                                      }
                                    />
                                    <Typography
                                      variant="body2"
                                      color={'text.secondary'}
                                      sx={{ marginLeft: '4px' }}
                                    >
                                      Numeric input for decimal precision
                                    </Typography>
                                  </Stack>
                                </>
                              )}
                              {isFieldType.includes('_currency') && (
                                <Autocomplete
                                  id="currencySelector"
                                  className="no-label-autocomplete-field"
                                  fullWidth
                                  options={currencies}
                                  getOptionLabel={(option) => option.symbol} // Display only the currency symbol
                                  onChange={(e, value) => {
                                    if (selectedAccordionId && value) {
                                      handleChangeCurrencySymbol(value.symbol, selectedAccordionId); // Handle currency symbol change
                                    }
                                  }}
                                  value={
                                    selectedAccordionId
                                      ? currencies.find(
                                          (currency) =>
                                            currency.symbol ===
                                            selectedCurrency[selectedAccordionId]
                                        ) || null
                                      : null
                                  }
                                  sx={{
                                    '& .MuiOutlinedInput-root': {
                                      pt: 1,
                                      pb: 0,
                                    },
                                  }}
                                  renderOption={(props, option) => (
                                    <li {...props}>
                                      {option.symbol} - {option.label}{' '}
                                      {/* Show symbol and description */}
                                    </li>
                                  )}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      fullWidth
                                      variant="outlined"
                                      label="Currency Symbol"
                                      sx={{
                                        backgroundColor: 'white',
                                        borderRadius: '8px',
                                        marginTop: '12px',
                                      }}
                                    />
                                  )}
                                />
                              )}
                              {isFieldType.includes('_phone') && (
                                <>
                                  <Stack
                                    gap={1}
                                    ml={0.5}
                                  >
                                    <Autocomplete
                                      id="countryCode"
                                      className="no-label-autocomplete-field"
                                      fullWidth
                                      options={countryCodes}
                                      getOptionLabel={(option) => option.label} // Display country name with code
                                      onChange={(e, value) => {
                                        if (selectedAccordionId && value) {
                                          // Set the country code for the phone field
                                          handleChangeCountryCode(value.code, selectedAccordionId); // Passing the country code
                                        }
                                      }}
                                      value={
                                        selectedAccordionId
                                          ? countryCodes.find(
                                              (code) =>
                                                code.code === countryCode[selectedAccordionId]
                                            ) || null
                                          : null
                                      }
                                      sx={{
                                        '& .MuiOutlinedInput-root': {
                                          pt: 1,
                                          pb: 0,
                                        },
                                      }}
                                      renderInput={(params) => (
                                        <TextField
                                          {...params}
                                          fullWidth
                                          variant="outlined"
                                          label="Country Code"
                                          sx={{
                                            backgroundColor: 'white',
                                            borderRadius: '8px',
                                            marginTop: '12px',
                                          }}
                                        />
                                      )}
                                    />
                                    <Typography
                                      variant="body2"
                                      color={'text.secondary'}
                                      sx={{ marginLeft: '4px' }}
                                    >
                                     Select the country code for the phone number.
                                    </Typography>
                                  </Stack>
                                  <Stack
                                    gap={1}
                                    ml={0.5}
                                  >
                                  <TextField
                                    fullWidth
                                    label="Max Length"
                                    placeholder="Enter Phone Number Length"
                                    sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                    type="number"
                                    value={
                                      selectedAccordionId && maxPhoneLength[selectedAccordionId]
                                        ? maxPhoneLength[selectedAccordionId]
                                        : ''
                                    }
                                    onChange={(e) =>
                                      selectedAccordionId &&
                                      handleChangeMaxPhoneLength(e, selectedAccordionId)
                                    }
                                    onBlur={() =>
                                      selectedAccordionId && handleBlur(selectedAccordionId)
                                    }
                                    inputProps={{
                                      min: 1,
                                      max: 15, // Restrict the input to max 15
                                    }}
                                  />
                                    <Typography
                                      variant="body2"
                                      color={'text.secondary'}
                                      sx={{ marginLeft: '4px' }}
                                    >
                                      Max length must be between 1 and 15 characters.
                                    </Typography>
                                    </Stack>
                                </>
                              )}
                              {isFieldType.includes('_document') && (
                                <Stack
                                  gap={1}
                                  ml={0.5}
                                >
                                  <Autocomplete
                                    id="fileType"
                                    className="no-label-autocomplete-field"
                                    fullWidth
                                    multiple
                                    options={fileTypes}
                                    onChange={(e, values) => {
                                      if (selectedAccordionId) {
                                        handleChangeFileType(values, selectedAccordionId); // Update with selected array of file types
                                      }
                                    }}
                                    value={
                                      selectedAccordionId && fileType[selectedAccordionId]
                                        ? fileType[selectedAccordionId]
                                        : []
                                    }
                                    sx={{
                                      '& .MuiOutlinedInput-root': {
                                        pt: 1,
                                        pb: 0,
                                      },
                                    }}
                                    renderInput={(params) => (
                                      <TextField
                                        {...params}
                                        fullWidth
                                        variant="outlined"
                                        label="File Type"
                                        // placeholder="Select File Types"
                                        sx={{
                                          backgroundColor: 'white',
                                          borderRadius: '8px',
                                          marginTop: '12px',
                                        }}
                                      />
                                    )}
                                    ChipProps={{
                                      sx: {
                                        backgroundColor: 'primary.light',
                                        color: 'primary.main',
                                        borderRadius: '12px',
                                        height: '25px',
                                        '& .MuiChip-deleteIcon': {
                                          color: 'primary.main',
                                          fontSize: '20px',
                                        },
                                      },
                                    }}
                                  />
                                  <Typography
                                    variant="body2"
                                    color={'text.secondary'}
                                    sx={{ marginLeft: '4px' }}
                                  >
                                    Specify Valid File Type (pdf, docx, xlsx etc.)
                                  </Typography>
                                </Stack>
                              )}
                            </Stack>
                          </CustomTabPanel>
                          <CustomTabPanel
                            value={value}
                            index={2}
                          >
                            <Stack
                              gap={3}
                              sx={{ width: '100%' }}
                            >
                              <TextField
                                fullWidth
                                label="Hover Text"
                                multiline
                                rows={2}
                                sx={{ backgroundColor: 'white', borderRadius: '8px' }}
                                value={
                                  selectedAccordionId && fieldHoverText[selectedAccordionId]
                                    ? fieldHoverText[selectedAccordionId]
                                    : // : selectedAccordionId
                                      // ? getFieldLabel(selectedAccordionId)
                                      ''
                                }
                                onChange={(e) =>
                                  selectedAccordionId &&
                                  handleChangeFieldHoverText(e, selectedAccordionId)
                                }
                                onBlur={() =>
                                  selectedAccordionId && handleBlur(selectedAccordionId)
                                }
                              />

                              <Stack
                                gap={0.5}
                                ml={0.5}
                              >
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography variant="body2">
                                    <strong>Hide Field</strong>
                                  </Typography>
                                  <Switch
                                    checked={
                                      selectedAccordionId
                                        ? isHideField[selectedAccordionId] || false
                                        : false
                                    } // Bind switch to state
                                    onChange={() => {
                                      if (selectedAccordionId)
                                        handleHideFieldToggle(selectedAccordionId);
                                    }}
                                    sx={{
                                      '&.MuiSwitch-root': {
                                        width: '22px',
                                        height: '14px',
                                        padding: '0px',
                                      },
                                      '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                      '& .MuiSwitch-track': {
                                        backgroundColor: 'transparent',
                                        borderColor: 'primary.main',
                                        border: '1px Solid',
                                      },
                                      '& .MuiSwitch-switchBase': {
                                        top: '-7px',
                                        left: '-7px',
                                        right: '0px',
                                      },
                                      '& .MuiSwitch-switchBase.Mui-checked': {
                                        left: '-32px',
                                      },
                                    }}
                                  />
                                </Stack>
                                <Typography
                                  variant="body2"
                                  color={'text.secondary'}
                                >
                                  This field will be hidden and will not be seen on the form.
                                </Typography>
                              </Stack>
                              <Stack
                                gap={0.5}
                                ml={0.5}
                              >
                                <Stack
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Typography variant="body2">
                                    <strong>Read Only</strong>
                                  </Typography>
                                  <Switch
                                    checked={
                                      selectedAccordionId
                                        ? isReadOnly[selectedAccordionId] || false
                                        : false
                                    } // Bind switch to state
                                    onChange={() => {
                                      if (selectedAccordionId)
                                        handleReadOnlyToggle(selectedAccordionId);
                                    }}
                                    sx={{
                                      '&.MuiSwitch-root': {
                                        width: '22px',
                                        height: '14px',
                                        padding: '0px',
                                      },
                                      '& .MuiSwitch-thumb': { width: '10px', height: '10px' },
                                      '& .MuiSwitch-track': {
                                        backgroundColor: 'transparent',
                                        borderColor: 'primary.main',
                                        border: '1px Solid',
                                      },
                                      '& .MuiSwitch-switchBase': {
                                        top: '-7px',
                                        left: '-7px',
                                        right: '0px',
                                      },
                                      '& .MuiSwitch-switchBase.Mui-checked': {
                                        left: '-32px',
                                      },
                                    }}
                                  />
                                </Stack>
                                <Typography
                                  variant="body2"
                                  color={'text.secondary'}
                                >
                                  Pre-populate this field with a default Value
                                </Typography>
                              </Stack>
                              {isFieldType.includes('_date') && (
                                <>
                                  <Stack
                                    gap={0.5}
                                    ml={0.5}
                                  >
                                    <Typography variant="body2">
                                      <strong>Past & Future</strong>
                                    </Typography>
                                    <FormControl sx={{ ml: '8px' }}>
                                      <RadioGroup
                                        aria-labelledby="demo-radio-buttons-group-label"
                                        defaultValue="female"
                                        name="radio-buttons-group"
                                      >
                                        <FormControlLabel
                                          value="past"
                                          control={
                                            <Radio
                                              sx={{
                                                '& .MuiSvgIcon-root': {
                                                  height: '20px',
                                                  width: '20px',
                                                },
                                              }}
                                              icon={<CheckBoxOutlineBlankIcon />}
                                              checkedIcon={<CheckBoxIcon />}
                                            />
                                          }
                                          label="Past"
                                          sx={{ '& .MuiTypography-root': { fontSize: '14px' } }}
                                        />
                                        <FormControlLabel
                                          value="future"
                                          control={
                                            <Radio
                                              sx={{
                                                '& .MuiSvgIcon-root': {
                                                  height: '20px',
                                                  width: '20px',
                                                },
                                              }}
                                              icon={<CheckBoxOutlineBlankIcon />}
                                              checkedIcon={<CheckBoxIcon />}
                                            />
                                          }
                                          label="Future"
                                          sx={{ '& .MuiTypography-root': { fontSize: '14px' } }}
                                        />
                                      </RadioGroup>
                                    </FormControl>

                                    <Typography
                                      variant="body2"
                                      color={'text.secondary'}
                                    >
                                      Let users select dates in the past or future
                                    </Typography>
                                  </Stack>

                                  <Stack ml={0.5}>
                                    <Typography variant="body2">
                                      <strong>Start & End Date</strong>
                                    </Typography>
                                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                                      <DemoContainer components={['DatePicker', 'DatePicker']}>
                                        <Stack
                                          direction="row"
                                          alignItems="center"
                                          gap={2}
                                        >
                                          <DatePicker
                                            label={'Start Date'}
                                            views={['year', 'month', 'day']}
                                            sx={{ backgroundColor: 'white', borderRadius: '16px' }}
                                          />
                                          <DatePicker
                                            label={'End Date'}
                                            views={['year', 'month', 'day']}
                                            sx={{ backgroundColor: 'white', borderRadius: '16px' }}
                                          />
                                        </Stack>
                                      </DemoContainer>
                                    </LocalizationProvider>

                                    <Typography
                                      mt={1}
                                      variant="body2"
                                      color={'text.secondary'}
                                    >
                                      Allow selection only between these dates
                                    </Typography>
                                  </Stack>

                                  <Stack
                                    gap={1}
                                    ml={0.5}
                                  >
                                    <Typography variant="body2">
                                      <strong>Disable Date Range</strong>
                                    </Typography>
                                    <TextField
                                      fullWidth
                                      multiline
                                      placeholder="Disable a specific date range in the calendar,                         e.g., 2016-11-30>2016-12-30."
                                      // helperText="Enter each date range on a new line."
                                      rows={3}
                                      sx={{
                                        borderRadius: '8px',
                                        flexGrow: 1,
                                        '& .MuiFormLabel-asterisk': {
                                          color: 'error.main',
                                        },
                                        '& .MuiInputBase-root': {
                                          overflow: 'hidden',
                                          backgroundColor: 'white',
                                        },
                                        '& .MuiFilledInput-input': {
                                          paddingTop: '0px !important',
                                          paddingBottom: '0px !important',
                                        },
                                        '& .MuiFilledInput-root': {
                                          paddingTop: '8px !important',
                                          paddingBottom: '0px !important',
                                        },
                                      }}
                                    />
                                    <Typography
                                      variant="body2"
                                      color={'text.secondary'}
                                    >
                                      Enter each date range on a new line.
                                    </Typography>
                                  </Stack>
                                </>
                              )}
                            </Stack>
                          </CustomTabPanel>
                        </Scrollbar>
                      </Stack>
                    </Box>
                  </Grid>
                )}
              </>
            )}
          </Grid>
        </>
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
                sx={{ height: 'calc(100vh - 84px)', width: '100%' }}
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
