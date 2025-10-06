import React, {useState, useEffect, useRef} from 'react';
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
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import {Scrollbar} from 'src/components/scrollbar';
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
import {Avatar, SvgIcon, Switch, Tooltip, Menu} from '@mui/material';
import {Field, Section} from '@/types/location-types';
import {useUI} from 'src/lib/hooks/use-ui';

// Extended interfaces for UI state management
interface UIField extends Field {
    isSelected?: boolean;
}

interface UISection extends Section {
    isSelected?: boolean;
}

const fieldTypes = [
    {value: 'alphanumeric', label: 'Alphanumeric Text', icon: faEdit},
    {value: 'date', label: 'Date', icon: faCalendar},
    {value: 'dropdown', label: 'Dropdown', icon: faList},
    {value: 'image', label: 'Image', icon: faImage},
    {value: 'user', label: 'User picker', icon: faUser},
    {value: 'location', label: 'Location', icon: faMapMarkerAlt},
    {value: 'number', label: 'Number', icon: faEdit},
    {value: 'email', label: 'Email', icon: faEdit},
    {value: 'phone', label: 'Phone', icon: faEdit},
];

const initialSections: UISection[] = [];

interface EntityCustomFieldsProps {
    userDefinedOpenFields?: Section[];
    onSectionsChange?: (sections: Section[], isDirty: boolean) => void;
}

export const EntityCustomFields = ({userDefinedOpenFields, onSectionsChange}: EntityCustomFieldsProps) => {
    const {showSnackbar} = useUI();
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
        dataType: {typeName: 'alphanumeric', displayName: 'Alphanumeric Text'},
        isRequired: false,
        showOnSummaryPage: false,
        dropdownGroup: {values: []},
    });
    const [editCustomField, setEditCustomField] = useState<Partial<UIField>>({
        displayName: '',
        dataType: {typeName: 'alphanumeric', displayName: 'Alphanumeric Text'},
        isRequired: false,
        showOnSummaryPage: false,
        dropdownGroup: {values: []},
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
    const [dropdownOptionMenuAnchor, setDropdownOptionMenuAnchor] = useState<null | HTMLElement>(
        null
    );
    const [selectedDropdownOptionForMenu, setSelectedDropdownOptionForMenu] = useState<{
        index: number;
        isEdit: boolean;
    } | null>(null);
    const [editingDropdownOptionIndex, setEditingDropdownOptionIndex] = useState<number | null>(null);
    const [editingDropdownOptionValue, setEditingDropdownOptionValue] = useState('');
    const [draggedDropdownOptionIndex, setDraggedDropdownOptionIndex] = useState<number | null>(null);
    const [dragOverDropdownOptionIndex, setDragOverDropdownOptionIndex] = useState<number | null>(
        null
    );
    const [openTooltipSectionId, setOpenTooltipSectionId] = useState<string | null>(null);
    const [openTooltipRightPanelId, setOpenTooltipRightPanelId] = useState<string | null>(null);
    const [openTooltipFieldId, setOpenTooltipFieldId] = useState<string | null>(null);

    // State to track original data and dirty state
    const [originalSections, setOriginalSections] = useState<Section[]>([]);
    const [isSectionsDirty, setIsSectionsDirty] = useState<boolean>(false);

    // Set sections from parent component data
    useEffect(() => {
        if (userDefinedOpenFields && userDefinedOpenFields.length > 0) {
            setSections(userDefinedOpenFields);
            // Store original data for comparison (deep copy)
            setOriginalSections(JSON.parse(JSON.stringify(userDefinedOpenFields)));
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


    const handleAddDropdownOption = (isEdit: boolean = false) => {
        const option = isEdit ? editDropdownOption : newDropdownOption;
        if (option.trim()) {
            const trimmedOption = option.trim();

            // Check for duplicates
            const existingValues = isEdit
                ? editCustomField.dropdownGroup?.values || []
                : newField.dropdownGroup?.values || [];

            const isDuplicate = existingValues.some(
                (val) => val.value?.toLowerCase() === trimmedOption.toLowerCase() ||
                    val.displayText?.toLowerCase() === trimmedOption.toLowerCase()
            );

            if (isDuplicate) {
                showSnackbar('error', 'Dropdown option with same name already exists. Try changing the option name.');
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
            const updatedSections = sections.map((section) => ({...section, isSelected: false}));
            setSections([...updatedSections, newSection]);
            setSelectedSection(newSectionId);

            setNewSectionName('');
            setNewSectionRepeatable(false);
            setNewSectionShowInSummary(false);
            setShowAddSectionForm(false);
        }
    };

    const handleDeleteSection = (sectionId: string) => {
        setSections(sections.filter((s) => s.id !== sectionId));
        if (selectedSection === sectionId) {
            setSelectedSection(sections.length > 1 ? sections[0].id || '' : '');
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
        setSections(sections.map((s) => ({...s, isSelected: s.id === sectionId})));
        setSelectedSection(sectionId);
    };

    const handleAddField = () => {
        if (newField.displayName?.trim()) {
            const updatedSections = sections.map((section) => {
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

                    return {...section, fields: [...(section.fields || []), newFieldObj]};
                }
                return section;
            });
            setSections(updatedSections);
            setNewField({
                displayName: '',
                dataType: {typeName: 'alphanumeric', displayName: 'Alphanumeric Text'},
                isRequired: false,
                showOnSummaryPage: false,
                dropdownGroup: {values: []},
            });
            setNewDropdownOption('');
            setOpenAddField(false);
        }
    };

    const handleDeleteField = (fieldId: string) => {
        const updatedSections = sections.map((section) => {
            if (section.id === selectedSection) {
                return {...section, fields: section.fields?.filter((f) => f.id !== fieldId) || []};
            }
            return section;
        });
        setSections(updatedSections);
    };

    const handleEditCustomField = (fieldId: string) => {
        const currentSection = sections.find((s) => s.id === selectedSection);
        const field = currentSection?.fields?.find((f) => f.id === fieldId);
        if (field) {
            setEditCustomField({
                displayName: field.displayName,
                dataType: field.dataType,
                isRequired: field.isRequired,
                showOnSummaryPage: field.showOnSummaryPage,
                dropdownGroup: field.dropdownGroup || {values: []},
            });
            setEditingCustomFieldId(fieldId);
            setOpenEditField(true);
        }
    };

    const handleUpdateCustomField = () => {
        if (editCustomField.displayName?.trim() && editingCustomFieldId) {
            const updatedSections = sections.map((section) => {
                if (section.id === selectedSection) {
                    return {
                        ...section,
                        fields: section.fields?.map((f) =>
                            f.id === editingCustomFieldId ? {...f, ...editCustomField} : f
                        ) || [],
                    };
                }
                return section;
            });
            setSections(updatedSections);
            setOpenEditField(false);
            setEditingCustomFieldId(null);
            setEditCustomField({
                displayName: '',
                dataType: {typeName: 'alphanumeric', displayName: 'Alphanumeric Text'},
                isRequired: false,
                showOnSummaryPage: false,
                dropdownGroup: {values: []},
            });
            setEditDropdownOption('');
        }
    };

    const handleEditSection = (sectionId: string) => {
        const section = sections.find((s) => s.id === sectionId);
        if (section) {
            setEditSectionName(section.displayName || section.sectionName || '');
            setEditSectionRepeatable(section.isRepeatable || false);
            setEditSectionShowInSummary(section.showOnSummaryPage || false);
            setEditingSectionId(sectionId);
        }
    };

    const handleUpdateSection = () => {
        if (editSectionName.trim() && editingSectionId) {
            const updatedSections = sections.map((section) =>
                section.id === editingSectionId
                    ? {
                        ...section,
                        sectionName: editSectionName.toLowerCase().replace(/\s+/g, '_'),
                        displayName: editSectionName,
                        isRepeatable: editSectionRepeatable,
                        showOnSummaryPage: editSectionShowInSummary,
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
            handleDeleteSection(selectedSectionForMenu);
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
            const sectionToClone = sections.find((s) => s.id === selectedSectionForMenu);
            if (sectionToClone) {
                const newSectionId = generateId();
                const sectionDisplayName = sectionToClone.displayName || sectionToClone.sectionName || 'Section';
                const clonedSection: UISection = {
                    ...sectionToClone,
                    id: newSectionId,
                    sectionName: `${sectionToClone.sectionName}_copy`,
                    displayName: `${sectionDisplayName} (Copy)`,
                    isSelected: true,
                    sortOrder: sections.length,
                    fields: sectionToClone.fields?.map((field) => ({
                        ...field,
                        id: generateId(),
                    })) || [],
                };

                // Update all existing sections to be unselected and add the cloned section
                const updatedSections = sections.map((section) => ({...section, isSelected: false}));
                setSections([...updatedSections, clonedSection]);
                setSelectedSection(newSectionId);
            }
        }
        handleSectionMenuClose();
    };

    const handleCloneField = () => {
        if (selectedFieldForMenu) {
            const currentSection = sections.find((s) => s.id === selectedSection);
            const fieldToClone = currentSection?.fields?.find((f) => f.id === selectedFieldForMenu);

            if (currentSection && fieldToClone) {
                const newFieldId = generateId();
                const fieldDisplayName = fieldToClone.displayName || fieldToClone.fieldName || 'Field';

                // Clone dropdown options with new IDs and "(Copy)" appended to names
                let clonedDropdownGroup = fieldToClone.dropdownGroup;
                if (fieldToClone.dataType?.typeName === 'dropdown' && fieldToClone.dropdownGroup?.values) {
                    clonedDropdownGroup = {
                        ...fieldToClone.dropdownGroup,
                        id: generateId(),
                        values: fieldToClone.dropdownGroup.values.map((value) => ({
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

                const updatedSections = sections.map((section) => {
                    if (section.id === selectedSection) {
                        return {...section, fields: [...(section.fields || []), clonedField]};
                    }
                    return section;
                });
                setSections(updatedSections);
            }
        }
        handleFieldMenuClose();
    };

    const handleDropdownOptionMenuOpen = (
        event: React.MouseEvent<HTMLElement>,
        index: number,
        isEdit: boolean
    ) => {
        event.stopPropagation();
        setDropdownOptionMenuAnchor(event.currentTarget);
        setSelectedDropdownOptionForMenu({index, isEdit});
    };

    const handleDropdownOptionMenuClose = () => {
        setDropdownOptionMenuAnchor(null);
        setSelectedDropdownOptionForMenu(null);
    };

    const handleEditDropdownOption = () => {
        if (selectedDropdownOptionForMenu) {
            const {index, isEdit} = selectedDropdownOptionForMenu;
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
            const existingValues = isEdit
                ? editCustomField.dropdownGroup?.values || []
                : newField.dropdownGroup?.values || [];

            const isDuplicate = existingValues.some(
                (val, idx) => idx !== index &&
                    (val.value?.toLowerCase() === trimmedValue.toLowerCase() ||
                        val.displayText?.toLowerCase() === trimmedValue.toLowerCase())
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
                    dropdownGroup: {...editCustomField.dropdownGroup, values: updatedValues},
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
                    dropdownGroup: {...newField.dropdownGroup, values: updatedValues},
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
            const {index, isEdit} = selectedDropdownOptionForMenu;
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
                const reorderedValues = newValues.map((val, idx) => ({...val, sortOrder: idx}));

                if (isEdit) {
                    setEditCustomField({
                        ...editCustomField,
                        dropdownGroup: {...editCustomField.dropdownGroup, values: reorderedValues},
                    });
                } else {
                    setNewField({
                        ...newField,
                        dropdownGroup: {...newField.dropdownGroup, values: reorderedValues},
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
            const draggedIndex = sections.findIndex((s) => s.id === draggedId);
            const targetIndex = sections.findIndex((s) => s.id === targetSectionId);

            if (draggedIndex !== -1 && targetIndex !== -1) {
                const newSections = [...sections];
                const [draggedSection] = newSections.splice(draggedIndex, 1);
                newSections.splice(targetIndex, 0, draggedSection);
                // Update sort orders
                const reorderedSections = newSections.map((section, idx) => ({...section, sortOrder: idx}));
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

    const handleFieldDrop = (e: React.DragEvent, targetFieldId: string) => {
        e.preventDefault();
        const draggedId = draggedFieldId;

        if (draggedId && draggedId !== targetFieldId) {
            const currentSection = sections.find((s) => s.id === selectedSection);
            if (currentSection && currentSection.fields) {
                const draggedIndex = currentSection.fields.findIndex((f) => f.id === draggedId);
                const targetIndex = currentSection.fields.findIndex((f) => f.id === targetFieldId);

                if (draggedIndex !== -1 && targetIndex !== -1) {
                    const updatedSections = sections.map((section) => {
                        if (section.id === selectedSection) {
                            const newFields = [...(section.fields || [])];
                            const [draggedField] = newFields.splice(draggedIndex, 1);
                            newFields.splice(targetIndex, 0, draggedField);
                            // Update sort orders
                            const reorderedFields = newFields.map((field, idx) => ({...field, sortOrder: idx}));
                            return {...section, fields: reorderedFields};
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

    const currentSection = sections.find((s) => s.id === selectedSection);

    return (
        <>
            <Stack
                direction="row"
                gap={2}
            >
                {sections.length > 0 || hideEmptyState ? (
                    <>
                        <Stack width={'30%'}>
                            <Card sx={{p: 2, height: 'fit-content'}}>
                                <Stack spacing={2}>
                                    <Stack
                                        direction="row"
                                        spacing={1}
                                        alignItems="center"
                                        justifyContent="space-between"
                                    >
                                        <Typography
                                            variant="subtitle1"
                                            sx={{fontWeight: '600'}}
                                        >
                                            Sections
                                        </Typography>
                                        <Button
                                            variant="contained"
                                            startIcon={<FontAwesomeIcon icon={faPlus}/>}
                                            onClick={() => setShowAddSectionForm(true)}
                                            sx={{alignSelf: 'flex-start'}}
                                        >
                                            Add Section
                                        </Button>
                                    </Stack>
                                    {showAddSectionForm && (
                                        <Card sx={{p: 2, border: '1px solid', borderColor: 'divider'}}>
                                            <Stack spacing={2}>
                                                <TextField
                                                    placeholder="Enter section name"
                                                    label="Section Name"
                                                    required
                                                    value={newSectionName}
                                                    onChange={(e) => setNewSectionName(e.target.value)}
                                                    inputProps={{maxLength: 70}}
                                                />
                                                <Typography
                                                    variant="caption"
                                                    color="text.secondary"
                                                >
                                                    {newSectionName.length}/70 characters
                                                </Typography>
                                                <Tooltip
                                                    title="Enables adding more than one instance of this section when filling the form.">
                                                    <FormControlLabel
                                                        control={
                                                            <Checkbox
                                                                checked={newSectionRepeatable}
                                                                onChange={(e) => setNewSectionRepeatable(e.target.checked)}
                                                            />
                                                        }
                                                        label="Repeatable section"
                                                    />
                                                </Tooltip>
                                                <Tooltip
                                                    title="Enable this to display the section on the Location Summary view.">
                                                    <FormControlLabel
                                                        control={
                                                            <Switch
                                                                checked={newSectionShowInSummary}
                                                                onChange={(e) => setNewSectionShowInSummary(e.target.checked)}
                                                            />
                                                        }
                                                        label="Show in Summary"
                                                    />
                                                </Tooltip>
                                                <Stack
                                                    direction="row"
                                                    spacing={1}
                                                >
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
                                                    <Button
                                                        variant="contained"
                                                        onClick={handleAddSection}
                                                        disabled={!newSectionName.trim()}
                                                    >
                                                        Add
                                                    </Button>
                                                </Stack>
                                            </Stack>
                                        </Card>
                                    )}
                                    <Stack spacing={1}>
                                        {sections.map((section) => (
                                            <div key={section.id}>
                                                {editingSectionId === section.id ? (
                                                    <Card sx={{p: 2, border: '1px solid', borderColor: 'divider'}}>
                                                        <Stack spacing={2}>
                                                            <TextField
                                                                placeholder="Enter section name"
                                                                label="Section Name"
                                                                required
                                                                value={editSectionName}
                                                                onChange={(e) => setEditSectionName(e.target.value)}
                                                                inputProps={{maxLength: 70}}
                                                            />
                                                            <Typography
                                                                variant="caption"
                                                                color="text.secondary"
                                                            >
                                                                {editSectionName.length}/70 characters
                                                            </Typography>
                                                            <Tooltip
                                                                title="Enables adding more than one instance of this section when filling the form.">
                                                                <FormControlLabel
                                                                    control={
                                                                        <Checkbox
                                                                            checked={editSectionRepeatable}
                                                                            onChange={(e) => setEditSectionRepeatable(e.target.checked)}
                                                                        />
                                                                    }
                                                                    label="Repeatable section"
                                                                />
                                                            </Tooltip>
                                                            <Tooltip
                                                                title="Enable this to display the section on the Location Summary view.">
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
                                                            </Tooltip>
                                                            <Stack
                                                                direction="row"
                                                                spacing={1}
                                                            >
                                                                <Button
                                                                    variant="outlined"
                                                                    onClick={handleCancelEditSection}
                                                                >
                                                                    Cancel
                                                                </Button>
                                                                <Button
                                                                    variant="contained"
                                                                    onClick={handleUpdateSection}
                                                                    disabled={!editSectionName.trim()}
                                                                >
                                                                    Update
                                                                </Button>
                                                            </Stack>
                                                        </Stack>
                                                    </Card>
                                                ) : (
                                                    <Card
                                                        onDragOver={(e) => handleSectionDragOver(e, section.id)}
                                                        onDragLeave={handleSectionDragLeave}
                                                        onDrop={(e) => handleSectionDrop(e, section.id)}
                                                        sx={{
                                                            p: 2,
                                                            border: section.isSelected ? '2px solid' : '1px solid',
                                                            borderColor: section.isSelected ? 'primary.main' : 'divider',
                                                            backgroundColor: section.isSelected
                                                                ? 'primary.50'
                                                                : 'background.paper',
                                                            opacity: draggedSectionId === section.id ? 0.5 : 1,
                                                            transform:
                                                                dragOverSectionId === section.id ? 'scale(1.02)' : 'scale(1)',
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
                                                        <Stack
                                                            direction="row"
                                                            justifyContent="space-between"
                                                            alignItems="center"
                                                        >
                                                            <Stack
                                                                direction="row"
                                                                alignItems="center"
                                                                spacing={1}
                                                                sx={{width: '96%'}}
                                                            >
                                                                {sections.length > 1 && (
                                                                    <IconButton
                                                                        className="actions-container"
                                                                        size="small"
                                                                        draggable
                                                                        onDragStart={(e) => handleSectionDragStart(e, section.id)}
                                                                        sx={{
                                                                            color: 'text.secondary',
                                                                            cursor: 'grab',
                                                                            '&:active': {
                                                                                cursor: 'grabbing',
                                                                            },
                                                                        }}
                                                                        onMouseDown={(e) => e.stopPropagation()}
                                                                        onClick={(e) => e.stopPropagation()}
                                                                    >
                                                                        <FontAwesomeIcon icon={faGripDotsVertical}/>
                                                                    </IconButton>
                                                                )}
                                                                <Stack
                                                                    sx={{width: '90%'}}
                                                                    spacing={1}
                                                                >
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
                                                                    <Stack
                                                                        direction="row"
                                                                        spacing={1}
                                                                        alignItems="center"
                                                                    >
                                                                        <Typography
                                                                            variant="body2"
                                                                            color="text.secondary"
                                                                        >
                                                                            {section.fields?.length || 0} fields
                                                                        </Typography>
                                                                        {section.isRepeatable && (
                                                                            <Chip
                                                                                label="Repeatable"
                                                                                size="small"
                                                                                color="info"
                                                                                variant="outlined"
                                                                                sx={{
                                                                                    fontSize: '0.75rem',
                                                                                    height: '20px'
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
                                                                                    height: '20px'
                                                                                }}
                                                                            />
                                                                        )}
                                                                    </Stack>
                                                                </Stack>
                                                            </Stack>
                                                            <IconButton
                                                                size="small"
                                                                className="actions-container"
                                                                onClick={(e) => handleSectionMenuOpen(e, section.id)}
                                                                sx={{color: 'text.secondary'}}
                                                            >
                                                                <FontAwesomeIcon icon={faEllipsisVertical}/>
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
                                <Card sx={{p: 3}}>
                                    <Stack spacing={3}>
                                        <Stack
                                            direction="row"
                                            justifyContent="space-between"
                                            alignItems="center"
                                        >
                                            <Stack sx={{width: 'calc(100% - 140px)'}}>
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
                                                startIcon={<FontAwesomeIcon icon={faPlus}/>}
                                                onClick={() => setOpenAddField(true)}
                                            >
                                                Add Field
                                            </Button>
                                        </Stack>

                                        <Stack spacing={2}>
                                            {currentSection.fields?.map((field) => (
                                                <Card
                                                    key={field.id}
                                                    onDragOver={
                                                        (currentSection.fields?.length || 0) > 1
                                                            ? (e) => handleFieldDragOver(e, field.id || '')
                                                            : undefined
                                                    }
                                                    onDragLeave={
                                                        (currentSection.fields?.length || 0) > 1 ? handleFieldDragLeave : undefined
                                                    }
                                                    onDrop={
                                                        (currentSection.fields?.length || 0) > 1
                                                            ? (e) => handleFieldDrop(e, field.id || '')
                                                            : undefined
                                                    }
                                                    sx={{
                                                        p: 2,
                                                        border: '1px solid',
                                                        borderColor: 'divider',
                                                        opacity:
                                                            (currentSection.fields?.length || 0) > 1 && draggedFieldId === field.id
                                                                ? 0.5
                                                                : 1,
                                                        transform:
                                                            (currentSection.fields?.length || 0) > 1 && dragOverFieldId === field.id
                                                                ? 'scale(1.02)'
                                                                : 'scale(1)',
                                                        transition:
                                                            (currentSection.fields?.length || 0) > 1 ? 'all 0.2s ease-in-out' : 'none',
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
                                                    <Stack
                                                        direction="row"
                                                        justifyContent="space-between"
                                                        alignItems="center"
                                                    >
                                                        <Stack
                                                            spacing={1}
                                                            direction="row"
                                                            alignItems="center"
                                                            sx={{flex: 1, maxWidth: '98%'}}
                                                        >
                                                            {(currentSection.fields?.length || 0) > 1 && (
                                                                <IconButton
                                                                    className="actions-container"
                                                                    size="small"
                                                                    draggable
                                                                    onDragStart={(e) => handleFieldDragStart(e, field.id || '')}
                                                                    sx={{
                                                                        color: 'text.secondary',
                                                                        cursor: 'grab',
                                                                        '&:active': {
                                                                            cursor: 'grabbing',
                                                                        },
                                                                    }}
                                                                    onMouseDown={(e) => e.stopPropagation()}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                >
                                                                    <FontAwesomeIcon icon={faGripDotsVertical}/>
                                                                </IconButton>
                                                            )}
                                                            <Stack
                                                                mt={'0 !important'}
                                                                sx={{width: '100%'}}
                                                                spacing={1}
                                                            >
                                                                <Stack
                                                                    direction="row"
                                                                    alignItems="center"
                                                                    spacing={1}
                                                                >
                                                                    <Tooltip
                                                                        title={field.displayName || field.fieldName}
                                                                        open={openTooltipFieldId === field.id}
                                                                        onOpen={() =>
                                                                            handleOpenTooltipField(field.id || '', field.displayName || field.fieldName || '', 120)
                                                                        }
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

                                                                <Stack
                                                                    direction="row"
                                                                    alignItems="center"
                                                                    spacing={1}
                                                                >
                                                                    <Chip
                                                                        label={
                                                                            fieldTypes.find((t) => t.value === field.dataType?.typeName)?.label ||
                                                                            field.dataType?.displayName ||
                                                                            field.dataType?.typeName
                                                                        }
                                                                        size="small"
                                                                        color="primary"
                                                                        variant="outlined"
                                                                    />
                                                                    {field.isRequired && (
                                                                        <Chip
                                                                            label="Required"
                                                                            size="small"
                                                                            color="error"
                                                                            variant="outlined"
                                                                        />
                                                                    )}
                                                                    {field.showOnSummaryPage && (
                                                                        <Chip
                                                                            label="Show in Summary"
                                                                            size="small"
                                                                            color="success"
                                                                            variant="outlined"
                                                                        />
                                                                    )}
                                                                </Stack>
                                                            </Stack>
                                                        </Stack>

                                                        <IconButton
                                                            size="small"
                                                            className="actions-container"
                                                            onClick={(e) => handleFieldMenuOpen(e, field.id || '')}
                                                            sx={{color: 'text.secondary'}}
                                                        >
                                                            <FontAwesomeIcon icon={faEllipsisVertical}/>
                                                        </IconButton>
                                                    </Stack>
                                                </Card>
                                            ))}
                                            {currentSection.fields.length === 0 && (
                                                <Stack
                                                    direction="column"
                                                    alignItems="center"
                                                    gap={2}
                                                >
                                                    <SvgIcon sx={{fontSize: '4rem', color: 'text.secondary'}}>
                                                        <FontAwesomeIcon icon={faMemoCircleInfo}/>
                                                    </SvgIcon>
                                                    <Typography
                                                        variant="h6"
                                                        sx={{color: 'text.secondary'}}
                                                    >
                                                        No fields have been added to this section yet. Add fields to get
                                                        started.
                                                    </Typography>
                                                </Stack>
                                            )}
                                        </Stack>
                                    </Stack>
                                </Card>
                            ) : (
                                <Stack
                                    direction="column"
                                    alignItems="center"
                                    gap={2}
                                    justifyContent="center"
                                    height="100%"
                                >
                                    <SvgIcon sx={{fontSize: '4rem', color: 'text.secondary'}}>
                                        <FontAwesomeIcon icon={faServer}/>
                                    </SvgIcon>
                                    <Typography
                                        variant="h6"
                                        sx={{color: 'text.secondary'}}
                                    >
                                        No sections have been created yet. Add a section to get started.
                                    </Typography>
                                </Stack>
                            )}
                        </Stack>
                    </>
                ) : (
                    <Stack
                        justifyContent="center"
                        gap={2}
                        width={'100%'}
                    >
                        <Box
                            display="flex"
                            alignItems="center"
                            flexDirection="column"
                            gap={2}
                        >
                            <SvgIcon sx={{fontSize: '4rem', color: 'text.secondary'}}>
                                <FontAwesomeIcon icon={faServer}/>
                            </SvgIcon>
                            <Box
                                display="flex"
                                flexDirection="column"
                                alignItems="center"
                                gap={0.5}
                            >
                                <Typography
                                    variant="h6"
                                    sx={{color: 'text.primary', fontWeight: '600', fontSize: '1.25rem'}}
                                >
                                    No custom sections created yet.
                                </Typography>
                                <Typography
                                    variant="h6"
                                    sx={{color: 'text.secondary'}}
                                >
                                    Use the + Add Section button to create your first section.
                                </Typography>
                            </Box>
                        </Box>
                        <Button
                            variant="contained"
                            startIcon={<FontAwesomeIcon icon={faPlus}/>}
                            onClick={() => {
                                setShowAddSectionForm(true);
                                setHideEmptyState(true);
                            }}
                            sx={{alignSelf: 'center'}}
                        >
                            Add Section
                        </Button>
                    </Stack>
                )}
            </Stack>

            <CustomDrawer
                isOpen={openAddField}
                onClose={() => setOpenAddField(false)}
                title={currentSection?.sectionName || ''}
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
                            <Stack
                                spacing={2}
                                sx={{mt: '2px', px: '2px'}}
                            >
                                <Box>
                                    <TextField
                                        placeholder="Enter Field Name"
                                        label="Field Name"
                                        required
                                        fullWidth
                                        value={newField.displayName}
                                        onChange={(e) => setNewField({...newField, displayName: e.target.value})}
                                        inputProps={{maxLength: 100}}
                                    />
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{mt: 0.5, display: 'block'}}
                                    >
                                        {newField.displayName?.length || 0}/100 characters
                                    </Typography>
                                </Box>

                                <Box>
                                    <FormControl
                                        fullWidth
                                        variant="filled"
                                    >
                                        <InputLabel id="select-label">Field Type</InputLabel>
                                        <Select
                                            labelId="select-label"
                                            value={newField.dataType?.typeName}
                                            onChange={(e) => setNewField({
                                                ...newField,
                                                dataType: {
                                                    typeName: e.target.value,
                                                    displayName: fieldTypes.find(t => t.value === e.target.value)?.label || e.target.value
                                                }
                                            })}
                                            displayEmpty
                                            required
                                        >
                                            {fieldTypes.map((type) => (
                                                <MenuItem
                                                    key={type.value}
                                                    value={type.value}
                                                >
                                                    <Stack
                                                        direction="row"
                                                        alignItems="center"
                                                        spacing={1}
                                                    >
                                                        <FontAwesomeIcon icon={type.icon}/>
                                                        <Typography>{type.label}</Typography>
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
                                            onChange={(e) => setNewField({...newField, isRequired: e.target.checked})}
                                        />
                                    }
                                    label="Required field"
                                />

                                <Tooltip title="Enable this to display the field on the Location Summary view.">
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={newField.showOnSummaryPage}
                                                onChange={(e) =>
                                                    setNewField({...newField, showOnSummaryPage: e.target.checked})
                                                }
                                            />
                                        }
                                        label="Show in Summary"
                                    />
                                </Tooltip>

                                {newField.dataType?.typeName === 'dropdown' && (
                                    <Box>
                                        <Typography
                                            variant="subtitle2"
                                            sx={{mb: 1}}
                                        >
                                            Dropdown Options
                                        </Typography>
                                        <Stack spacing={2}>
                                            <Stack
                                                direction="row"
                                                alignItems="flex-start"
                                                spacing={1}
                                            >
                                                <Stack flex={1}>
                                                    <TextField
                                                        fullWidth
                                                        label="Add new option"
                                                        required
                                                        placeholder="Add new option"
                                                        inputProps={{maxLength: 50}}
                                                        value={newDropdownOption}
                                                        onChange={(e) => setNewDropdownOption(e.target.value)}
                                                        onKeyUp={(e) => {
                                                            if (e.key === 'Enter') {
                                                                handleAddDropdownOption(false);
                                                            }
                                                        }}
                                                    />
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                        sx={{mt: 0.5, display: 'block'}}
                                                    >
                                                        {newDropdownOption.length}/50 characters
                                                    </Typography>
                                                </Stack>
                                                <Button
                                                    sx={{mt: '8px !important'}}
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
                                                    onDragOver={
                                                        (newField.dropdownGroup?.values?.length || 0) > 1
                                                            ? (e) => handleDropdownOptionDragOver(e, index)
                                                            : undefined
                                                    }
                                                    onDragLeave={
                                                        (newField.dropdownGroup?.values?.length || 0) > 1
                                                            ? handleDropdownOptionDragLeave
                                                            : undefined
                                                    }
                                                    onDrop={
                                                        (newField.dropdownGroup?.values?.length || 0) > 1
                                                            ? (e) => handleDropdownOptionDrop(e, index)
                                                            : undefined
                                                    }
                                                    sx={{
                                                        opacity:
                                                            (newField.dropdownGroup?.values?.length || 0) > 1 &&
                                                            draggedDropdownOptionIndex === index
                                                                ? 0.5
                                                                : 1,
                                                        transform:
                                                            (newField.dropdownGroup?.values?.length || 0) > 1 &&
                                                            dragOverDropdownOptionIndex === index
                                                                ? 'scale(1.02)'
                                                                : 'scale(1)',
                                                        transition:
                                                            (newField.dropdownGroup?.values?.length || 0) > 1 ? 'all 0.2s ease-in-out' : 'none',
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
                                                            onDragStart={(e) => handleDropdownOptionDragStart(e, index)}
                                                            sx={{
                                                                color: 'text.secondary',
                                                                cursor: 'grab',
                                                                '&:active': {
                                                                    cursor: 'grabbing',
                                                                },
                                                            }}
                                                            onMouseDown={(e) => e.stopPropagation()}
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            <FontAwesomeIcon icon={faGripDotsVertical}/>
                                                        </IconButton>
                                                    )}
                                                    <TextField
                                                        fullWidth
                                                        value={
                                                            editingDropdownOptionIndex === index
                                                                ? editingDropdownOptionValue
                                                                : (option.displayText || option.value)
                                                        }
                                                        disabled={editingDropdownOptionIndex !== index}
                                                        onChange={(e) => {
                                                            if (editingDropdownOptionIndex === index) {
                                                                setEditingDropdownOptionValue(e.target.value);
                                                            } else {
                                                                const updatedValues = [...(newField.dropdownGroup?.values || [])];
                                                                updatedValues[index] = {
                                                                    ...updatedValues[index],
                                                                    value: e.target.value,
                                                                    displayText: e.target.value
                                                                };
                                                                setNewField({
                                                                    ...newField,
                                                                    dropdownGroup: {
                                                                        ...newField.dropdownGroup,
                                                                        values: updatedValues
                                                                    }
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
                                                        <Stack
                                                            direction="row"
                                                            spacing={0.5}
                                                        >
                                                            <IconButton
                                                                size="small"
                                                                onClick={handleUpdateDropdownOption}
                                                                disabled={!editingDropdownOptionValue.trim()}
                                                                sx={{color: 'success.main'}}
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={faCheck}
                                                                    fontSize={16}
                                                                />
                                                            </IconButton>
                                                            <IconButton
                                                                size="small"
                                                                onClick={handleCancelEditDropdownOption}
                                                                sx={{color: 'error.main'}}
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={faTimes}
                                                                    fontSize={16}
                                                                />
                                                            </IconButton>
                                                        </Stack>
                                                    ) : (
                                                        <IconButton
                                                            size="small"
                                                            onClick={(e) => handleDropdownOptionMenuOpen(e, index, false)}
                                                            sx={{color: 'text.secondary'}}
                                                        >
                                                            <FontAwesomeIcon icon={faEllipsisVertical}/>
                                                        </IconButton>
                                                    )}
                                                </Stack>
                                            ))}
                                        </Stack>
                                    </Box>
                                )}
                            </Stack>
                        </Scrollbar>
                        <Stack
                            flexDirection="row"
                            gap={1}
                            alignItems="center"
                            justifyContent="flex-end"
                        >
                            <Button
                                onClick={() => setOpenAddField(false)}
                                variant="outlined"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleAddField}
                                variant="contained"
                                disabled={
                                    !newField.displayName?.trim() ||
                                    (newField.dataType?.typeName === 'dropdown' && (newField.dropdownGroup?.values?.length || 0) === 0)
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
                            <Stack
                                spacing={2}
                                sx={{mt: '2px', px: '2px'}}
                            >
                                <Box>
                                    <TextField
                                        placeholder="Enter field label"
                                        label="Field Label"
                                        fullWidth
                                        value={editCustomField.displayName}
                                        onChange={(e) =>
                                            setEditCustomField({...editCustomField, displayName: e.target.value})
                                        }
                                        inputProps={{maxLength: 40}}
                                    />
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{mt: 0.5, display: 'block'}}
                                    >
                                        {editCustomField.displayName?.length || 0}/40 characters
                                    </Typography>
                                </Box>

                                <Box>
                                    <FormControl
                                        fullWidth
                                        variant="filled"
                                    >
                                        <InputLabel id="select-label">Field Type</InputLabel>
                                        <Select
                                            labelId="select-label"
                                            placeholder="Select field type"
                                            value={editCustomField.dataType?.typeName}
                                            onChange={(e) =>
                                                setEditCustomField({
                                                    ...editCustomField,
                                                    dataType: {
                                                        typeName: e.target.value,
                                                        displayName: fieldTypes.find(t => t.value === e.target.value)?.label || e.target.value
                                                    }
                                                })
                                            }
                                            displayEmpty
                                        >
                                            {fieldTypes.map((type) => (
                                                <MenuItem
                                                    key={type.value}
                                                    value={type.value}
                                                >
                                                    <Stack
                                                        direction="row"
                                                        alignItems="center"
                                                        spacing={1}
                                                    >
                                                        <FontAwesomeIcon icon={type.icon}/>
                                                        <Typography>{type.label}</Typography>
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
                                            onChange={(e) =>
                                                setEditCustomField({...editCustomField, isRequired: e.target.checked})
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
                                                onChange={(e) =>
                                                    setEditCustomField({
                                                        ...editCustomField,
                                                        showOnSummaryPage: e.target.checked,
                                                    })
                                                }
                                            />
                                        }
                                        label="Show in Summary"
                                    />
                                </Tooltip>

                                {editCustomField.dataType?.typeName === 'dropdown' && (
                                    <Box sx={{mb: 1.5}}>
                                        <Typography
                                            variant="subtitle2"
                                            sx={{mb: 1}}
                                        >
                                            Dropdown Options
                                        </Typography>
                                        <Stack spacing={2}>
                                            <Stack
                                                direction="row"
                                                alignItems="flex-start"
                                                spacing={1}
                                            >
                                                <Stack flex={1}>
                                                    <TextField
                                                        fullWidth
                                                        label="Add new option"
                                                        required
                                                        placeholder="Add new option"
                                                        inputProps={{maxLength: 50}}
                                                        value={editDropdownOption}
                                                        onChange={(e) => setEditDropdownOption(e.target.value)}
                                                        onKeyUp={(e) => {
                                                            if (e.key === 'Enter') {
                                                                handleAddDropdownOption(true);
                                                            }
                                                        }}
                                                    />
                                                    <Typography
                                                        variant="caption"
                                                        color="text.secondary"
                                                        sx={{mt: 0.5, display: 'block'}}
                                                    >
                                                        {editDropdownOption.length}/50 characters
                                                    </Typography>
                                                </Stack>

                                                <Button
                                                    sx={{mt: '8px !important'}}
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
                                                    onDragOver={
                                                        editCustomField.dropdownGroup?.values.length > 1
                                                            ? (e) => handleDropdownOptionDragOver(e, index)
                                                            : undefined
                                                    }
                                                    onDragLeave={
                                                        editCustomField.dropdownGroup?.values.length > 1
                                                            ? handleDropdownOptionDragLeave
                                                            : undefined
                                                    }
                                                    onDrop={
                                                        editCustomField.dropdownGroup?.values.length > 1
                                                            ? (e) => handleDropdownOptionDrop(e, index)
                                                            : undefined
                                                    }
                                                    sx={{
                                                        opacity:
                                                            editCustomField.dropdownGroup?.values.length > 1 &&
                                                            draggedDropdownOptionIndex === index
                                                                ? 0.5
                                                                : 1,
                                                        transform:
                                                            editCustomField.dropdownGroup?.values.length > 1 &&
                                                            dragOverDropdownOptionIndex === index
                                                                ? 'scale(1.02)'
                                                                : 'scale(1)',
                                                        transition:
                                                            editCustomField.dropdownGroup?.values.length > 1
                                                                ? 'all 0.2s ease-in-out'
                                                                : 'none',
                                                        cursor: editCustomField.dropdownGroup?.values.length > 1 ? 'grab' : 'default',
                                                        '&:active': {
                                                            cursor:
                                                                editCustomField.dropdownGroup?.values.length > 1 ? 'grabbing' : 'default',
                                                        },
                                                    }}
                                                >
                                                    {editCustomField.dropdownGroup?.values.length > 1 && (
                                                        <IconButton
                                                            size="small"
                                                            draggable
                                                            onDragStart={(e) => handleDropdownOptionDragStart(e, index)}
                                                            sx={{
                                                                color: 'text.secondary',
                                                                cursor: 'grab',
                                                                '&:active': {
                                                                    cursor: 'grabbing',
                                                                },
                                                            }}
                                                            onMouseDown={(e) => e.stopPropagation()}
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            <FontAwesomeIcon icon={faGripDotsVertical}/>
                                                        </IconButton>
                                                    )}
                                                    <TextField
                                                        fullWidth
                                                        value={
                                                            editingDropdownOptionIndex === index
                                                                ? editingDropdownOptionValue
                                                                : (option.displayText || option.value)
                                                        }
                                                        disabled={editingDropdownOptionIndex !== index}
                                                        onChange={(e) => {
                                                            if (editingDropdownOptionIndex === index) {
                                                                setEditingDropdownOptionValue(e.target.value);
                                                            } else {
                                                                const updatedValues = [...(editCustomField.dropdownGroup?.values || [])];
                                                                updatedValues[index] = {
                                                                    ...updatedValues[index],
                                                                    value: e.target.value,
                                                                    displayText: e.target.value
                                                                };
                                                                setEditCustomField({
                                                                    ...editCustomField,
                                                                    dropdownGroup: {
                                                                        ...editCustomField.dropdownGroup,
                                                                        values: updatedValues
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
                                                        <Stack
                                                            direction="row"
                                                            spacing={0.5}
                                                        >
                                                            <IconButton
                                                                size="small"
                                                                onClick={handleUpdateDropdownOption}
                                                                disabled={!editingDropdownOptionValue.trim()}
                                                                sx={{color: 'success.main'}}
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={faCheck}
                                                                    fontSize={16}
                                                                />
                                                            </IconButton>
                                                            <IconButton
                                                                size="small"
                                                                onClick={handleCancelEditDropdownOption}
                                                                sx={{color: 'error.main'}}
                                                            >
                                                                <FontAwesomeIcon
                                                                    icon={faTimes}
                                                                    fontSize={16}
                                                                />
                                                            </IconButton>
                                                        </Stack>
                                                    ) : (
                                                        <IconButton
                                                            size="small"
                                                            onClick={(e) => handleDropdownOptionMenuOpen(e, index, true)}
                                                            sx={{color: 'text.secondary'}}
                                                        >
                                                            <FontAwesomeIcon icon={faEllipsisVertical}/>
                                                        </IconButton>
                                                    )}
                                                </Stack>
                                            ))}
                                        </Stack>
                                    </Box>
                                )}
                            </Stack>
                        </Scrollbar>
                        <Stack
                            flexDirection="row"
                            gap={1}
                            alignItems="center"
                            justifyContent="flex-end"
                        >
                            <Button
                                onClick={() => setOpenEditField(false)}
                                variant="outlined"
                            >
                                Cancel
                            </Button>
                            <Button
                                onClick={handleUpdateCustomField}
                                variant="contained"
                                disabled={
                                    !editCustomField.displayName?.trim() ||
                                    (editCustomField.dataType?.typeName === 'dropdown' &&
                                        (editCustomField.dropdownGroup?.values?.length || 0) === 0)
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
                    <FontAwesomeIcon
                        icon={faEdit}
                        style={{marginRight: '8px'}}
                    />
                    Edit Section
                </MenuItem>
                <MenuItem onClick={handleCloneSection}>
                    <FontAwesomeIcon
                        icon={faClone}
                        style={{marginRight: '8px'}}
                    />
                    Clone Section
                </MenuItem>
                <MenuItem
                    onClick={handleSectionMenuDelete}
                    sx={{color: 'error.main'}}
                >
                    <FontAwesomeIcon
                        icon={faTrash}
                        style={{marginRight: '8px'}}
                    />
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
                    <FontAwesomeIcon
                        icon={faEdit}
                        style={{marginRight: '8px'}}
                    />
                    Edit Field
                </MenuItem>
                <MenuItem onClick={handleCloneField}>
                    <FontAwesomeIcon
                        icon={faClone}
                        style={{marginRight: '8px'}}
                    />
                    Clone Field
                </MenuItem>
                <MenuItem
                    onClick={handleFieldMenuDelete}
                    sx={{color: 'error.main'}}
                >
                    <FontAwesomeIcon
                        icon={faTrash}
                        style={{marginRight: '8px'}}
                    />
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
                    <FontAwesomeIcon
                        icon={faEdit}
                        style={{marginRight: '8px'}}
                    />
                    Edit Option
                </MenuItem>
                <MenuItem
                    onClick={handleDeleteDropdownOptionFromMenu}
                    sx={{color: 'error.main'}}
                >
                    <FontAwesomeIcon
                        icon={faTrash}
                        style={{marginRight: '8px'}}
                    />
                    Delete Option
                </MenuItem>
            </Menu>
        </>
    );
};
