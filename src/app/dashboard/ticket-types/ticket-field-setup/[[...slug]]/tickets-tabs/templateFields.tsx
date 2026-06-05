import React, { useState, useEffect, useCallback } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import InputAdornment from '@mui/material/InputAdornment';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import Grid from '@mui/material/Unstable_Grid2';
import CardHeader from '@mui/material/CardHeader';
import Divider from '@mui/material/Divider';
import {
  faPlus,
  faTrash,
  faEdit,
  faCalendar,
  faList,
  faImage,
  faUser,
  faMapMarkerAlt,
  faClock,
  faInputNumeric,
  faMobileScreen,
  faGripDotsVertical,
  faEnvelope,
  faEllipsisVertical,
  faClone,
  faTimes,
  faCheck,
  faMemoCircleInfo,
  faServer,
  faArrowRight,
  faLock,
  faMagnifyingGlass,
} from '@fortawesome/pro-regular-svg-icons';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-light-svg-icons';
import { SvgIcon, Switch, Tooltip, Menu, CardContent } from '@mui/material';
import { useRouter } from 'next/navigation';
import { paths } from 'src/paths';
import { useUI } from '@/hooks/use-ui';
import { ConfigFooterBar } from '../components/ConfigFooterBar';
import { SeverityPill } from 'src/components/severity-pill';

interface Field {
  id: number;
  label: string;
  type: string;
  required: boolean;
  showInSummary: boolean;
  dropdownOptions?: string[];
}

interface Section {
  id: number;
  name: string;
  fields: Field[];
  isSelected: boolean;
  isRepeatable: boolean;
  showInSummary: boolean;
}

const fieldTypes = [
  { value: 'alphanumeric', label: 'Text', icon: faEdit },
  { value: 'date', label: 'Date', icon: faCalendar },
  { value: 'time', label: 'Date-Time', icon: faClock },
  { value: 'dropdown', label: 'Dropdown', icon: faList },
  { value: 'image', label: 'Image', icon: faImage },
  { value: 'user', label: 'User picker', icon: faUser },
  { value: 'location', label: 'Location', icon: faMapMarkerAlt },
  { value: 'number', label: 'WholeNumber', icon: faInputNumeric },
  { value: 'email', label: 'Email', icon: faEnvelope },
  { value: 'phone', label: 'Phone Number', icon: faMobileScreen },
];

// Additional data structures from additionalFields.tsx
const coreFields = [
  { id: 0, label: 'ID', type: 'Text', required: true },
  { id: 1, label: 'Address', type: 'Text', required: false },
  { id: 2, label: 'Latitude', type: 'Decimal', required: true },
  { id: 3, label: 'Longitude', type: 'Decimal', required: true },
];

const initialChipViews = [
  { id: 1, label: 'Preventive Maintenance', value: 'default', isNotSaved: true, isDefault: true },
  { id: 2, label: 'Corrective Maintenance', value: 'monopole', isNotSaved: true, isDefault: false },
];

const initialSections: Section[] = [
  {
    id: 1,
    name: 'Equipment Details',
    isSelected: true,
    isRepeatable: false,
    showInSummary: true,
    fields: [
      {
        id: 1,
        label: 'Installation Date',
        type: 'date',
        required: true,
        showInSummary: false,
      },
      {
        id: 2,
        label: 'Equipment Type',
        type: 'dropdown',
        required: true,
        showInSummary: false,
        dropdownOptions: ['Antenna', 'Transmitter', 'Receiver', 'Power Supply'],
      },
    ],
  },

  {
    id: 2,
    name: 'Section 1',
    isSelected: false,
    isRepeatable: true,
    showInSummary: false,
    fields: [
      {
        id: 1,
        label: 'Field 1',
        type: 'date',
        required: true,
        showInSummary: false,
      },
    ],
  },
];

export const TemplateFields = () => {
  const [isCustomFieldsExpanded, setIsCustomFieldsExpanded] = useState(true);
  const { showSnackbar } = useUI();
  const [sections, setSections] = useState<Section[]>(initialSections);
  const [selectedSection, setSelectedSection] = useState<number>(1);
  const [showAddSectionForm, setShowAddSectionForm] = useState(false);
  const [openAddField, setOpenAddField] = useState(false);
  const [openEditField, setOpenEditField] = useState(false);
  const [editingCustomFieldId, setEditingCustomFieldId] = useState<number | null>(null);
  const [newSectionName, setNewSectionName] = useState('');
  const [newSectionRepeatable, setNewSectionRepeatable] = useState(false);
  const [newSectionShowInSummary, setNewSectionShowInSummary] = useState(false);
  const [hideEmptyState, setHideEmptyState] = useState(true);
  const [newField, setNewField] = useState({
    label: '',
    type: 'alphanumeric',
    required: false,
    showInSummary: false,
    dropdownOptions: [] as string[],
  });
  const [editCustomField, setEditCustomField] = useState({
    label: '',
    type: 'alphanumeric',
    required: false,
    showInSummary: false,
    dropdownOptions: [] as string[],
  });
  const [newDropdownOption, setNewDropdownOption] = useState('');
  const [editDropdownOption, setEditDropdownOption] = useState('');
  const [editingSectionId, setEditingSectionId] = useState<number | null>(null);
  const [editSectionName, setEditSectionName] = useState('');
  const [editSectionRepeatable, setEditSectionRepeatable] = useState(false);
  const [editSectionShowInSummary, setEditSectionShowInSummary] = useState(false);
  const [sectionMenuAnchor, setSectionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedSectionForMenu, setSelectedSectionForMenu] = useState<number | null>(null);
  const [fieldMenuAnchor, setFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedFieldForMenu, setSelectedFieldForMenu] = useState<number | null>(null);
  const [dropdownOptionMenuAnchor, setDropdownOptionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedDropdownOptionForMenu, setSelectedDropdownOptionForMenu] = useState<{
    index: number;
    isEdit: boolean;
  } | null>(null);
  const [editingDropdownOptionIndex, setEditingDropdownOptionIndex] = useState<number | null>(null);
  const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState('');
  const [draggedDropdownOptionIndex, setDraggedDropdownOptionIndex] = useState<number | null>(null);
  const [dragOverDropdownOptionIndex, setDragOverDropdownOptionIndex] = useState<number | null>(null);
  const [openTooltipSectionId, setOpenTooltipSectionId] = useState<number | null>(null);
  const [openTooltipRightPanelId, setOpenTooltipRightPanelId] = useState<number | null>(null);
  const [openTooltipFieldId, setOpenTooltipFieldId] = useState<number | null>(null);
  const router = useRouter();

  const [chipViews, setChipViews] = useState(initialChipViews);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [editingChip, setEditingChip] = useState<any>(null);
  const [editingChipName, setEditingChipName] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newChipName, setNewChipName] = useState('');
  const [nextChipId, setNextChipId] = useState(4);
  const [editingChipId, setEditingChipId] = useState<number | null>(null);

  // Additional state variables from additionalFields.tsx
  const [searchValue, setSearchValue] = useState<string>('');
  const [isCoreFieldsExpanded, setIsCoreFieldsExpanded] = useState(false);
  const [isAdditionalFieldsExpanded, setIsAdditionalFieldsExpanded] = useState(false);
  const [selectedChipView, setSelectedChipView] = useState<string>('default');
  const [editingFieldIdForDrawer, setEditingFieldIdForDrawer] = useState<number | null>(null);

  // Check sections length on mount and when sections change
  useEffect(() => {
    handleCheckSectionsLength();
  }, [sections]);

  // Drag and drop state
  const [draggedSectionId, setDraggedSectionId] = useState<number | null>(null);
  const [draggedFieldId, setDraggedFieldId] = useState<number | null>(null);
  const [dragOverSectionId, setDragOverSectionId] = useState<number | null>(null);
  const [dragOverFieldId, setDragOverFieldId] = useState<number | null>(null);

  const handleAddDropdownOption = (isEdit: boolean = false) => {
    const option = isEdit ? editDropdownOption : newDropdownOption;
    if (option.trim()) {
      if (isEdit) {
        setEditCustomField({
          ...editCustomField,
          dropdownOptions: [...editCustomField.dropdownOptions, option.trim()],
        });
        setEditDropdownOption('');
      } else {
        setNewField({
          ...newField,
          dropdownOptions: [...newField.dropdownOptions, option.trim()],
        });
        setNewDropdownOption('');
      }
    }
  };

  const handleRemoveDropdownOption = (index: number, isEdit: boolean = false) => {
    if (isEdit) {
      setEditCustomField({
        ...editCustomField,
        dropdownOptions: editCustomField.dropdownOptions.filter((_, i) => i !== index),
      });
    } else {
      setNewField({
        ...newField,
        dropdownOptions: newField.dropdownOptions.filter((_, i) => i !== index),
      });
    }
  };

  const handleAddSection = () => {
    if (newSectionName.trim()) {
      const newSectionId = Math.max(...sections.map(s => s.id)) + 1;
      const newSection: Section = {
        id: newSectionId,
        name: newSectionName,
        isSelected: true,
        isRepeatable: newSectionRepeatable,
        showInSummary: newSectionShowInSummary,
        fields: [],
      };

      // Update all existing sections to be unselected and add the new section
      const updatedSections = sections.map(section => ({ ...section, isSelected: false }));
      setSections([...updatedSections, newSection]);
      setSelectedSection(newSectionId);

      setNewSectionName('');
      setNewSectionRepeatable(false);
      setNewSectionShowInSummary(false);
      setShowAddSectionForm(false);
    }
  };

  const handleDeleteSection = (sectionId: number) => {
    setSections(sections.filter(s => s.id !== sectionId));
    if (selectedSection === sectionId) {
      setSelectedSection(sections.length > 1 ? sections[0].id : 0);
    }
  };

  const handleCheckSectionsLength = () => {
    if (sections.length === 0) {
      setHideEmptyState(false);
    } else {
      setHideEmptyState(true);
    }
  };

  const handleSelectSection = (sectionId: number) => {
    setSections(sections.map(s => ({ ...s, isSelected: s.id === sectionId })));
    setSelectedSection(sectionId);
  };

  const handleAddField = () => {
    if (newField.label.trim()) {
      const updatedSections = sections.map(section => {
        if (section.id === selectedSection) {
          const newFieldObj: Field = {
            id: Math.max(...section.fields.map(f => f.id), 0) + 1,
            ...newField,
          };
          return { ...section, fields: [...section.fields, newFieldObj] };
        }
        return section;
      });
      setSections(updatedSections);
      setNewField({
        label: '',
        type: 'alphanumeric',
        required: false,
        showInSummary: false,
        dropdownOptions: [],
      });
      setNewDropdownOption('');
      setOpenAddField(false);
    }
  };

  const handleDeleteField = (fieldId: number) => {
    const updatedSections = sections.map(section => {
      if (section.id === selectedSection) {
        return { ...section, fields: section.fields.filter(f => f.id !== fieldId) };
      }
      return section;
    });
    setSections(updatedSections);
  };

  const handleEditCustomField = (fieldId: number) => {
    const currentSection = sections.find(s => s.id === selectedSection);
    const field = currentSection?.fields.find(f => f.id === fieldId);
    if (field) {
      setEditCustomField({
        label: field.label,
        type: field.type,
        required: field.required,
        showInSummary: field.showInSummary,
        dropdownOptions: field.dropdownOptions || [],
      });
      setEditingCustomFieldId(fieldId);
      setOpenEditField(true);
    }
  };

  const handleUpdateCustomField = () => {
    if (editCustomField.label.trim() && editingCustomFieldId) {
      const updatedSections = sections.map(section => {
        if (section.id === selectedSection) {
          return {
            ...section,
            fields: section.fields.map(f => (f.id === editingCustomFieldId ? { ...f, ...editCustomField } : f)),
          };
        }
        return section;
      });
      setSections(updatedSections);
      setOpenEditField(false);
      setEditingCustomFieldId(null);
      setEditCustomField({
        label: '',
        type: 'alphanumeric',
        required: false,
        showInSummary: false,
        dropdownOptions: [],
      });
      setEditDropdownOption('');
    }
  };

  const handleEditSection = (sectionId: number) => {
    const section = sections.find(s => s.id === sectionId);
    if (section) {
      setEditSectionName(section.name);
      setEditSectionRepeatable(section.isRepeatable);
      setEditSectionShowInSummary(section.showInSummary);
      setEditingSectionId(sectionId);
    }
  };

  const handleUpdateSection = () => {
    if (editSectionName.trim() && editingSectionId) {
      const updatedSections = sections.map(section =>
        section.id === editingSectionId
          ? {
              ...section,
              name: editSectionName,
              isRepeatable: editSectionRepeatable,
              showInSummary: editSectionShowInSummary,
            }
          : section
      );
      setSections(updatedSections);
      setEditingSectionId(null);
      setEditSectionName('');
      setEditSectionRepeatable(false);
      setEditSectionShowInSummary(false);
    }
  };

  const handleCancelEditSection = () => {
    setEditingSectionId(null);
    setEditSectionName('');
    setEditSectionRepeatable(false);
    setEditSectionShowInSummary(false);
  };

  const handleSectionMenuOpen = (event: React.MouseEvent<HTMLElement>, sectionId: number) => {
    event.stopPropagation();
    setSectionMenuAnchor(event.currentTarget);
    setSelectedSectionForMenu(sectionId);
  };

  const handleSectionMenuClose = () => {
    setSectionMenuAnchor(null);
    setSelectedSectionForMenu(null);
  };

  const handleSectionMenuEdit = () => {
    if (selectedSectionForMenu) {
      handleEditSection(selectedSectionForMenu);
    }
    handleSectionMenuClose();
  };

  const handleSectionMenuDelete = () => {
    if (selectedSectionForMenu) {
      handleDeleteSection(selectedSectionForMenu);
    }
    handleSectionMenuClose();
  };

  const handleFieldMenuOpen = (event: React.MouseEvent<HTMLElement>, fieldId: number) => {
    event.stopPropagation();
    setFieldMenuAnchor(event.currentTarget);
    setSelectedFieldForMenu(fieldId);
  };

  const handleFieldMenuClose = () => {
    setFieldMenuAnchor(null);
    setSelectedFieldForMenu(null);
  };

  const handleFieldMenuEdit = () => {
    if (selectedFieldForMenu) {
      handleEditCustomField(selectedFieldForMenu);
    }
    handleFieldMenuClose();
  };

  const handleFieldMenuDelete = () => {
    if (selectedFieldForMenu) {
      handleDeleteField(selectedFieldForMenu);
    }
    handleFieldMenuClose();
  };

  const handleCloneSection = () => {
    if (selectedSectionForMenu) {
      const sectionToClone = sections.find(s => s.id === selectedSectionForMenu);
      if (sectionToClone) {
        const newSectionId = Math.max(...sections.map(s => s.id)) + 1;
        const clonedSection: Section = {
          ...sectionToClone,
          id: newSectionId,
          name: `${sectionToClone.name} (Copy)`,
          isSelected: true,
          fields: sectionToClone.fields.map(field => ({
            ...field,
            id: Math.max(...sectionToClone.fields.map(f => f.id), 0) + field.id,
          })),
        };

        // Update all existing sections to be unselected and add the cloned section
        const updatedSections = sections.map(section => ({ ...section, isSelected: false }));
        setSections([...updatedSections, clonedSection]);
        setSelectedSection(newSectionId);
      }
    }
    handleSectionMenuClose();
  };

  const handleCloneField = () => {
    if (selectedFieldForMenu) {
      const currentSection = sections.find(s => s.id === selectedSection);
      const fieldToClone = currentSection?.fields.find(f => f.id === selectedFieldForMenu);

      if (currentSection && fieldToClone) {
        const newFieldId = Math.max(...currentSection.fields.map(f => f.id), 0) + 1;
        const clonedField: Field = {
          ...fieldToClone,
          id: newFieldId,
          label: `${fieldToClone.label} (Copy)`,
        };

        const updatedSections = sections.map(section => {
          if (section.id === selectedSection) {
            return { ...section, fields: [...section.fields, clonedField] };
          }
          return section;
        });
        setSections(updatedSections);
      }
    }
    handleFieldMenuClose();
  };

  const handleDropdownOptionMenuOpen = (event: React.MouseEvent<HTMLElement>, index: number, isEdit: boolean) => {
    event.stopPropagation();
    setDropdownOptionMenuAnchor(event.currentTarget);
    setSelectedDropdownOptionForMenu({ index, isEdit });
  };

  const handleDropdownOptionMenuClose = () => {
    setDropdownOptionMenuAnchor(null);
    setSelectedDropdownOptionForMenu(null);
  };

  const handleEditDropdownOption = () => {
    if (selectedDropdownOptionForMenu) {
      const { index, isEdit } = selectedDropdownOptionForMenu;
      const currentOptions = isEdit ? editCustomField.dropdownOptions : newField.dropdownOptions;
      setEditingDropdownOptionIndex(index);
      setEditingDropdownOptionValue(currentOptions[index]);
    }
    handleDropdownOptionMenuClose();
  };

  const handleUpdateDropdownOption = () => {
    if (editingDropdownOptionIndex !== null) {
      const index = editingDropdownOptionIndex;
      // Determine if we're in edit mode by checking if we're in the edit field drawer
      const isEdit = openEditField;

      if (isEdit) {
        const updatedOptions = [...editCustomField.dropdownOptions];
        updatedOptions[index] = editingDropdownOptionValue;
        setEditCustomField({ ...editCustomField, dropdownOptions: updatedOptions });
      } else {
        const updatedOptions = [...newField.dropdownOptions];
        updatedOptions[index] = editingDropdownOptionValue;
        setNewField({ ...newField, dropdownOptions: updatedOptions });
      }
      setEditingDropdownOptionIndex(null);
      setEditingDropdownOptionValue('');
    }
  };

  const handleCancelEditDropdownOption = () => {
    setEditingDropdownOptionIndex(null);
    setEditingDropdownOptionValue('');
  };

  const handleDeleteDropdownOptionFromMenu = () => {
    if (selectedDropdownOptionForMenu) {
      const { index, isEdit } = selectedDropdownOptionForMenu;
      handleRemoveDropdownOption(index, isEdit);
    }
    handleDropdownOptionMenuClose();
  };

  // Drag and drop handlers for dropdown options
  const handleDropdownOptionDragStart = (e: React.DragEvent, index: number) => {
    setDraggedDropdownOptionIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `dropdown-option-${index}`);
  };

  const handleDropdownOptionDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverDropdownOptionIndex(index);
  };

  const handleDropdownOptionDragLeave = () => {
    setDragOverDropdownOptionIndex(null);
  };

  const handleDropdownOptionDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    const draggedIndex = draggedDropdownOptionIndex;

    if (draggedIndex !== null && draggedIndex !== targetIndex) {
      const isEdit = openEditField;
      const currentOptions = isEdit ? editCustomField.dropdownOptions : newField.dropdownOptions;

      if (draggedIndex < currentOptions.length && targetIndex < currentOptions.length) {
        const newOptions = [...currentOptions];
        const [draggedOption] = newOptions.splice(draggedIndex, 1);
        newOptions.splice(targetIndex, 0, draggedOption);

        if (isEdit) {
          setEditCustomField({ ...editCustomField, dropdownOptions: newOptions });
        } else {
          setNewField({ ...newField, dropdownOptions: newOptions });
        }
      }
    }

    setDraggedDropdownOptionIndex(null);
    setDragOverDropdownOptionIndex(null);
  };

  // Drag and drop handlers for sections
  const handleSectionDragStart = (e: React.DragEvent, sectionId: number) => {
    setDraggedSectionId(sectionId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `section-${sectionId}`);
  };

  const handleSectionDragOver = (e: React.DragEvent, sectionId: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverSectionId(sectionId);
  };

  const handleSectionDragLeave = () => {
    setDragOverSectionId(null);
  };

  const handleSectionDrop = (e: React.DragEvent, targetSectionId: number) => {
    e.preventDefault();
    const draggedId = draggedSectionId;

    if (draggedId && draggedId !== targetSectionId) {
      const draggedIndex = sections.findIndex(s => s.id === draggedId);
      const targetIndex = sections.findIndex(s => s.id === targetSectionId);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        const newSections = [...sections];
        const [draggedSection] = newSections.splice(draggedIndex, 1);
        newSections.splice(targetIndex, 0, draggedSection);
        setSections(newSections);
      }
    }

    setDraggedSectionId(null);
    setDragOverSectionId(null);
  };

  // Drag and drop handlers for fields
  const handleFieldDragStart = (e: React.DragEvent, fieldId: number) => {
    setDraggedFieldId(fieldId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `field-${fieldId}`);
  };

  const handleFieldDragOver = (e: React.DragEvent, fieldId: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverFieldId(fieldId);
  };

  const handleFieldDragLeave = () => {
    setDragOverFieldId(null);
  };

  const handleFieldDrop = (e: React.DragEvent, targetFieldId: number) => {
    e.preventDefault();
    const draggedId = draggedFieldId;

    if (draggedId && draggedId !== targetFieldId) {
      const currentSection = sections.find(s => s.id === selectedSection);
      if (currentSection) {
        const draggedIndex = currentSection.fields.findIndex(f => f.id === draggedId);
        const targetIndex = currentSection.fields.findIndex(f => f.id === targetFieldId);

        if (draggedIndex !== -1 && targetIndex !== -1) {
          const updatedSections = sections.map(section => {
            if (section.id === selectedSection) {
              const newFields = [...section.fields];
              const [draggedField] = newFields.splice(draggedIndex, 1);
              newFields.splice(targetIndex, 0, draggedField);
              return { ...section, fields: newFields };
            }
            return section;
          });
          setSections(updatedSections);
        }
      }
    }

    setDraggedFieldId(null);
    setDragOverFieldId(null);
  };

  const handleOpenTooltip = (sectionId: number, text: string, maxLength: number) => {
    if (text.length > maxLength) {
      setOpenTooltipSectionId(sectionId);
    }
  };

  const handleCloseTooltip = () => {
    setOpenTooltipSectionId(null);
  };

  const handleOpenTooltipRightPanel = (sectionId: number, text: string, maxLength: number) => {
    if (text.length > maxLength) {
      setOpenTooltipRightPanelId(sectionId);
    }
  };

  const handleCloseTooltipRightPanel = () => {
    setOpenTooltipRightPanelId(null);
  };

  const handleOpenTooltipField = (fieldId: number, text: string, maxLength: number) => {
    if (text.length > maxLength) {
      setOpenTooltipFieldId(fieldId);
    }
  };

  const handleCloseTooltipField = () => {
    setOpenTooltipFieldId(null);
  };

  // Additional handlers from additionalFields.tsx
  const handleChipViewChange = useCallback((value: string): void => {
    setSelectedChipView(value);
  }, []);

  const handleMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>, chip: any): void => {
    setAnchorEl(event.currentTarget);
    setEditingChip(chip);
  }, []);

  const handleMenuClose = useCallback((): void => {
    setAnchorEl(null);
    // Only reset states if we're not in edit mode
    if (!editingChipName && editingChipId === null) {
      setEditingChip(null);
    }
  }, [editingChipName, editingChipId]);

  const handleEditChip = useCallback((): void => {
    if (editingChip) {
      console.log('Editing chip:', editingChip);
      setEditingChipName(editingChip.label);
      setEditingChipId(editingChip.id);
      setAnchorEl(null);
    }
  }, [editingChip]);

  const handleDeleteChip = useCallback((): void => {
    if (editingChip) {
      setChipViews(prev => prev.filter(chip => chip.id !== editingChip.id));
      if (selectedChipView === editingChip.value) {
        setSelectedChipView(chipViews[0]?.value || '');
      }
    }
    handleMenuClose();
  }, [editingChip, selectedChipView, chipViews]);

  const handleAddNewChip = useCallback((): void => {
    setNewChipName('');
    setIsAddingNew(true);
  }, []);

  const handleSaveEdit = useCallback((): void => {
    if (editingChipId !== null) {
      setChipViews(prev =>
        prev.map(chip =>
          chip.id === editingChipId
            ? {
                ...chip,
                label: editingChipName,
                value: editingChipName.toLowerCase().replace(/\s+/g, '-'),
              }
            : chip
        )
      );
      setEditingChipId(null);
      setEditingChipName('');
      setEditingChip(null);
      setAnchorEl(null);
    }
  }, [editingChipId, editingChipName]);

  const handleSaveNew = useCallback((): void => {
    if (newChipName.trim()) {
      const newChip = {
        id: nextChipId,
        label: newChipName,
        value: newChipName.toLowerCase().replace(/\s+/g, '-'),
        isNotSaved: false,
        isDefault: false,
      };
      setChipViews(prev => [...prev, newChip]);
      setNextChipId(prev => prev + 1);
      setNewChipName('');
      setIsAddingNew(false);
    }
  }, [newChipName, nextChipId]);

  const handleCancelEdit = useCallback((): void => {
    setEditingChipId(null);
    setEditingChipName('');
    setEditingChip(null);
    setAnchorEl(null);
  }, []);

  const handleCancelNew = useCallback((): void => {
    setNewChipName('');
    setIsAddingNew(false);
  }, []);

  const currentSection = sections.find(s => s.id === selectedSection);

  return (
    <>
      {/* Chip-style switch buttons */}
      <Grid container spacing={0} mt={'0 !important'}>
        <Grid xl={12} md={12}>
          <Stack direction='row' spacing={2} alignItems='center'>
            {/* <Box
              component="form"
              sx={{ py: 2 }}
            >
              <TextField
                placeholder="Search"
                variant="outlined"
                size="small"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                sx={{
                  width: '100%',
                  borderRadius: '8px',
                  maxWidth: '300px',
                  backgroundColor: 'common.white',
                  '& .MuiInputBase-input': {
                    py: 1.375,
                  },
                  '&.MuiFormControl-root': {
                    pb: 0,
                  },
                }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <FontAwesomeIcon
                        icon={faMagnifyingGlass}
                        color="palette.neutral[500]"
                      />
                    </InputAdornment>
                  ),
                  endAdornment: searchValue && (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setSearchValue('')}
                        size="small"
                        sx={{ p: 0.5 }}
                      >
                        <FontAwesomeIcon
                          icon={faTimes}
                          color="palette.neutral[500]"
                          size="sm"
                        />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />
            </Box> */}
            <Box
              sx={{
                mt: '0 !important',
                py: 2,
                '&:hover': { '.menu-button': { opacity: 1 } },
              }}
            >
              <Stack direction='row' spacing={0} alignItems='center'>
                {chipViews.map(view => (
                  <Box
                    key={view.value}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      /* '&:hover': { '.menu-button': { opacity: 1 } }, */
                    }}
                  >
                    {editingChipId === view.id ? (
                      // Inline editing mode
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <TextField
                          value={editingChipName}
                          onChange={e => setEditingChipName(e.target.value)}
                          variant='outlined'
                          size='small'
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: '20px',
                              height: '36px',
                              backgroundColor: 'white',
                              borderColor: 'grey.300',
                            },
                          }}
                          autoFocus
                        />
                        <IconButton size='small' onClick={handleSaveEdit} sx={{ color: 'success.main' }}>
                          <FontAwesomeIcon icon={faCheck} fontSize={16} />
                        </IconButton>
                        <IconButton size='small' onClick={handleCancelEdit} sx={{ color: 'error.main' }}>
                          <FontAwesomeIcon icon={faTimes} fontSize={16} />
                        </IconButton>
                      </Box>
                    ) : (
                      // Normal chip display
                      <>
                        <Chip
                          label={view.label}
                          size='small'
                          onClick={() => handleChipViewChange(view.value)}
                          variant={selectedChipView === view.value ? 'filled' : 'outlined'}
                          onDelete={view.isNotSaved ? () => console.log('delete') : undefined}
                          deleteIcon={
                            <Tooltip placement='top-start' title={'Unsaved changes'}>
                              <DriveFileRenameOutlineIcon />
                            </Tooltip>
                          }
                          icon={
                            view.isDefault ? (
                              <>
                                <Tooltip placement='top-start' title={'Default category'}>
                                  <HomeOutlined />
                                </Tooltip>
                              </>
                            ) : undefined
                          }
                          sx={{
                            backgroundColor: selectedChipView === view.value ? 'primary.main' : 'transparent',
                            color: selectedChipView === view.value ? 'white' : 'text.secondary',
                            '& .MuiSvgIcon-root': {
                              color: selectedChipView === view.value ? 'common.white' : 'grey.500',
                              fontSize: '18px',
                              '&.MuiChip-deleteIcon': {
                                color: selectedChipView === view.value ? 'common.white' : 'grey.500',
                                mx: 0,
                              },
                            },
                            borderColor: selectedChipView === view.value ? 'primary.main' : 'grey.300',
                            '&:hover': {
                              backgroundColor: selectedChipView === view.value ? 'primary.dark' : 'grey.100',
                            },
                            '& .MuiChip-deleteIcon': {
                              '&:hover': {
                                color: selectedChipView === view.value ? 'common.white' : 'grey.500',
                              },
                            },
                            fontWeight: selectedChipView === view.value ? 600 : 400,
                            borderRadius: '20px',
                            px: 2,
                            py: 1,
                            height: '36px',
                            textTransform: 'uppercase',
                          }}
                        />

                        <IconButton
                          size='small'
                          onClick={e => handleMenuOpen(e, view)}
                          className='menu-button'
                          sx={{
                            width: '24px',
                            height: '24px',
                            color: 'grey.500',
                            opacity: 0,
                            mx: 0.5,
                            transition: 'opacity 0.3s ease-in-out',
                            '&:hover': {
                              color: 'primary.main',
                              backgroundColor: 'primary.50',
                            },
                          }}
                        >
                          <MoreVertIcon fontSize='small' />
                        </IconButton>
                      </>
                    )}
                  </Box>
                ))}
                {isAddingNew ? (
                  // Inline add new chip mode
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <TextField
                      value={newChipName}
                      onChange={e => setNewChipName(e.target.value)}
                      variant='outlined'
                      size='small'
                      placeholder='Enter category name'
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '20px',
                          height: '36px',
                          backgroundColor: 'white',
                          borderColor: 'grey.300',
                        },
                      }}
                      autoFocus
                    />
                    <IconButton size='small' onClick={handleSaveNew} disabled={!newChipName.trim()} sx={{ color: 'success.main' }}>
                      <FontAwesomeIcon icon={faCheck} fontSize={16} />
                    </IconButton>
                    <IconButton size='small' onClick={handleCancelNew} sx={{ color: 'error.main' }}>
                      <FontAwesomeIcon icon={faTimes} fontSize={16} />
                    </IconButton>
                  </Box>
                ) : (
                  // Add new chip button
                  <IconButton
                    sx={{
                      border: '2px dashed',
                      borderColor: 'grey.300',
                      borderRadius: '8px',
                      width: '36px',
                      height: '36px',
                      color: 'grey.500',
                      '&:hover': {
                        borderColor: 'primary.main',
                        color: 'primary.main',
                        backgroundColor: 'primary.50',
                      },
                    }}
                    onClick={handleAddNewChip}
                  >
                    <AddIcon />
                  </IconButton>
                )}
              </Stack>
            </Box>
          </Stack>
        </Grid>
      </Grid>
      <Scrollbar sx={{ height: 'calc(100dvh - 310px)', marginTop: '0 !important', overflowX: 'hidden' }} autoHide={true}>
        <Grid container spacing={2} rowSpacing={2}>
          <Grid
            xl={12}
            md={12}
            sx={{
              margin: '0 auto',
            }}
          >
            <Card>
              <CardHeader
                sx={{
                  padding: 3,
                  '& .MuiCardHeader-action': {
                    margin: 0,
                    alignSelf: 'center',
                  },
                }}
                action={
                  <IconButton sx={{ color: 'text.secondary' }} size='small' onClick={() => setIsCustomFieldsExpanded(!isCustomFieldsExpanded)}>
                    <SvgIcon sx={{ fontSize: '16px' }}>
                      <FontAwesomeIcon icon={isCustomFieldsExpanded ? faChevronUp : faChevronDown} />
                    </SvgIcon>
                  </IconButton>
                }
                title='Custom Sections & Fields'
                subheader='Create custom sections and fields to organize your data effectively'
                titleTypographyProps={{
                  color: 'text.primary',
                  fontWeight: '600',
                  fontSize: '1.25rem',
                  variant: 'h6',
                }}
                subheaderTypographyProps={{
                  color: 'text.secondary',
                  variant: 'h6',
                }}
              ></CardHeader>
              {isCustomFieldsExpanded && <Divider />}

              {isCustomFieldsExpanded && (
                <CardContent sx={{ padding: '24px !important' }}>
                  <Stack direction='row' gap={2}>
                    {sections.length > 0 || hideEmptyState ? (
                      <>
                        <Stack width={'30%'}>
                          <Card sx={{ p: 2, height: 'fit-content' }}>
                            <Stack spacing={2}>
                              <Stack direction='row' spacing={1} alignItems='center' justifyContent='space-between'>
                                <Typography
                                  variant='h6'
                                  sx={{
                                    fontWeight: 600,
                                    fontSize: '1.125rem',
                                  }}
                                >
                                  Sections
                                </Typography>
                                <Button
                                  variant='contained'
                                  startIcon={<FontAwesomeIcon icon={faPlus} />}
                                  onClick={() => setShowAddSectionForm(true)}
                                  sx={{ alignSelf: 'flex-start' }}
                                >
                                  Add Section
                                </Button>
                              </Stack>
                              {showAddSectionForm && (
                                <Card sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                                  <Stack spacing={2}>
                                    <TextField
                                      placeholder='Enter section name'
                                      label='Section Name'
                                      required
                                      value={newSectionName}
                                      onChange={e => setNewSectionName(e.target.value)}
                                      inputProps={{ maxLength: 70 }}
                                    />
                                    <Typography variant='caption' color='text.secondary'>
                                      {newSectionName.length}/70 characters
                                    </Typography>
                                    <Tooltip title='Enables adding more than one instance of this section when filling the form.'>
                                      <FormControlLabel
                                        control={<Checkbox checked={newSectionRepeatable} onChange={e => setNewSectionRepeatable(e.target.checked)} />}
                                        label='Repeatable section'
                                      />
                                    </Tooltip>
                                    {/* <Tooltip title="Enable this to display the section on the Location Summary view.">
                                      <FormControlLabel
                                        control={
                                          <Switch
                                            checked={newSectionShowInSummary}
                                            onChange={(e) =>
                                              setNewSectionShowInSummary(e.target.checked)
                                            }
                                          />
                                        }
                                        label="Show in Summary"
                                      />
                                    </Tooltip> */}
                                    <Stack direction='row' spacing={1}>
                                      <Button
                                        variant='outlined'
                                        onClick={() => {
                                          setShowAddSectionForm(false);
                                          setNewSectionName('');
                                          setNewSectionRepeatable(false);
                                          setNewSectionShowInSummary(false);
                                          // Check if we should show empty state after canceling
                                          handleCheckSectionsLength();
                                        }}
                                      >
                                        Cancel
                                      </Button>
                                      <Button variant='contained' onClick={handleAddSection} disabled={!newSectionName.trim()}>
                                        Add
                                      </Button>
                                    </Stack>
                                  </Stack>
                                </Card>
                              )}
                              <Stack spacing={1}>
                                {sections.map(section => (
                                  <div key={section.id}>
                                    {editingSectionId === section.id ? (
                                      <Card sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                                        <Stack spacing={2}>
                                          <TextField
                                            placeholder='Enter section name'
                                            label='Section Name'
                                            required
                                            value={editSectionName}
                                            onChange={e => setEditSectionName(e.target.value)}
                                            inputProps={{ maxLength: 70 }}
                                          />
                                          <Typography variant='caption' color='text.secondary'>
                                            {editSectionName.length}/70 characters
                                          </Typography>
                                          <Tooltip title='Enables adding more than one instance of this section when filling the form.'>
                                            <FormControlLabel
                                              control={<Checkbox checked={editSectionRepeatable} onChange={e => setEditSectionRepeatable(e.target.checked)} />}
                                              label='Repeatable section'
                                            />
                                          </Tooltip>
                                          {/* <Tooltip title="Enable this to display the section on the Location Summary view.">
                                            <FormControlLabel
                                              control={
                                                <Switch
                                                  checked={editSectionShowInSummary}
                                                  onChange={(e) =>
                                                    setEditSectionShowInSummary(e.target.checked)
                                                  }
                                                />
                                              }
                                              label="Show in Summary"
                                            />
                                          </Tooltip> */}
                                          <Stack direction='row' spacing={1}>
                                            <Button variant='outlined' onClick={handleCancelEditSection}>
                                              Cancel
                                            </Button>
                                            <Button variant='contained' onClick={handleUpdateSection} disabled={!editSectionName.trim()}>
                                              Update
                                            </Button>
                                          </Stack>
                                        </Stack>
                                      </Card>
                                    ) : (
                                      <Card
                                        onDragOver={e => handleSectionDragOver(e, section.id)}
                                        onDragLeave={handleSectionDragLeave}
                                        onDrop={e => handleSectionDrop(e, section.id)}
                                        sx={{
                                          p: 2,
                                          border: section.isSelected ? '2px solid' : '1px solid',
                                          borderColor: section.isSelected ? 'primary.main' : 'divider',
                                          backgroundColor: section.isSelected ? 'primary.50' : 'background.paper',
                                          opacity: draggedSectionId === section.id ? 0.5 : 1,
                                          transform: dragOverSectionId === section.id ? 'scale(1.02)' : 'scale(1)',
                                          transition: 'all 0.2s ease-in-out',
                                          '& .actions-container': {
                                            opacity: 0,
                                            transition: 'opacity 0.2s ease-in-out',
                                          },
                                          '&:hover': {
                                            backgroundColor: 'action.hover',
                                            '& .actions-container': {
                                              opacity: 1,
                                            },
                                          },
                                        }}
                                        onClick={() => handleSelectSection(section.id)}
                                      >
                                        <Stack direction='row' justifyContent='space-between' alignItems='center'>
                                          <Stack direction='row' alignItems='center' spacing={1} sx={{ width: '96%' }}>
                                            {sections.length > 1 && (
                                              <IconButton
                                                className='actions-container'
                                                size='small'
                                                draggable
                                                onDragStart={e => handleSectionDragStart(e, section.id)}
                                                sx={{
                                                  color: 'text.secondary',
                                                  cursor: 'grab',
                                                  '&:active': {
                                                    cursor: 'grabbing',
                                                  },
                                                }}
                                                onMouseDown={e => e.stopPropagation()}
                                                onClick={e => e.stopPropagation()}
                                              >
                                                <FontAwesomeIcon icon={faGripDotsVertical} />
                                              </IconButton>
                                            )}
                                            <Stack sx={{ width: '90%' }} spacing={1}>
                                              <Tooltip
                                                title={section.name}
                                                open={openTooltipSectionId === section.id}
                                                onOpen={() => handleOpenTooltip(section.id, section.name, 42)}
                                                onClose={handleCloseTooltip}
                                              >
                                                <Typography
                                                  variant='h6'
                                                  sx={{
                                                    maxWidth: '100%',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                  }}
                                                >
                                                  {section.name}
                                                </Typography>
                                              </Tooltip>
                                              <Stack direction='row' spacing={1} alignItems='center'>
                                                <Typography variant='body2' color='text.secondary'>
                                                  {section.fields.length} fields
                                                </Typography>
                                                {section.isRepeatable && (
                                                  <Chip
                                                    label='Repeatable'
                                                    size='small'
                                                    color='info'
                                                    variant='outlined'
                                                    sx={{ fontSize: '0.75rem', height: '20px' }}
                                                  />
                                                )}
                                                {/* {section.showInSummary && (
                                                  <Chip
                                                    label="Show in Summary"
                                                    size="small"
                                                    color="success"
                                                    variant="outlined"
                                                    sx={{ fontSize: '0.75rem', height: '20px' }}
                                                  />
                                                )} */}
                                              </Stack>
                                            </Stack>
                                          </Stack>
                                          <IconButton
                                            size='small'
                                            className='actions-container'
                                            onClick={e => handleSectionMenuOpen(e, section.id)}
                                            sx={{ color: 'text.secondary' }}
                                          >
                                            <FontAwesomeIcon icon={faEllipsisVertical} />
                                          </IconButton>
                                        </Stack>
                                      </Card>
                                    )}
                                  </div>
                                ))}
                              </Stack>
                            </Stack>
                          </Card>
                        </Stack>
                        <Stack width={'70%'}>
                          {currentSection ? (
                            <Card sx={{ p: 3 }}>
                              <Stack spacing={3}>
                                <Stack direction='row' justifyContent='space-between' alignItems='center'>
                                  <Stack sx={{ width: 'calc(100% - 140px)' }}>
                                    <Tooltip
                                      title={currentSection.name}
                                      open={openTooltipRightPanelId === currentSection.id}
                                      onOpen={() => handleOpenTooltipRightPanel(currentSection.id, currentSection.name, 100)}
                                      onClose={handleCloseTooltipRightPanel}
                                    >
                                      <Typography
                                        variant='h6'
                                        sx={{
                                          fontWeight: 600,
                                          fontSize: '1.125rem',
                                          width: '100%',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          whiteSpace: 'nowrap',
                                        }}
                                      >
                                        {currentSection.name}
                                      </Typography>
                                    </Tooltip>
                                  </Stack>
                                  <Button variant='contained' startIcon={<FontAwesomeIcon icon={faPlus} />} onClick={() => setOpenAddField(true)}>
                                    Add Field
                                  </Button>
                                </Stack>

                                <Stack spacing={2}>
                                  {currentSection.fields.map(field => (
                                    <Card
                                      key={field.id}
                                      onDragOver={currentSection.fields.length > 1 ? e => handleFieldDragOver(e, field.id) : undefined}
                                      onDragLeave={currentSection.fields.length > 1 ? handleFieldDragLeave : undefined}
                                      onDrop={currentSection.fields.length > 1 ? e => handleFieldDrop(e, field.id) : undefined}
                                      sx={{
                                        p: 2,
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        opacity: currentSection.fields.length > 1 && draggedFieldId === field.id ? 0.5 : 1,
                                        transform: currentSection.fields.length > 1 && dragOverFieldId === field.id ? 'scale(1.02)' : 'scale(1)',
                                        transition: currentSection.fields.length > 1 ? 'all 0.2s ease-in-out' : 'none',
                                        '& .actions-container': {
                                          opacity: 0,
                                          transition: 'opacity 0.2s ease-in-out',
                                        },
                                        '&:hover': {
                                          '& .actions-container': {
                                            opacity: 1,
                                          },
                                        },
                                      }}
                                    >
                                      <Stack direction='row' justifyContent='space-between' alignItems='center'>
                                        <Stack spacing={1} direction='row' alignItems='center' sx={{ flex: 1, maxWidth: '98%' }}>
                                          {currentSection.fields.length > 1 && (
                                            <IconButton
                                              className='actions-container'
                                              size='small'
                                              draggable
                                              onDragStart={e => handleFieldDragStart(e, field.id)}
                                              sx={{
                                                color: 'text.secondary',
                                                cursor: 'grab',
                                                '&:active': {
                                                  cursor: 'grabbing',
                                                },
                                              }}
                                              onMouseDown={e => e.stopPropagation()}
                                              onClick={e => e.stopPropagation()}
                                            >
                                              <FontAwesomeIcon icon={faGripDotsVertical} />
                                            </IconButton>
                                          )}
                                          <Stack mt={'0 !important'} sx={{ width: '100%' }} spacing={1}>
                                            <Stack direction='row' alignItems='center' spacing={1}>
                                              <Tooltip
                                                title={field.label}
                                                open={openTooltipFieldId === field.id}
                                                onOpen={() => handleOpenTooltipField(field.id, field.label, 120)}
                                                onClose={handleCloseTooltipField}
                                              >
                                                <Typography
                                                  variant='h6'
                                                  sx={{
                                                    maxWidth: '96%',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap',
                                                  }}
                                                >
                                                  {field.label}
                                                </Typography>
                                              </Tooltip>
                                            </Stack>

                                            <Stack direction='row' alignItems='center' spacing={1}>
                                              <Chip
                                                label={fieldTypes.find(t => t.value === field.type)?.label || field.type}
                                                size='small'
                                                color='primary'
                                                variant='outlined'
                                              />
                                              {field.required && <Chip label='Required' size='small' color='error' variant='outlined' />}
                                              {/* {field.showInSummary && (
                                                <Chip
                                                  label="Show in Summary"
                                                  size="small"
                                                  color="success"
                                                  variant="outlined"
                                                />
                                              )} */}
                                            </Stack>
                                          </Stack>
                                        </Stack>

                                        <IconButton
                                          size='small'
                                          className='actions-container'
                                          onClick={e => handleFieldMenuOpen(e, field.id)}
                                          sx={{ color: 'text.secondary' }}
                                        >
                                          <FontAwesomeIcon icon={faEllipsisVertical} />
                                        </IconButton>
                                      </Stack>
                                    </Card>
                                  ))}
                                  {currentSection.fields.length === 0 && (
                                    <Stack direction='column' alignItems='center' gap={2}>
                                      <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                                        <FontAwesomeIcon icon={faMemoCircleInfo} />
                                      </SvgIcon>
                                      <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                                        No fields have been added to this section yet. Add fields to get started.
                                      </Typography>
                                    </Stack>
                                  )}
                                </Stack>
                              </Stack>
                            </Card>
                          ) : (
                            <Stack direction='column' alignItems='center' gap={2} justifyContent='center' height='100%'>
                              <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                                <FontAwesomeIcon icon={faServer} />
                              </SvgIcon>
                              <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                                No sections have been created yet. Add a section to get started.
                              </Typography>
                            </Stack>
                          )}
                        </Stack>
                      </>
                    ) : (
                      <Stack justifyContent='center' gap={2} width={'100%'}>
                        <Box display='flex' alignItems='center' flexDirection='column' gap={2}>
                          <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                            <FontAwesomeIcon icon={faServer} />
                          </SvgIcon>
                          <Box display='flex' flexDirection='column' alignItems='center' gap={0.5}>
                            <Typography variant='h6' sx={{ color: 'text.primary', fontWeight: '600', fontSize: '1.25rem' }}>
                              No custom sections created yet.
                            </Typography>
                            <Typography variant='h6' sx={{ color: 'text.secondary' }}>
                              Use the + Add Section button to create your first section.
                            </Typography>
                          </Box>
                        </Box>
                        <Button
                          variant='contained'
                          startIcon={<FontAwesomeIcon icon={faPlus} />}
                          onClick={() => {
                            setShowAddSectionForm(true);
                            setHideEmptyState(true);
                          }}
                          sx={{ alignSelf: 'center' }}
                        >
                          Add Section
                        </Button>
                      </Stack>
                    )}
                  </Stack>
                </CardContent>
              )}
            </Card>
          </Grid>
        </Grid>
      </Scrollbar>
      <Grid container spacing={0} mt={'16px !important'}>
        <Grid
          xl={12}
          md={12}
          sx={{
            margin: '0 auto',
          }}
        >
          <ConfigFooterBar>
            <Button
              variant='text'
              color='inherit'
              onClick={() => {
                router.push(paths.dashboard.ticketTypes.index);
              }}
            >
              Cancel
            </Button>
            <Button
              variant='contained'
              color='primary'
              onClick={() => {
                showSnackbar('success', 'Configuration saved successfully.');
              }}
            >
              Save
            </Button>
          </ConfigFooterBar>
        </Grid>
      </Grid>

      <CustomDrawer
        isOpen={openAddField}
        onClose={() => setOpenAddField(false)}
        title={currentSection?.name || ''}
        subTitle='Add Field'
        titleColor='text.primary'
        subTitleVariant='subtitle1'
        subTitleColor='text.secondary'
        hideBackDrop={true}
        commentStyle={true}
        selectableBackground={true}
        drawerWidth={'450px'}
        content={
          <Stack gap={2}>
            <Scrollbar
              sx={{
                height: 'calc(100dvh - 206px)',
                overflowX: 'hidden',
              }}
              autoHide={true}
            >
              <Stack spacing={2} sx={{ mt: '2px', px: '2px' }}>
                <Box>
                  <TextField
                    placeholder='Enter Field Name'
                    label='Field Name'
                    required
                    fullWidth
                    value={newField.label}
                    onChange={e => setNewField({ ...newField, label: e.target.value })}
                    inputProps={{ maxLength: 100, fontSize: '1rem' }}
                  />
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                    {newField.label.length}/100 characters
                  </Typography>
                </Box>

                <Box>
                  <FormControl fullWidth variant='filled'>
                    <InputLabel id='select-label'>Field Type</InputLabel>
                    <Select
                      labelId='select-label'
                      value={newField.type}
                      onChange={e => setNewField({ ...newField, type: e.target.value })}
                      displayEmpty
                      required
                    >
                      {fieldTypes.map(type => (
                        <MenuItem key={type.value} value={type.value}>
                          <Stack direction='row' alignItems='center' spacing={1}>
                            <FontAwesomeIcon icon={type.icon} />
                            <Typography>{type.label}</Typography>
                          </Stack>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <FormControlLabel
                  control={<Checkbox checked={newField.required} onChange={e => setNewField({ ...newField, required: e.target.checked })} />}
                  label='Required field'
                />

                {/* <Tooltip title="Enable this to display the field on the Location Summary view.">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={newField.showInSummary}
                        onChange={(e) =>
                          setNewField({ ...newField, showInSummary: e.target.checked })
                        }
                      />
                    }
                    label="Show in Summary"
                  />
                </Tooltip> */}

                {newField.type === 'dropdown' && (
                  <Box>
                    <Typography variant='subtitle1' sx={{ mb: 1 }}>
                      Dropdown Options
                    </Typography>
                    <Stack spacing={2}>
                      <Stack direction='row' alignItems='flex-start' spacing={1}>
                        <Stack flex={1}>
                          <TextField
                            fullWidth
                            label='Add new option'
                            required
                            placeholder='Add new option'
                            inputProps={{ maxLength: 50 }}
                            value={newDropdownOption}
                            onChange={e => setNewDropdownOption(e.target.value)}
                            onKeyPress={e => {
                              if (e.key === 'Enter') {
                                handleAddDropdownOption(false);
                              }
                            }}
                          />
                          <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                            {newDropdownOption.length}/50 characters
                          </Typography>
                        </Stack>
                        <Button
                          sx={{ mt: '8px !important' }}
                          variant='contained'
                          onClick={() => handleAddDropdownOption(false)}
                          disabled={!newDropdownOption.trim()}
                        >
                          Add
                        </Button>
                      </Stack>
                      {newField.dropdownOptions.map((option, index) => (
                        <Stack
                          key={index}
                          direction='row'
                          alignItems='center'
                          spacing={1}
                          onDragOver={newField.dropdownOptions.length > 1 ? e => handleDropdownOptionDragOver(e, index) : undefined}
                          onDragLeave={newField.dropdownOptions.length > 1 ? handleDropdownOptionDragLeave : undefined}
                          onDrop={newField.dropdownOptions.length > 1 ? e => handleDropdownOptionDrop(e, index) : undefined}
                          sx={{
                            opacity: newField.dropdownOptions.length > 1 && draggedDropdownOptionIndex === index ? 0.5 : 1,
                            transform: newField.dropdownOptions.length > 1 && dragOverDropdownOptionIndex === index ? 'scale(1.02)' : 'scale(1)',
                            transition: newField.dropdownOptions.length > 1 ? 'all 0.2s ease-in-out' : 'none',
                            cursor: newField.dropdownOptions.length > 1 ? 'grab' : 'default',
                            '&:active': {
                              cursor: newField.dropdownOptions.length > 1 ? 'grabbing' : 'default',
                            },
                          }}
                        >
                          {newField.dropdownOptions.length > 1 && (
                            <IconButton
                              size='small'
                              draggable
                              onDragStart={e => handleDropdownOptionDragStart(e, index)}
                              sx={{
                                color: 'text.secondary',
                                cursor: 'grab',
                                '&:active': {
                                  cursor: 'grabbing',
                                },
                              }}
                              onMouseDown={e => e.stopPropagation()}
                              onClick={e => e.stopPropagation()}
                            >
                              <FontAwesomeIcon icon={faGripDotsVertical} />
                            </IconButton>
                          )}
                          <TextField
                            fullWidth
                            value={editingDropdownOptionIndex === index ? editingDropdownOptionValue : option}
                            disabled={editingDropdownOptionIndex !== index}
                            onChange={e => {
                              if (editingDropdownOptionIndex === index) {
                                setEditingDropdownOptionValue(e.target.value);
                              } else {
                                const updatedOptions = [...newField.dropdownOptions];
                                updatedOptions[index] = e.target.value;
                                setNewField({ ...newField, dropdownOptions: updatedOptions });
                              }
                            }}
                            placeholder='Enter option'
                            sx={{
                              flexGrow: 1,
                              '&.MuiTextField-root .MuiInputBase-root:hover': {
                                borderColor: 'neutral.200',
                              },
                              '& .MuiFormLabel-asterisk': {
                                color: 'error.main',
                              },
                              '& .MuiInputBase-root': {
                                overflow: 'hidden', // Prevent scrollbar from appearing
                              },
                              '& .MuiFilledInput-input': {
                                paddingTop: '16px !important',
                                paddingBottom: '14px !important',
                              },
                            }}
                          />
                          {editingDropdownOptionIndex === index ? (
                            <Stack direction='row' spacing={0.5}>
                              <IconButton
                                size='small'
                                onClick={handleUpdateDropdownOption}
                                disabled={!editingDropdownOptionValue.trim()}
                                sx={{ color: 'success.main' }}
                              >
                                <FontAwesomeIcon icon={faCheck} fontSize={16} />
                              </IconButton>
                              <IconButton size='small' onClick={handleCancelEditDropdownOption} sx={{ color: 'error.main' }}>
                                <FontAwesomeIcon icon={faTimes} fontSize={16} />
                              </IconButton>
                            </Stack>
                          ) : (
                            <IconButton size='small' onClick={e => handleDropdownOptionMenuOpen(e, index, false)} sx={{ color: 'text.secondary' }}>
                              <FontAwesomeIcon icon={faEllipsisVertical} />
                            </IconButton>
                          )}
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                )}
              </Stack>
            </Scrollbar>
            <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
              <Button onClick={() => setOpenAddField(false)} variant='outlined'>
                Cancel
              </Button>
              <Button
                onClick={handleAddField}
                variant='contained'
                disabled={!newField.label.trim() || (newField.type === 'dropdown' && newField.dropdownOptions.length === 0)}
              >
                Add Field
              </Button>
            </Stack>
          </Stack>
        }
      />

      <CustomDrawer
        isOpen={openEditField}
        onClose={() => setOpenEditField(false)}
        title={currentSection?.name || ''}
        subTitle='Edit Field'
        titleColor='text.primary'
        subTitleVariant='subtitle1'
        subTitleColor='text.secondary'
        hideBackDrop={true}
        commentStyle={true}
        selectableBackground={true}
        drawerWidth={'450px'}
        content={
          <Stack gap={2}>
            <Scrollbar
              sx={{
                height: 'calc(100dvh - 206px)',
                overflowX: 'hidden',
              }}
              autoHide={true}
            >
              <Stack spacing={2} sx={{ mt: '2px', px: '2px' }}>
                <Box>
                  <TextField
                    placeholder='Enter field label'
                    label='Field Label'
                    fullWidth
                    value={editCustomField.label}
                    onChange={e => setEditCustomField({ ...editCustomField, label: e.target.value })}
                    inputProps={{ maxLength: 40 }}
                  />
                  <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                    {editCustomField.label.length}/40 characters
                  </Typography>
                </Box>

                <Box>
                  <FormControl fullWidth variant='filled'>
                    <InputLabel id='select-label'>Field Type</InputLabel>
                    <Select
                      labelId='select-label'
                      placeholder='Select field type'
                      value={editCustomField.type}
                      onChange={e => setEditCustomField({ ...editCustomField, type: e.target.value })}
                      displayEmpty
                    >
                      {fieldTypes.map(type => (
                        <MenuItem key={type.value} value={type.value}>
                          <Stack direction='row' alignItems='center' spacing={1}>
                            <FontAwesomeIcon icon={type.icon} />
                            <Typography>{type.label}</Typography>
                          </Stack>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <FormControlLabel
                  control={
                    <Checkbox checked={editCustomField.required} onChange={e => setEditCustomField({ ...editCustomField, required: e.target.checked })} />
                  }
                  label='Required field'
                />
                {/* <Tooltip title="Enable this to display the field on the Location Summary view.">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={editCustomField.showInSummary}
                        onChange={(e) =>
                          setEditCustomField({
                            ...editCustomField,
                            showInSummary: e.target.checked,
                          })
                        }
                      />
                    }
                    label="Show in Summary"
                  />
                </Tooltip> */}

                {editCustomField.type === 'dropdown' && (
                  <Box sx={{ mb: 1.5 }}>
                    <Typography variant='subtitle1' sx={{ mb: 1 }}>
                      Dropdown Options
                    </Typography>
                    <Stack spacing={2}>
                      <Stack direction='row' alignItems='flex-start' spacing={1}>
                        <Stack flex={1}>
                          <TextField
                            fullWidth
                            label='Add new option'
                            required
                            placeholder='Add new option'
                            inputProps={{ maxLength: 50 }}
                            value={editDropdownOption}
                            onChange={e => setEditDropdownOption(e.target.value)}
                            onKeyPress={e => {
                              if (e.key === 'Enter') {
                                handleAddDropdownOption(true);
                              }
                            }}
                          />
                          <Typography variant='caption' color='text.secondary' sx={{ mt: 0.5, display: 'block' }}>
                            {editDropdownOption.length}/50 characters
                          </Typography>
                        </Stack>

                        <Button
                          sx={{ mt: '8px !important' }}
                          variant='contained'
                          onClick={() => handleAddDropdownOption(true)}
                          disabled={!editDropdownOption.trim()}
                        >
                          Add
                        </Button>
                      </Stack>
                      {editCustomField.dropdownOptions.map((option, index) => (
                        <Stack
                          key={index}
                          direction='row'
                          alignItems='center'
                          spacing={1}
                          onDragOver={editCustomField.dropdownOptions.length > 1 ? e => handleDropdownOptionDragOver(e, index) : undefined}
                          onDragLeave={editCustomField.dropdownOptions.length > 1 ? handleDropdownOptionDragLeave : undefined}
                          onDrop={editCustomField.dropdownOptions.length > 1 ? e => handleDropdownOptionDrop(e, index) : undefined}
                          sx={{
                            opacity: editCustomField.dropdownOptions.length > 1 && draggedDropdownOptionIndex === index ? 0.5 : 1,
                            transform: editCustomField.dropdownOptions.length > 1 && dragOverDropdownOptionIndex === index ? 'scale(1.02)' : 'scale(1)',
                            transition: editCustomField.dropdownOptions.length > 1 ? 'all 0.2s ease-in-out' : 'none',
                            cursor: editCustomField.dropdownOptions.length > 1 ? 'grab' : 'default',
                            '&:active': {
                              cursor: editCustomField.dropdownOptions.length > 1 ? 'grabbing' : 'default',
                            },
                          }}
                        >
                          {editCustomField.dropdownOptions.length > 1 && (
                            <IconButton
                              size='small'
                              draggable
                              onDragStart={e => handleDropdownOptionDragStart(e, index)}
                              sx={{
                                color: 'text.secondary',
                                cursor: 'grab',
                                '&:active': {
                                  cursor: 'grabbing',
                                },
                              }}
                              onMouseDown={e => e.stopPropagation()}
                              onClick={e => e.stopPropagation()}
                            >
                              <FontAwesomeIcon icon={faGripDotsVertical} />
                            </IconButton>
                          )}
                          <TextField
                            fullWidth
                            value={editingDropdownOptionIndex === index ? editingDropdownOptionValue : option}
                            disabled={editingDropdownOptionIndex !== index}
                            onChange={e => {
                              if (editingDropdownOptionIndex === index) {
                                setEditingDropdownOptionValue(e.target.value);
                              } else {
                                const updatedOptions = [...editCustomField.dropdownOptions];
                                updatedOptions[index] = e.target.value;
                                setEditCustomField({
                                  ...editCustomField,
                                  dropdownOptions: updatedOptions,
                                });
                              }
                            }}
                            placeholder='Enter option'
                            sx={{
                              flexGrow: 1,
                              '&.MuiTextField-root .MuiInputBase-root:hover': {
                                borderColor: 'neutral.200',
                              },
                              '& .MuiFormLabel-asterisk': {
                                color: 'error.main',
                              },
                              '& .MuiInputBase-root': {
                                overflow: 'hidden', // Prevent scrollbar from appearing
                              },
                              '& .MuiFilledInput-input': {
                                paddingTop: '16px !important',
                                paddingBottom: '14px !important',
                              },
                            }}
                          />
                          {editingDropdownOptionIndex === index ? (
                            <Stack direction='row' spacing={0.5}>
                              <IconButton
                                size='small'
                                onClick={handleUpdateDropdownOption}
                                disabled={!editingDropdownOptionValue.trim()}
                                sx={{ color: 'success.main' }}
                              >
                                <FontAwesomeIcon icon={faCheck} fontSize={16} />
                              </IconButton>
                              <IconButton size='small' onClick={handleCancelEditDropdownOption} sx={{ color: 'error.main' }}>
                                <FontAwesomeIcon icon={faTimes} fontSize={16} />
                              </IconButton>
                            </Stack>
                          ) : (
                            <IconButton size='small' onClick={e => handleDropdownOptionMenuOpen(e, index, true)} sx={{ color: 'text.secondary' }}>
                              <FontAwesomeIcon icon={faEllipsisVertical} />
                            </IconButton>
                          )}
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                )}
              </Stack>
            </Scrollbar>
            <Stack flexDirection='row' gap={1} alignItems='center' justifyContent='flex-end'>
              <Button onClick={() => setOpenEditField(false)} variant='outlined'>
                Cancel
              </Button>
              <Button
                onClick={handleUpdateCustomField}
                variant='contained'
                disabled={!editCustomField.label.trim() || (editCustomField.type === 'dropdown' && editCustomField.dropdownOptions.length === 0)}
              >
                Update Field
              </Button>
            </Stack>
          </Stack>
        }
      />

      <Menu
        anchorEl={sectionMenuAnchor}
        open={Boolean(sectionMenuAnchor)}
        onClose={handleSectionMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleSectionMenuEdit}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Edit Section
        </MenuItem>
        <MenuItem onClick={handleCloneSection}>
          <FontAwesomeIcon icon={faClone} style={{ marginRight: '8px' }} />
          Clone Section
        </MenuItem>
        <MenuItem onClick={handleSectionMenuDelete} sx={{ color: 'error.main' }}>
          <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
          Delete Section
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={fieldMenuAnchor}
        open={Boolean(fieldMenuAnchor)}
        onClose={handleFieldMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleFieldMenuEdit}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Edit Field
        </MenuItem>
        <MenuItem onClick={handleCloneField}>
          <FontAwesomeIcon icon={faClone} style={{ marginRight: '8px' }} />
          Clone Field
        </MenuItem>
        <MenuItem onClick={handleFieldMenuDelete} sx={{ color: 'error.main' }}>
          <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
          Delete Field
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={dropdownOptionMenuAnchor}
        open={Boolean(dropdownOptionMenuAnchor)}
        onClose={handleDropdownOptionMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
      >
        <MenuItem onClick={handleEditDropdownOption}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Edit Option
        </MenuItem>
        <MenuItem onClick={handleDeleteDropdownOptionFromMenu} sx={{ color: 'error.main' }}>
          <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
          Delete Option
        </MenuItem>
      </Menu>

      {/* Three-dots menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
            },
          },
        }}
      >
        <MenuItem onClick={handleEditChip}>
          <FontAwesomeIcon icon={faEdit} style={{ marginRight: '8px' }} />
          Rename
        </MenuItem>
        {chipViews.length > 1 && (
          <MenuItem onClick={handleDeleteChip} sx={{ color: 'error.main' }}>
            <FontAwesomeIcon icon={faTrash} style={{ marginRight: '8px' }} />
            Delete
          </MenuItem>
        )}
      </Menu>
    </>
  );
};
