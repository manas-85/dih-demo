import React, { useState, useEffect, useRef } from 'react';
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
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import {
  faPlus,
  faTrash,
  faEdit,
  faCalendar,
  faList,
  faImage,
  faUser,
  faMapMarkerAlt,
  faGripDotsVertical,
  faTableRows,
  faEllipsisVertical,
  faClone,
  faTimes,
  faCheck,
  faMemoCircleInfo,
  faServer,
} from '@fortawesome/pro-regular-svg-icons';
import {
  Avatar,
  SvgIcon,
  Switch,
  Tooltip,
  Menu,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
} from '@mui/material';
import { Field, Section, DataTypesConfigurationDTO } from '@/types/location-types';
import { useUI } from 'src/lib/hooks/use-ui';
import { LocationTypeAPI } from 'src/app/api/locations/types';

// Extended interfaces for UI state management
interface UIField extends Field {
  isSelected?: boolean;
}

interface UISection extends Section {
  isSelected?: boolean;
}

// Icon mapping for data types
const iconMapping: Record<string, any> = {
  alphanumeric: faEdit,
  date: faCalendar,
  dropdown: faList,
  image: faImage,
  user: faUser,
  location: faMapMarkerAlt,
  number: faEdit,
  email: faEdit,
  phone: faEdit,
};

const initialSections: UISection[] = [];

interface EntityCustomFieldsProps {
  userDefinedOpenFields?: Section[];
  onSectionsChange?: (sections: Section[], isDirty: boolean) => void;
}

export const EntityCustomFields = ({ userDefinedOpenFields, onSectionsChange }: EntityCustomFieldsProps) => {
  const { showSnackbar } = useUI();
  const [fieldTypes, setFieldTypes] = useState<DataTypesConfigurationDTO[]>([]);
  const [sections, setSections] = useState<UISection[]>(initialSections);
  const [selectedSection, setSelectedSection] = useState<string>('1');
  const [showAddSectionForm, setShowAddSectionForm] = useState(false);
  const [openAddField, setOpenAddField] = useState(false);
  const [openEditField, setOpenEditField] = useState(false);
  const [editingCustomFieldId, setEditingCustomFieldId] = useState<string | null>(null);
  const [newSectionName, setNewSectionName] = useState('');
  const [newSectionRepeatable, setNewSectionRepeatable] = useState(false);
  const [newSectionShowInSummary, setNewSectionShowInSummary] = useState(false);
  const [hideEmptyState, setHideEmptyState] = useState(true);
  const [newField, setNewField] = useState<Partial<UIField>>({
    displayName: '',
    dataType: { typeName: 'alphanumeric', displayName: 'Alphanumeric Text' },
    isRequired: false,
    showOnSummaryPage: false,
    dropdownGroup: { values: [] },
  });
  const [editCustomField, setEditCustomField] = useState<Partial<UIField>>({
    displayName: '',
    dataType: { typeName: 'alphanumeric', displayName: 'Alphanumeric Text' },
    isRequired: false,
    showOnSummaryPage: false,
    dropdownGroup: { values: [] },
  });
  const [newDropdownOption, setNewDropdownOption] = useState('');
  const [editDropdownOption, setEditDropdownOption] = useState('');
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editSectionName, setEditSectionName] = useState('');
  const [editSectionRepeatable, setEditSectionRepeatable] = useState(false);
  const [editSectionShowInSummary, setEditSectionShowInSummary] = useState(false);
  const [sectionMenuAnchor, setSectionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedSectionForMenu, setSelectedSectionForMenu] = useState<string | null>(null);
  const [fieldMenuAnchor, setFieldMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedFieldForMenu, setSelectedFieldForMenu] = useState<string | null>(null);
  const [dropdownOptionMenuAnchor, setDropdownOptionMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedDropdownOptionForMenu, setSelectedDropdownOptionForMenu] = useState<{
    index: number;
    isEdit: boolean;
  } | null>(null);
  const [editingDropdownOptionIndex, setEditingDropdownOptionIndex] = useState<number | null>(null);
  const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState('');
  const [draggedDropdownOptionIndex, setDraggedDropdownOptionIndex] = useState<number | null>(null);
  const [dragOverDropdownOptionIndex, setDragOverDropdownOptionIndex] = useState<number | null>(null);
  const [openTooltipSectionId, setOpenTooltipSectionId] = useState<string | null>(null);
  const [openTooltipRightPanelId, setOpenTooltipRightPanelId] = useState<string | null>(null);
  const [openTooltipFieldId, setOpenTooltipFieldId] = useState<string | null>(null);
  const [deleteConfirmationOpen, setDeleteConfirmationOpen] = useState<boolean>(false);
  const [sectionToDelete, setSectionToDelete] = useState<string | null>(null);

  // State to track original data and dirty state
  const [originalSections, setOriginalSections] = useState<Section[]>([]);
  const [isSectionsDirty, setIsSectionsDirty] = useState<boolean>(false);

  // Ref to track if fetchAllDataTypes has been called to prevent duplicate calls
  const hasFetchedDataTypes = useRef(false);

  // Fetch data types on component mount
  useEffect(() => {
    // Prevent duplicate calls if already fetched
    if (hasFetchedDataTypes.current) return;
    
    const fetchDataTypes = async () => {
      try {
        hasFetchedDataTypes.current = true;
        const dataTypes = await LocationTypeAPI.fetchAllDataTypes();
        setFieldTypes(dataTypes);
      } catch (error) {
        // Reset the flag on error so it can be retried
        hasFetchedDataTypes.current = false;
        console.error('Error fetching data types:', error);
        showSnackbar('error', 'Failed to fetch data types');
      }
    };

    fetchDataTypes();
  }, []);

  // Set sections from parent component data
  useEffect(() => {
    if (userDefinedOpenFields && userDefinedOpenFields.length > 0) {
      userDefinedOpenFields[0].isSelected = true;
      setSections(userDefinedOpenFields);

      // Store original data for comparison (deep copy)
      setOriginalSections(JSON.parse(JSON.stringify(userDefinedOpenFields)));
      setSelectedSection(userDefinedOpenFields[0].id);

      // handleSelectSection(sections[0]?.id);
    }
  }, [userDefinedOpenFields]);

  // Check sections length on mount and when sections change
  useEffect(() => {
    handleCheckSectionsLength();
  }, [sections]);

  /**
   * Track changes in sections to determine if data is dirty
   * Notify parent component of changes
   */
  useEffect(() => {
    // Skip comparison if original data is not yet loaded
    if (originalSections.length === 0 && sections.length === 0) {
      setIsSectionsDirty(false);
      return;
    }

    // Compare current state with original state
    const isDirty = JSON.stringify(sections) !== JSON.stringify(originalSections);
    setIsSectionsDirty(isDirty);

    // Notify parent component of changes
    if (onSectionsChange) {
      onSectionsChange(sections, isDirty);
    }
  }, [sections, originalSections, onSectionsChange]);

  // Drag and drop state
  const [draggedSectionId, setDraggedSectionId] = useState<string | null>(null);
  const [draggedFieldId, setDraggedFieldId] = useState<string | null>(null);
  const [dragOverSectionId, setDragOverSectionId] = useState<string | null>(null);
  const [dragOverFieldId, setDragOverFieldId] = useState<string | null>(null);

  /**
   * Generator for negative IDs that persist across re-renders
   * Uses useRef to maintain state between renders
   */
  const getNextEmptyId = function* (): IterableIterator<number> {
    let current = -1;
    while (true) {
      yield current--;
    }
  };

  // Use useRef to persist the generator across re-renders
  const idGeneratorRef = useRef<IterableIterator<number>>(getNextEmptyId());

  // Generate unique string IDs
  const generateId = (): string => {
    return String(idGeneratorRef.current.next().value);
  };

  // Summary constraints helpers
  const getSelectedSummaryFieldsCount = (): number => {
    return sections
      .filter(s => s.isRepeatable !== true && s.isDeleted !== true)
      .reduce((sum, s) => {
        const count = (s.fields || []).filter(f => f.isDeleted !== true && f.showOnSummaryPage === true).length;
        return sum + count;
      }, 0);
  };

  const isAnotherRepeatableSectionSelectedForSummary = (currentSectionId?: string | null): boolean => {
    return sections.some(s => s.isRepeatable === true && s.isDeleted !== true && s.showOnSummaryPage === true && s.id !== currentSectionId);
  };

  const handleAddDropdownOption = (isEdit: boolean = false) => {
    const option = isEdit ? editDropdownOption : newDropdownOption;
    if (option.trim()) {
      const trimmedOption = option.trim();

      // Check for duplicates
      const existingValues = isEdit ? editCustomField.dropdownGroup?.values || [] : newField.dropdownGroup?.values || [];

      const isDuplicate = existingValues.some(
        val => val.value?.toLowerCase() === trimmedOption.toLowerCase() || val.displayText?.toLowerCase() === trimmedOption.toLowerCase(),
      );

      if (isDuplicate) {
        showSnackbar('error', 'This value already exists in the list.');
        return;
      }

      if (isEdit) {
        const newValue = {
          id: generateId(),
          value: trimmedOption,
          displayText: trimmedOption,
          isActive: true,
          sortOrder: editCustomField.dropdownGroup?.values?.length || 0,
        };
        setEditCustomField({
          ...editCustomField,
          dropdownGroup: {
            ...editCustomField.dropdownGroup,
            values: [...(editCustomField.dropdownGroup?.values || []), newValue],
          },
        });
        setEditDropdownOption('');
      } else {
        const newValue = {
          id: generateId(),
          value: trimmedOption,
          displayText: trimmedOption,
          isActive: true,
          sortOrder: newField.dropdownGroup?.values?.length || 0,
        };
        setNewField({
          ...newField,
          dropdownGroup: {
            ...newField.dropdownGroup,
            id: generateId(),
            values: [...(newField.dropdownGroup?.values || []), newValue],
          },
        });
        setNewDropdownOption('');
      }
    }
  };

  const handleRemoveDropdownOption = (index: number, isEdit: boolean = false) => {
    if (isEdit) {
      setEditCustomField({
        ...editCustomField,
        dropdownGroup: {
          ...editCustomField.dropdownGroup,
          values: editCustomField.dropdownGroup?.values?.filter((_, i) => i !== index) || [],
        },
      });
    } else {
      setNewField({
        ...newField,
        dropdownGroup: {
          ...newField.dropdownGroup,
          values: newField.dropdownGroup?.values?.filter((_, i) => i !== index) || [],
        },
      });
    }
  };

  const handleAddSection = () => {
    const activeSectionsCount = sections.filter(s => s.isDeleted !== true).length;
    if (activeSectionsCount >= 10) {
      showSnackbar('error', 'Maximum sections are reached.');
      return;
    }
    if (newSectionName.trim()) {
      const newSectionId = generateId();
      const newSection: UISection = {
        id: newSectionId,
        sectionName: newSectionName.toLowerCase().replace(/\s+/g, '_'),
        displayName: newSectionName,
        isSelected: true,
        isRepeatable: newSectionRepeatable,
        showOnSummaryPage: newSectionShowInSummary,
        isActive: true,
        isSystemDefined: false,
        sortOrder: sections.length,
        fields: [],
      };

      console.log('Adding new section:', newSection);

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

  /**
   *
   * @param sectionId
   */
  const handleDeleteSection = (sectionId: string) => {
    setSections(
      sections.map(s => {
        if (s.id === sectionId) {
          return {
            ...s,
            isDeleted: true,
            fields: s.fields?.map(f => ({ ...f, isDeleted: true })) || [],
          };
        }
        return s;
      }),
    );
    if (selectedSection === sectionId) {
      const remainingSections = sections.filter(s => s.id !== sectionId && !s.isDeleted);
      setSelectedSection(remainingSections.length > 0 ? remainingSections[0].id || '' : '');
    }
  };

  const handleCheckSectionsLength = () => {
    if (sections.length === 0) {
      setHideEmptyState(false);
    } else {
      setHideEmptyState(true);
    }
  };

  const handleSelectSection = (sectionId: string) => {
    setSections(sections.map(s => ({ ...s, isSelected: s.id === sectionId })));
    setSelectedSection(sectionId);
  };

  const handleAddField = () => {
    const targetSection = sections.find(section => section.id === selectedSection);
    const activeFieldsCount = (targetSection?.fields || []).filter(f => f.isDeleted !== true).length;
    if (activeFieldsCount >= 20) {
      showSnackbar('error', 'Maximum fields are reached.');
      return;
    }
    if (newField.displayName?.trim()) {
      const updatedSections = sections.map(section => {
        if (section.id === selectedSection) {
          const newFieldObj: UIField = {
            id: generateId(),
            fieldName: newField.displayName.toLowerCase().replace(/\s+/g, '_'),
            displayName: newField.displayName,
            dataType: newField.dataType,
            isRequired: newField.isRequired,
            showOnSummaryPage: newField.showOnSummaryPage,
            isActive: true,
            isSystemDefined: false,
            sortOrder: section.fields?.length || 0,
            dropdownGroup: newField.dropdownGroup,
          };

          console.log('Adding new field:', newFieldObj);

          return { ...section, fields: [...(section.fields || []), newFieldObj] };
        }
        return section;
      });
      setSections(updatedSections);
      setNewField({
        displayName: '',
        dataType: { typeName: 'alphanumeric', displayName: 'Alphanumeric Text' },
        isRequired: false,
        showOnSummaryPage: false,
        dropdownGroup: { values: [] },
      });
      setNewDropdownOption('');
      setOpenAddField(false);
    }
  };

  const handleDeleteField = (fieldId: string) => {
    const updatedSections = sections.map(section => {
      if (section.id === selectedSection) {
        return {
          ...section,
          fields:
            section.fields?.map(f => {
              if (f.id === fieldId) {
                return { ...f, isDeleted: true };
              }
              return f;
            }) || [],
        };
      }
      return section;
    });
    setSections(updatedSections);
  };

  const handleEditCustomField = (fieldId: string) => {
    const currentSection = sections.find(s => s.id === selectedSection);
    const field = currentSection?.fields?.find(f => f.id === fieldId);
    if (field) {
      setEditCustomField({
        displayName: field.displayName,
        dataType: field.dataType,
        isRequired: field.isRequired,
        showOnSummaryPage: field.showOnSummaryPage,
        dropdownGroup: field.dropdownGroup || { values: [] },
      });
      setEditingCustomFieldId(fieldId);
      setOpenEditField(true);
    }
  };

  const handleUpdateCustomField = () => {
    if (editCustomField.displayName?.trim() && editingCustomFieldId) {
      const updatedSections = sections.map(section => {
        if (section.id === selectedSection) {
          return {
            ...section,
            fields: section.fields?.map(f => (f.id === editingCustomFieldId ? { ...f, ...editCustomField } : f)) || [],
          };
        }
        return section;
      });
      setSections(updatedSections);
      setOpenEditField(false);
      setEditingCustomFieldId(null);
      setEditCustomField({
        displayName: '',
        dataType: {},
        isRequired: false,
        showOnSummaryPage: false,
        dropdownGroup: { values: [] },
      });
      setEditDropdownOption('');
    }
  };

  const handleEditSection = (sectionId: string) => {
    const section = sections.find(s => s.id === sectionId);
    if (section) {
      setEditSectionName(section.displayName || section.sectionName || '');
      setEditSectionRepeatable(section.isRepeatable || false);
      setEditSectionShowInSummary(section.showOnSummaryPage || false);
      setEditingSectionId(sectionId);
    }
  };

  const handleUpdateSection = () => {
    if (editSectionName.trim() && editingSectionId) {
      const updatedSections = sections.map(section =>
        section.id === editingSectionId
          ? {
            ...section,
            sectionName: editSectionName.toLowerCase().replace(/\s+/g, '_'),
            displayName: editSectionName,
            isRepeatable: editSectionRepeatable,
            showOnSummaryPage: editSectionShowInSummary,
          }
          : section,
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

  const handleSectionMenuOpen = (event: React.MouseEvent<HTMLElement>, sectionId: string) => {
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
      setSectionToDelete(selectedSectionForMenu);
      setDeleteConfirmationOpen(true);
    }
    handleSectionMenuClose();
  };

  const handleFieldMenuOpen = (event: React.MouseEvent<HTMLElement>, fieldId: string) => {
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
        const activeSectionsCount = sections.filter(s => s.isDeleted !== true).length;
        if (activeSectionsCount >= 10) {
          showSnackbar('error', 'Maximum sections are reached.');
          handleSectionMenuClose();
          return;
        }
        const newSectionId = generateId();
        const sectionDisplayName = sectionToClone.displayName || sectionToClone.sectionName || 'Section';
        const clonedSection: UISection = {
          ...sectionToClone,
          id: newSectionId,
          sectionName: `${sectionToClone.sectionName}_copy`,
          displayName: `${sectionDisplayName} (Copy)`,
          isSelected: true,
          sortOrder: sections.length,
          fields:
            sectionToClone.fields?.map(field => ({
              ...field,
              id: generateId(),
            })) || [],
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
      const fieldToClone = currentSection?.fields?.find(f => f.id === selectedFieldForMenu);

      if (currentSection && fieldToClone) {
        const activeFieldsCount = (currentSection.fields || []).filter(f => f.isDeleted !== true).length;
        if (activeFieldsCount >= 20) {
          showSnackbar('error', 'Maximum fields are reached.');
          handleFieldMenuClose();
          return;
        }
        const newFieldId = generateId();
        const fieldDisplayName = fieldToClone.displayName || fieldToClone.fieldName || 'Field';

        // Clone dropdown options with new IDs and "(Copy)" appended to names
        let clonedDropdownGroup = fieldToClone.dropdownGroup;
        if (
          (fieldToClone.dataType?.displayName == 'Dropdown' || fieldToClone.dataType.id == '01JCNA1AAAAAAAAAAAAAAAAAWK') &&
          fieldToClone.dropdownGroup?.values
        ) {
          clonedDropdownGroup = {
            ...fieldToClone.dropdownGroup,
            id: generateId(),
            values: fieldToClone.dropdownGroup.values.map(value => ({
              ...value,
              id: generateId(),
              value: `${value.value} (Copy)`,
              displayText: `${value.displayText || value.value} (Copy)`,
            })),
          };
        }

        const clonedField: UIField = {
          ...fieldToClone,
          id: newFieldId,
          fieldName: `${fieldToClone.fieldName}_copy`,
          displayName: `${fieldDisplayName} (Copy)`,
          sortOrder: currentSection.fields?.length || 0,
          dropdownGroup: clonedDropdownGroup,
        };

        console.log('Cloning field:', clonedField);

        const updatedSections = sections.map(section => {
          if (section.id === selectedSection) {
            return { ...section, fields: [...(section.fields || []), clonedField] };
          }
          return section;
        });
        setSections(updatedSections);
      }
    }
    handleFieldMenuClose();
    showSnackbar('success', 'Field cloned successfully.');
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
      const currentOptions = isEdit ? editCustomField.dropdownGroup?.values : newField.dropdownGroup?.values;
      setEditingDropdownOptionIndex(index);
      setEditingDropdownOptionValue(currentOptions?.[index]?.displayText || currentOptions?.[index]?.value || '');
    }
    handleDropdownOptionMenuClose();
  };

  const handleUpdateDropdownOption = () => {
    if (editingDropdownOptionIndex !== null) {
      const index = editingDropdownOptionIndex;
      const trimmedValue = editingDropdownOptionValue.trim();

      // Determine if we're in edit mode by checking if we're in the edit field drawer
      const isEdit = openEditField;

      // Check for duplicates (excluding the current index being edited)
      const existingValues = isEdit ? editCustomField.dropdownGroup?.values || [] : newField.dropdownGroup?.values || [];

      const isDuplicate = existingValues.some(
        (val, idx) =>
          idx !== index && (val.value?.toLowerCase() === trimmedValue.toLowerCase() || val.displayText?.toLowerCase() === trimmedValue.toLowerCase()),
      );

      if (isDuplicate) {
        showSnackbar('error', 'Dropdown option with same name already exists. Try changing the option name.');
        return;
      }

      if (isEdit) {
        const updatedValues = [...(editCustomField.dropdownGroup?.values || [])];
        updatedValues[index] = {
          ...updatedValues[index],
          value: trimmedValue,
          displayText: trimmedValue,
        };
        setEditCustomField({
          ...editCustomField,
          dropdownGroup: { ...editCustomField.dropdownGroup, values: updatedValues },
        });
      } else {
        const updatedValues = [...(newField.dropdownGroup?.values || [])];
        updatedValues[index] = {
          ...updatedValues[index],
          value: trimmedValue,
          displayText: trimmedValue,
        };
        setNewField({
          ...newField,
          dropdownGroup: { ...newField.dropdownGroup, values: updatedValues },
        });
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
      const currentValues = isEdit ? editCustomField.dropdownGroup?.values : newField.dropdownGroup?.values;

      if (currentValues && draggedIndex < currentValues.length && targetIndex < currentValues.length) {
        const newValues = [...currentValues];
        const [draggedValue] = newValues.splice(draggedIndex, 1);
        newValues.splice(targetIndex, 0, draggedValue);

        // Update sort orders
        const reorderedValues = newValues.map((val, idx) => ({ ...val, sortOrder: idx }));

        if (isEdit) {
          setEditCustomField({
            ...editCustomField,
            dropdownGroup: { ...editCustomField.dropdownGroup, values: reorderedValues },
          });
        } else {
          setNewField({
            ...newField,
            dropdownGroup: { ...newField.dropdownGroup, values: reorderedValues },
          });
        }
      }
    }

    setDraggedDropdownOptionIndex(null);
    setDragOverDropdownOptionIndex(null);
  };

  // Drag and drop handlers for sections
  const handleSectionDragStart = (e: React.DragEvent, sectionId: string) => {
    setDraggedSectionId(sectionId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `section-${sectionId}`);
  };

  const handleSectionDragOver = (e: React.DragEvent, sectionId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverSectionId(sectionId);
  };

  const handleSectionDragLeave = () => {
    setDragOverSectionId(null);
  };

  const handleSectionDrop = (e: React.DragEvent, targetSectionId: string) => {
    e.preventDefault();
    const draggedId = draggedSectionId;

    if (draggedId && draggedId !== targetSectionId) {
      const draggedIndex = sections.findIndex(s => s.id === draggedId);
      const targetIndex = sections.findIndex(s => s.id === targetSectionId);

      if (draggedIndex !== -1 && targetIndex !== -1) {
        const newSections = [...sections];
        const [draggedSection] = newSections.splice(draggedIndex, 1);
        newSections.splice(targetIndex, 0, draggedSection);
        // Update sort orders
        const reorderedSections = newSections.map((section, idx) => ({ ...section, sortOrder: idx }));
        setSections(reorderedSections);
      }
    }

    setDraggedSectionId(null);
    setDragOverSectionId(null);
  };

  // Drag and drop handlers for fields
  const handleFieldDragStart = (e: React.DragEvent, fieldId: string) => {
    setDraggedFieldId(fieldId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `field-${fieldId}`);
  };

  const handleFieldDragOver = (e: React.DragEvent, fieldId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverFieldId(fieldId);
  };

  const handleFieldDragLeave = () => {
    setDragOverFieldId(null);
  };

  const createCircleIcon = (fillColor, strokeColor, width = 15, height = 15) => {
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 16 16">
            <circle cx="8" cy="8" r="6" fill="${fillColor}" stroke="${strokeColor}" stroke-width="2" />
        </svg>
    `;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  };

  const createSiteIcon = (color: any, s: string) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="40" height="40" xml:space="preserve" version="1.1" viewBox="0 0 40 40">
  <image width="40" height="40" xlink:href="data:image/png;base64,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"/>
</svg>`;
    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  };


  const handleFieldDrop = (e: React.DragEvent, targetFieldId: string) => {
    e.preventDefault();
    const draggedId = draggedFieldId;

    if (draggedId && draggedId !== targetFieldId) {
      const currentSection = sections.find(s => s.id === selectedSection);
      if (currentSection && currentSection.fields) {
        const draggedIndex = currentSection.fields.findIndex(f => f.id === draggedId);
        const targetIndex = currentSection.fields.findIndex(f => f.id === targetFieldId);

        if (draggedIndex !== -1 && targetIndex !== -1) {
          const updatedSections = sections.map(section => {
            if (section.id === selectedSection) {
              const newFields = [...(section.fields || [])];
              const [draggedField] = newFields.splice(draggedIndex, 1);
              newFields.splice(targetIndex, 0, draggedField);
              // Update sort orders
              const reorderedFields = newFields.map((field, idx) => ({ ...field, sortOrder: idx }));
              return { ...section, fields: reorderedFields };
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

  const handleOpenTooltip = (sectionId: string, text: string, maxLength: number) => {
    if (text.length > maxLength) {
      setOpenTooltipSectionId(sectionId);
    }
  };

  const handleCloseTooltip = () => {
    setOpenTooltipSectionId(null);
  };

  const handleOpenTooltipRightPanel = (sectionId: string, text: string, maxLength: number) => {
    if (text.length > maxLength) {
      setOpenTooltipRightPanelId(sectionId);
    }
  };

  const handleCloseTooltipRightPanel = () => {
    setOpenTooltipRightPanelId(null);
  };

  const handleOpenTooltipField = (fieldId: string, text: string, maxLength: number) => {
    if (text.length > maxLength) {
      setOpenTooltipFieldId(fieldId);
    }
  };

  const handleCloseTooltipField = () => {
    setOpenTooltipFieldId(null);
  };

  const handleConfirmDelete = () => {
    if (sectionToDelete) {
      try {
        handleDeleteSection(sectionToDelete);
        showSnackbar('success', 'Section deleted successfully.');
      } catch (error) {
        console.error('Error deleting section:', error);
        showSnackbar('error', 'Unable to delete section. Please try again.');
      }
    }
    setDeleteConfirmationOpen(false);
    setSectionToDelete(null);
  };

  const handleCancelDelete = () => {
    setDeleteConfirmationOpen(false);
    setSectionToDelete(null);
  };

  const currentSection = sections.find(s => s.id === selectedSection);

  return (
    <>
      <Stack direction="row" gap={2}>
        {sections.length > 0 || hideEmptyState ? (
          <>
            <Stack width={'30%'}>
              <Card sx={{ p: 2, height: 'fit-content' }}>
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
                    <Typography variant="subtitle1" sx={{ fontWeight: '600' }}>
                      Sections
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<FontAwesomeIcon icon={faPlus} />}
                      onClick={() => {
                        const activeSectionsCount = sections.filter(s => s.isDeleted !== true).length;
                        if (activeSectionsCount >= 10) {
                          showSnackbar('error', 'Maximum sections are reached.');
                          return;
                        }
                        setShowAddSectionForm(true);
                      }}
                      sx={{ alignSelf: 'flex-start' }}
                    >
                      Add Section
                    </Button>
                  </Stack>
                  {showAddSectionForm && (
                    <Card sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                      <Stack spacing={2}>
                        <TextField
                          placeholder="Enter section name"
                          label="Section Name"
                          required
                          value={newSectionName}
                          onChange={e => setNewSectionName(e.target.value)}
                          inputProps={{ maxLength: 70 }}
                        />
                        <Typography variant="caption" color="text.secondary">
                          {newSectionName.length}/70 characters
                        </Typography>
                        <Tooltip title="Enables adding more than one instance of this section when filling the form.">
                          <FormControlLabel
                            control={<Checkbox checked={newSectionRepeatable}
                                               onChange={e => setNewSectionRepeatable(e.target.checked)} />}
                            label="Repeatable section"
                          />
                        </Tooltip>
                        <Tooltip title="Enable this to display the section on the Location Summary view.">
                          <FormControlLabel
                            control={
                              <Switch
                                checked={newSectionShowInSummary}
                                onChange={e => {
                                  const next = e.target.checked;
                                  if (next && newSectionRepeatable) {
                                    if (isAnotherRepeatableSectionSelectedForSummary(null)) {
                                      showSnackbar('error', 'You can only have one repeatable section for the Location Summary display.');
                                      return;
                                    }
                                  }
                                  setNewSectionShowInSummary(next);
                                }}
                                disabled={!newSectionShowInSummary && newSectionRepeatable && isAnotherRepeatableSectionSelectedForSummary(null)}
                              />
                            }
                            label="Show in Summary"
                          />
                        </Tooltip>
                        <Stack direction="row" spacing={1}>
                          <Button
                            variant="outlined"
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
                          <Button variant="contained" onClick={handleAddSection} disabled={!newSectionName.trim()}>
                            Add
                          </Button>
                        </Stack>
                      </Stack>
                    </Card>
                  )}
                  <Stack spacing={1}>
                    {sections
                      .filter(section => !section.isDeleted)
                      .map(section => (
                        <div key={section.id}>
                          {editingSectionId === section.id ? (
                            <Card sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                              <Stack spacing={2}>
                                <TextField
                                  placeholder="Enter section name"
                                  label="Section Name"
                                  required
                                  value={editSectionName}
                                  onChange={e => setEditSectionName(e.target.value)}
                                  inputProps={{ maxLength: 70 }}
                                />
                                <Typography variant="caption" color="text.secondary">
                                  {editSectionName.length}/70 characters
                                </Typography>
                                <Tooltip
                                  title="Enables adding more than one instance of this section when filling the form.">
                                  <FormControlLabel
                                    control={<Checkbox checked={editSectionRepeatable}
                                                       onChange={e => setEditSectionRepeatable(e.target.checked)} />}
                                    label="Repeatable section"
                                  />
                                </Tooltip>
                                <Tooltip title="Enable this to display the section on the Location Summary view.">
                                  <FormControlLabel
                                    control={
                                      <Switch
                                        checked={editSectionShowInSummary}
                                        onChange={e => {
                                          const next = e.target.checked;
                                          const current = sections.find(s => s.id === editingSectionId);
                                          const isCurrentRepeatable = current?.isRepeatable === true || editSectionRepeatable === true;
                                          if (next && isCurrentRepeatable) {
                                            if (isAnotherRepeatableSectionSelectedForSummary(editingSectionId)) {
                                              showSnackbar('error', 'You can only have one repeatable section for the Location Summary display.');
                                              return;
                                            }
                                          }
                                          setEditSectionShowInSummary(next);
                                        }}
                                        disabled={
                                          !editSectionShowInSummary &&
                                          (() => {
                                            const current = sections.find(s => s.id === editingSectionId);
                                            const isCurrentRepeatable = current?.isRepeatable === true || editSectionRepeatable === true;
                                            return isCurrentRepeatable && isAnotherRepeatableSectionSelectedForSummary(editingSectionId);
                                          })()
                                        }
                                      />
                                    }
                                    label="Show in Summary"
                                  />
                                </Tooltip>
                                <Stack direction="row" spacing={1}>
                                  <Button variant="outlined" onClick={handleCancelEditSection}>
                                    Cancel
                                  </Button>
                                  <Button variant="contained" onClick={handleUpdateSection}
                                          disabled={!editSectionName.trim()}>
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
                              <Stack direction="row" justifyContent="space-between" alignItems="center">
                                <Stack direction="row" alignItems="center" spacing={1} sx={{ width: '96%' }}>
                                  {sections.length > 1 && (
                                    <IconButton
                                      className="actions-container"
                                      size="small"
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
                                      title={section.displayName || section.sectionName}
                                      open={openTooltipSectionId === section.id}
                                      onOpen={() => handleOpenTooltip(section.id || '', section.displayName || section.sectionName || '', 42)}
                                      onClose={handleCloseTooltip}
                                    >
                                      <Typography
                                        variant="h6"
                                        sx={{
                                          maxWidth: '100%',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          whiteSpace: 'nowrap',
                                        }}
                                      >
                                        {section.displayName || section.sectionName}
                                      </Typography>
                                    </Tooltip>
                                    <Stack direction="row" spacing={1} alignItems="center">
                                      <Typography variant="body2" color="text.secondary">
                                        {section.fields?.filter(x => x.isDeleted != true).length || 0} fields
                                      </Typography>
                                      {section.isRepeatable && (
                                        <Chip
                                          label="Repeatable"
                                          size="small"
                                          color="info"
                                          variant="outlined"
                                          sx={{
                                            fontSize: '0.75rem',
                                            height: '20px',
                                          }}
                                        />
                                      )}
                                      {section.showOnSummaryPage && (
                                        <Chip
                                          label="Show in Summary"
                                          size="small"
                                          color="success"
                                          variant="outlined"
                                          sx={{
                                            fontSize: '0.75rem',
                                            height: '20px',
                                          }}
                                        />
                                      )}
                                    </Stack>
                                  </Stack>
                                </Stack>
                                <IconButton
                                  size="small"
                                  className="actions-container"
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
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Stack sx={{ width: 'calc(100% - 140px)' }}>
                        <Tooltip
                          title={currentSection.displayName || currentSection.sectionName}
                          open={openTooltipRightPanelId === currentSection.id}
                          onOpen={() =>
                            handleOpenTooltipRightPanel(currentSection.id || '', currentSection.displayName || currentSection.sectionName || '', 100)
                          }
                          onClose={handleCloseTooltipRightPanel}
                        >
                          <Typography
                            variant="h6"
                            sx={{
                              fontWeight: 600,
                              fontSize: '1.125rem',
                              width: '100%',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {currentSection.displayName || currentSection.sectionName}
                          </Typography>
                        </Tooltip>
                      </Stack>
                      <Button
                        variant="contained"
                        startIcon={<FontAwesomeIcon icon={faPlus} />}
                        onClick={() => {
                          const count = (currentSection?.fields || []).filter(f => f.isDeleted !== true).length;
                          if (count >= 20) {
                            showSnackbar('error', 'Maximum fields are reached.');
                            return;
                          }
                          setOpenAddField(true);
                        }}
                      >
                        Add Field
                      </Button>
                    </Stack>

                    <Stack spacing={2}>
                      {currentSection?.fields
                        ?.filter(field => !field.isDeleted)
                        .map(field => (
                          <Card
                            key={field.id}
                            onDragOver={(currentSection.fields?.length || 0) > 1 ? e => handleFieldDragOver(e, field.id || '') : undefined}
                            onDragLeave={(currentSection.fields?.length || 0) > 1 ? handleFieldDragLeave : undefined}
                            onDrop={(currentSection.fields?.length || 0) > 1 ? e => handleFieldDrop(e, field.id || '') : undefined}
                            sx={{
                              p: 2,
                              border: '1px solid',
                              borderColor: 'divider',
                              opacity: (currentSection.fields?.length || 0) > 1 && draggedFieldId === field.id ? 0.5 : 1,
                              transform: (currentSection.fields?.length || 0) > 1 && dragOverFieldId === field.id ? 'scale(1.02)' : 'scale(1)',
                              transition: (currentSection.fields?.length || 0) > 1 ? 'all 0.2s ease-in-out' : 'none',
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
                            <Stack direction="row" justifyContent="space-between" alignItems="center">
                              <Stack spacing={1} direction="row" alignItems="center" sx={{ flex: 1, maxWidth: '98%' }}>
                                {(currentSection.fields?.length || 0) > 1 && (
                                  <IconButton
                                    className="actions-container"
                                    size="small"
                                    draggable
                                    onDragStart={e => handleFieldDragStart(e, field.id || '')}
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
                                  <Stack direction="row" alignItems="center" spacing={1}>
                                    <Tooltip
                                      title={field.displayName || field.fieldName}
                                      open={openTooltipFieldId === field.id}
                                      onOpen={() => handleOpenTooltipField(field.id || '', field.displayName || field.fieldName || '', 120)}
                                      onClose={handleCloseTooltipField}
                                    >
                                      <Typography
                                        variant="h6"
                                        sx={{
                                          maxWidth: '96%',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          whiteSpace: 'nowrap',
                                        }}
                                      >
                                        {field.displayName || field.fieldName}
                                      </Typography>
                                    </Tooltip>
                                  </Stack>

                                  <Stack direction="row" alignItems="center" spacing={1}>
                                    <Chip
                                      label={
                                        fieldTypes.find(t => t.id === field.dataType?.typeName)?.displayName ||
                                        field.dataType?.displayName ||
                                        field.dataType?.typeName
                                      }
                                      size="small"
                                      color="primary"
                                      variant="outlined"
                                    />
                                    {field.isRequired &&
                                      <Chip label="Required" size="small" color="error" variant="outlined" />}
                                    {field.showOnSummaryPage &&
                                      <Chip label="Show in Summary" size="small" color="success" variant="outlined" />}
                                    <FormControlLabel
                                      control={
                                        <Switch
                                          size="small"
                                          checked={field.showOnSummaryPage === true}
                                          onChange={e => {
                                            const next = e.target.checked;
                                            if (next) {
                                              // Only enforce the 8-field limit for non-repeatable sections
                                              if (currentSection?.isRepeatable !== true) {
                                                const currentCount = getSelectedSummaryFieldsCount();
                                                // If this field already counted, allow; otherwise enforce limit
                                                const wasSelected = field.showOnSummaryPage === true;
                                                const effectiveCount = wasSelected ? currentCount - 1 : currentCount;
                                                if (effectiveCount >= 8) {
                                                  showSnackbar('error', 'You can select up to 8 fields for the Location Summary display.');
                                                  return;
                                                }
                                              }
                                            }
                                            // Update this field within current section
                                            setSections(prev =>
                                              prev.map(s => {
                                                if (s.id !== currentSection?.id) return s;
                                                return {
                                                  ...s,
                                                  fields: (s.fields || []).map(f => (f.id === field.id ? {
                                                    ...f,
                                                    showOnSummaryPage: next,
                                                  } : f)),
                                                };
                                              }),
                                            );
                                          }}
                                        />
                                      }
                                      label="Show in Summary"
                                      sx={{ ml: 1 }}
                                    />
                                  </Stack>
                                </Stack>
                              </Stack>

                              <IconButton
                                size="small"
                                className="actions-container"
                                onClick={e => handleFieldMenuOpen(e, field.id || '')}
                                sx={{ color: 'text.secondary' }}
                              >
                                <FontAwesomeIcon icon={faEllipsisVertical} />
                              </IconButton>
                            </Stack>
                          </Card>
                        ))}
                      {(currentSection.fields.length === 0 || currentSection?.fields?.filter(field => !field.isDeleted).length == 0) && (
                        <Stack direction="column" alignItems="center" gap={2}>
                          <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                            <FontAwesomeIcon icon={faMemoCircleInfo} />
                          </SvgIcon>
                          <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                            No fields have been added to this section yet. Add fields to get started.
                          </Typography>
                        </Stack>
                      )}
                    </Stack>
                  </Stack>
                </Card>
              ) : (
                <Stack direction="column" alignItems="center" gap={2} justifyContent="center" height="100%">
                  <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                    <FontAwesomeIcon icon={faServer} />
                  </SvgIcon>
                  <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                    No sections have been created yet. Add a section to get started.
                  </Typography>
                </Stack>
              )}
            </Stack>
          </>
        ) : (
          <Stack justifyContent="center" gap={2} width={'100%'}>
            <Box display="flex" alignItems="center" flexDirection="column" gap={2}>
              <SvgIcon sx={{ fontSize: '4rem', color: 'text.secondary' }}>
                <FontAwesomeIcon icon={faServer} />
              </SvgIcon>
              <Box display="flex" flexDirection="column" alignItems="center" gap={0.5}>
                <Typography variant="h6" sx={{ color: 'text.primary', fontWeight: '600', fontSize: '1.25rem' }}>
                  No custom sections created yet.
                </Typography>
                <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                  Use the + Add Section button to create your first section.
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              startIcon={<FontAwesomeIcon icon={faPlus} />}
              onClick={() => {
                const activeSectionsCount = sections.filter(s => s.isDeleted !== true).length;
                if (activeSectionsCount >= 10) {
                  showSnackbar('error', 'Maximum sections are reached.');
                  return;
                }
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

      {/*{JSON.stringify(currentSection)}*/}
      <CustomDrawer
        isOpen={openAddField}
        onClose={() => setOpenAddField(false)}
        title={currentSection?.displayName || ''}
        subTitle="Add Field"
        titleColor="text.primary"
        subTitleVariant="subtitle1"
        subTitleColor="text.secondary"
        hideBackDrop={true}
        commentStyle={true}
        selectableBackground={true}
        drawerWidth={'350px'}
        content={
          <Stack gap={2}>
            <Scrollbar
              sx={{
                height: 'calc(100vh - 206px)',
                overflowX: 'hidden',
              }}
              autoHide={true}
            >
              <Stack spacing={2} sx={{ mt: '2px', px: '2px' }}>
                <Box>
                  <TextField
                    placeholder="Enter Field Name"
                    label="Field Name"
                    required
                    fullWidth
                    value={newField.displayName}
                    onChange={e => setNewField({ ...newField, displayName: e.target.value })}
                    inputProps={{ maxLength: 100 }}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    {newField.displayName?.length || 0}/100 characters
                  </Typography>
                </Box>

                <Box>
                  <FormControl fullWidth variant="filled">
                    <InputLabel id="select-label">Field Type</InputLabel>
                    <Select
                      labelId="select-label"
                      value={newField.dataType?.id}
                      onChange={e =>
                        setNewField({
                          ...newField,
                          dataType: {
                            id: e.target.value,
                            displayName: fieldTypes.find(t => t.id === e.target.value)?.displayName || e.target.value,
                          },
                        })
                      }
                      displayEmpty
                      required
                    >
                      {fieldTypes.map(type => (
                        <MenuItem key={type.id} value={type.id}>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            {iconMapping[type.typeName || ''] ? (
                              <>
                                <FontAwesomeIcon icon={iconMapping[type.typeName || 'circle-check']} />
                              </>
                            ) : (
                              <></>
                            )}

                            <Typography>{type.displayName}</Typography>
                          </Stack>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={newField.isRequired}
                      onChange={e =>
                        setNewField({
                          ...newField,
                          isRequired: e.target.checked,
                        })
                      }
                    />
                  }
                  label="Required field"
                />

                <Tooltip title="Enable this to display the field on the Location Summary view.">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={newField.showOnSummaryPage}
                        disabled={!newField.showOnSummaryPage && currentSection?.isRepeatable !== true && getSelectedSummaryFieldsCount() >= 8}
                        onChange={e => {
                          const next = e.target.checked;
                          if (next) {
                            // Only enforce the 8-field limit for non-repeatable sections
                            if (currentSection?.isRepeatable !== true) {
                              const currentCount = getSelectedSummaryFieldsCount();
                              if (currentCount >= 8) {
                                showSnackbar('error', 'You can select up to 8 fields for the Location Summary display.');
                                return; // do not enable
                              }
                            }
                          }
                          setNewField({
                            ...newField,
                            showOnSummaryPage: next,
                          });
                        }}
                      />
                    }
                    label="Show in Summary"
                  />
                </Tooltip>

                {/*{JSON.stringify(newField)}*/}

                {(newField.dataType?.id == '01JCNA1AAAAAAAAAAAAAAAAAWK' || newField.dataType?.displayName == 'Dropdown') && (
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                      Dropdown Options
                    </Typography>
                    <Stack spacing={2}>
                      <Stack direction="row" alignItems="flex-start" spacing={1}>
                        <Stack flex={1}>
                          <TextField
                            fullWidth
                            label="Add new option"
                            required
                            placeholder="Add new option"
                            inputProps={{ maxLength: 50 }}
                            value={newDropdownOption}
                            onChange={e => setNewDropdownOption(e.target.value)}
                            onKeyUp={e => {
                              if (e.key === 'Enter') {
                                handleAddDropdownOption(false);
                              }
                            }}
                          />
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                            {newDropdownOption.length}/50 characters
                          </Typography>
                        </Stack>
                        <Button
                          sx={{ mt: '8px !important' }}
                          variant="contained"
                          onClick={() => handleAddDropdownOption(false)}
                          disabled={!newDropdownOption.trim()}
                        >
                          Add
                        </Button>
                      </Stack>
                      {newField.dropdownGroup?.values?.map((option, index) => (
                        <Stack
                          key={index}
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          onDragOver={(newField.dropdownGroup?.values?.length || 0) > 1 ? e => handleDropdownOptionDragOver(e, index) : undefined}
                          onDragLeave={(newField.dropdownGroup?.values?.length || 0) > 1 ? handleDropdownOptionDragLeave : undefined}
                          onDrop={(newField.dropdownGroup?.values?.length || 0) > 1 ? e => handleDropdownOptionDrop(e, index) : undefined}
                          sx={{
                            opacity: (newField.dropdownGroup?.values?.length || 0) > 1 && draggedDropdownOptionIndex === index ? 0.5 : 1,
                            transform: (newField.dropdownGroup?.values?.length || 0) > 1 && dragOverDropdownOptionIndex === index ? 'scale(1.02)' : 'scale(1)',
                            transition: (newField.dropdownGroup?.values?.length || 0) > 1 ? 'all 0.2s ease-in-out' : 'none',
                            cursor: (newField.dropdownGroup?.values?.length || 0) > 1 ? 'grab' : 'default',
                            '&:active': {
                              cursor: (newField.dropdownGroup?.values?.length || 0) > 1 ? 'grabbing' : 'default',
                            },
                          }}
                        >
                          {(newField.dropdownGroup?.values?.length || 0) > 1 && (
                            <IconButton
                              size="small"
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
                            value={editingDropdownOptionIndex === index ? editingDropdownOptionValue : option.displayText || option.value}
                            disabled={editingDropdownOptionIndex !== index}
                            onChange={e => {
                              if (editingDropdownOptionIndex === index) {
                                setEditingDropdownOptionValue(e.target.value);
                              } else {
                                const updatedValues = [...(newField.dropdownGroup?.values || [])];
                                updatedValues[index] = {
                                  ...updatedValues[index],
                                  value: e.target.value,
                                  displayText: e.target.value,
                                };
                                setNewField({
                                  ...newField,
                                  dropdownGroup: {
                                    ...newField.dropdownGroup,
                                    values: updatedValues,
                                  },
                                });
                              }
                            }}
                            placeholder="Enter option"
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
                            <Stack direction="row" spacing={0.5}>
                              <IconButton
                                size="small"
                                onClick={handleUpdateDropdownOption}
                                disabled={!editingDropdownOptionValue.trim()}
                                sx={{ color: 'success.main' }}
                              >
                                <FontAwesomeIcon icon={faCheck} fontSize={16} />
                              </IconButton>
                              <IconButton size="small" onClick={handleCancelEditDropdownOption}
                                          sx={{ color: 'error.main' }}>
                                <FontAwesomeIcon icon={faTimes} fontSize={16} />
                              </IconButton>
                            </Stack>
                          ) : (
                            <IconButton size="small" onClick={e => handleDropdownOptionMenuOpen(e, index, false)}
                                        sx={{ color: 'text.secondary' }}>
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
            <Stack flexDirection="row" gap={1} alignItems="center" justifyContent="flex-end">
              <Button onClick={() => setOpenAddField(false)} variant="outlined">
                Cancel
              </Button>
              <Button
                onClick={handleAddField}
                variant="contained"
                disabled={
                  !newField.displayName?.trim() || (newField.dataType?.displayName == 'Dropdown' && (newField.dropdownGroup?.values?.length || 0) === 0)
                }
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
        title={currentSection?.sectionName || ''}
        subTitle="Edit Field"
        titleColor="text.primary"
        subTitleVariant="subtitle1"
        subTitleColor="text.secondary"
        hideBackDrop={true}
        commentStyle={true}
        selectableBackground={true}
        drawerWidth={'350px'}
        content={
          <Stack gap={2}>
            <Scrollbar
              sx={{
                height: 'calc(100vh - 206px)',
                overflowX: 'hidden',
              }}
              autoHide={true}
            >
              <Stack spacing={2} sx={{ mt: '2px', px: '2px' }}>
                <Box>
                  <TextField
                    placeholder="Enter field label"
                    label="Field Label"
                    fullWidth
                    value={editCustomField.displayName}
                    onChange={e =>
                      setEditCustomField({
                        ...editCustomField,
                        displayName: e.target.value,
                      })
                    }
                    inputProps={{ maxLength: 40 }}
                  />
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                    {editCustomField.displayName?.length || 0}/40 characters
                  </Typography>
                </Box>

                <Box>
                  <FormControl fullWidth variant="filled">
                    <InputLabel id="select-label">Field Type</InputLabel>
                    <Select
                      labelId="select-label"
                      placeholder="Select field type"
                      value={editCustomField.dataType?.id}
                      onChange={e =>
                        setEditCustomField({
                          ...editCustomField,
                          dataType: {
                            id: e.target.value,
                            displayName: fieldTypes.find(t => t.id === e.target.value)?.displayName || e.target.value,
                          },
                        })
                      }
                      displayEmpty
                    >
                      {fieldTypes.map(type => (
                        <MenuItem key={type.id} value={type.id}>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            {iconMapping[type.typeName || ''] ? (
                              <>
                                <FontAwesomeIcon icon={iconMapping[type.typeName || '']} />
                              </>
                            ) : (
                              <></>
                            )}

                            <Typography>{type.displayName}</Typography>
                          </Stack>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>

                <FormControlLabel
                  control={
                    <Checkbox
                      checked={editCustomField.isRequired}
                      onChange={e =>
                        setEditCustomField({
                          ...editCustomField,
                          isRequired: e.target.checked,
                        })
                      }
                    />
                  }
                  label="Required field"
                />
                <Tooltip title="Enable this to display the field on the Location Summary view.">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={editCustomField.showOnSummaryPage}
                        disabled={
                          !editCustomField.showOnSummaryPage &&
                          (() => {
                            const currentSectionRef = sections.find(s => s.id === selectedSection);
                            // Only enforce the 8-field limit for non-repeatable sections
                            if (currentSectionRef?.isRepeatable === true) {
                              return false;
                            }
                            const currentCount = getSelectedSummaryFieldsCount();
                            const wasSelected = currentSectionRef?.fields?.some(f => f.id === editingCustomFieldId && f.showOnSummaryPage === true);
                            const effectiveCount = wasSelected ? currentCount - 1 : currentCount;
                            return effectiveCount >= 8;
                          })()
                        }
                        onChange={e => {
                          const next = e.target.checked;
                          if (next) {
                            const currentSection = sections.find(s => s.id === selectedSection);
                            // Only enforce the 8-field limit for non-repeatable sections
                            if (currentSection?.isRepeatable !== true) {
                              const currentCount = getSelectedSummaryFieldsCount();
                              // If the field is currently not counted, adding would exceed if >=8
                              // When editing, we should also ignore this field if it was already selected.
                              const wasSelected = currentSection?.fields?.some(f => f.id === editingCustomFieldId && f.showOnSummaryPage === true);
                              const effectiveCount = wasSelected ? currentCount - 1 : currentCount;
                              if (effectiveCount >= 8) {
                                showSnackbar('error', 'You can select up to 8 fields for the Location Summary display.');
                                return;
                              }
                            }
                          }
                          setEditCustomField({
                            ...editCustomField,
                            showOnSummaryPage: next,
                          });
                        }}
                      />
                    }
                    label="Show in Summary"
                  />
                </Tooltip>

                {/*{JSON.stringify(editCustomField.dataType)}*/}

                {(editCustomField.dataType?.id == '01JCNA1AAAAAAAAAAAAAAAAAWK' || editCustomField.dataType?.displayName == 'Dropdown') && (
                  <Box sx={{ mb: 1.5 }}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                      Dropdown Options
                    </Typography>
                    <Stack spacing={2}>
                      <Stack direction="row" alignItems="flex-start" spacing={1}>
                        <Stack flex={1}>
                          <TextField
                            fullWidth
                            label="Add new option"
                            required
                            placeholder="Add new option"
                            inputProps={{ maxLength: 50 }}
                            value={editDropdownOption}
                            onChange={e => setEditDropdownOption(e.target.value)}
                            onKeyUp={e => {
                              if (e.key === 'Enter') {
                                handleAddDropdownOption(true);
                              }
                            }}
                          />
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
                            {editDropdownOption.length}/50 characters
                          </Typography>
                        </Stack>

                        <Button
                          sx={{ mt: '8px !important' }}
                          variant="contained"
                          onClick={() => handleAddDropdownOption(true)}
                          disabled={!editDropdownOption.trim()}
                        >
                          Add
                        </Button>
                      </Stack>
                      {editCustomField.dropdownGroup?.values.map((option, index) => (
                        <Stack
                          key={index}
                          direction="row"
                          alignItems="center"
                          spacing={1}
                          onDragOver={editCustomField.dropdownGroup?.values.length > 1 ? e => handleDropdownOptionDragOver(e, index) : undefined}
                          onDragLeave={editCustomField.dropdownGroup?.values.length > 1 ? handleDropdownOptionDragLeave : undefined}
                          onDrop={editCustomField.dropdownGroup?.values.length > 1 ? e => handleDropdownOptionDrop(e, index) : undefined}
                          sx={{
                            opacity: editCustomField.dropdownGroup?.values.length > 1 && draggedDropdownOptionIndex === index ? 0.5 : 1,
                            transform: editCustomField.dropdownGroup?.values.length > 1 && dragOverDropdownOptionIndex === index ? 'scale(1.02)' : 'scale(1)',
                            transition: editCustomField.dropdownGroup?.values.length > 1 ? 'all 0.2s ease-in-out' : 'none',
                            cursor: editCustomField.dropdownGroup?.values.length > 1 ? 'grab' : 'default',
                            '&:active': {
                              cursor: editCustomField.dropdownGroup?.values.length > 1 ? 'grabbing' : 'default',
                            },
                          }}
                        >
                          {editCustomField.dropdownGroup?.values.length > 1 && (
                            <IconButton
                              size="small"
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
                            value={editingDropdownOptionIndex === index ? editingDropdownOptionValue : option.displayText || option.value}
                            disabled={editingDropdownOptionIndex !== index}
                            onChange={e => {
                              if (editingDropdownOptionIndex === index) {
                                setEditingDropdownOptionValue(e.target.value);
                              } else {
                                const updatedValues = [...(editCustomField.dropdownGroup?.values || [])];
                                updatedValues[index] = {
                                  ...updatedValues[index],
                                  value: e.target.value,
                                  displayText: e.target.value,
                                };
                                setEditCustomField({
                                  ...editCustomField,
                                  dropdownGroup: {
                                    ...editCustomField.dropdownGroup,
                                    values: updatedValues,
                                  },
                                });
                              }
                            }}
                            placeholder="Enter option"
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
                            <Stack direction="row" spacing={0.5}>
                              <IconButton
                                size="small"
                                onClick={handleUpdateDropdownOption}
                                disabled={!editingDropdownOptionValue.trim()}
                                sx={{ color: 'success.main' }}
                              >
                                <FontAwesomeIcon icon={faCheck} fontSize={16} />
                              </IconButton>
                              <IconButton size="small" onClick={handleCancelEditDropdownOption}
                                          sx={{ color: 'error.main' }}>
                                <FontAwesomeIcon icon={faTimes} fontSize={16} />
                              </IconButton>
                            </Stack>
                          ) : (
                            <IconButton size="small" onClick={e => handleDropdownOptionMenuOpen(e, index, true)}
                                        sx={{ color: 'text.secondary' }}>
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
            <Stack flexDirection="row" gap={1} alignItems="center" justifyContent="flex-end">
              <Button onClick={() => setOpenEditField(false)} variant="outlined">
                Cancel
              </Button>
              <Button
                onClick={handleUpdateCustomField}
                variant="contained"
                disabled={
                  !editCustomField.displayName?.trim() ||
                  (editCustomField.dataType?.displayName == 'Dropdown' && (editCustomField.dropdownGroup?.values?.length || 0) === 0)
                }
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmationOpen} onClose={handleCancelDelete} aria-labelledby="delete-dialog-title"
              aria-describedby="delete-dialog-description">
        <DialogTitle id="delete-dialog-title">Delete Section</DialogTitle>
        <DialogContent>
          <DialogContentText id="delete-dialog-description">Deleting this section will remove all its fields.
            Continue?</DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelDelete} color="primary">
            Cancel
          </Button>
          <Button onClick={handleConfirmDelete} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};
