'use client';

/* eslint-disable no-unused-vars, @typescript-eslint/no-explicit-any */
import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faRectangleList, faTrash, faGear, faPlusCircle, faChevronDown, faChevronUp, faGripDotsVertical, faWindow, faInputNumeric, faCheckDouble, faLink, faHashtag, faParagraph, faPhone, faCircleDollar, faCalendar, faBinary, faFileArrowUp, faListDropdown, faEnvelope } from '@fortawesome/pro-light-svg-icons';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import { Accordion, AccordionDetails, AccordionSummary, Switch, Table, TableBody, TableCell, TableRow, Autocomplete, Menu, MenuItem, Button, IconButton, Chip, Box, Stack, Card, TextField, Typography, Divider, SvgIcon, OutlinedInput, InputAdornment, FormControlLabel, Tooltip, Checkbox, Tabs, Tab, ToggleButton, ToggleButtonGroup, FormControl, RadioGroup, Radio, FormGroup, Alert } from '@mui/material';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import Grid from '@mui/material/Unstable_Grid2';
import { DatePicker } from '@mui/x-date-pickers/DatePicker/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { faPersonWalkingLuggage } from '@fortawesome/pro-regular-svg-icons';
import { faAsterisk } from '@fortawesome/pro-solid-svg-icons';
import { Scrollbar } from 'src/components/scrollbar';
import { FileDropzone } from 'src/components/file-dropzone';
import { SectionTree } from './SectionTree';
import { FieldRow } from './FieldRow';
import { RightSettingsPanel } from './RightSettingsPanel';
import { CustomTabPanel, a11yProps } from './BlankPlanTabs';
import type { BlankPlanContext } from './BlankPlanTypes';
import { TaskFieldsBranch } from './TaskFieldsBranch';

interface SectionDndTreeProps {
  context: BlankPlanContext;
}

export function SectionDndTree({ context }: SectionDndTreeProps) {
  const { projectsList, menuOptions, freeEmailDomains, fileTypes, fileTypeMap, countryCodes, currencies, accordionData, resetForm, isStep, setStep, isStepMethod, setStepMethod, templateTitle, templateDescription, viewRightPanel, setViewRightPanel, showPlusIcon, setViewModeOnly, isViewModeOnly, setEditMode, isEditMode, showSnackbar, loading, router, theme, laptopSmallSize, tabletSize, laptopSize, macSize, queryRef, accordionFieldWidth, accordionX_Padding, selectedProject, setSelectedProject, selectedDescription, setSelectedDescription, projectPlanName, setProjectPlanName, Description, setDescription, isEditingTitle, setIsEditingTitle, isEditingDescription, setIsEditingDescription, data, setData, selectedAccordionId, setSelectedAccordionId, sectionTitles, setSectionTitles, taskTitles, setTaskTitles, fieldTitles, setFieldTitles, fieldHelperText, setFieldHelperText, fieldHoverText, setFieldHoverText, fieldPlaceHolder, setFieldPlaceHolder, confirmationEmailPlaceHolder, setConfirmationEmailPlaceHolder, confirmationEmailFieldValues, setConfirmationEmailFieldValues, modifiedHelperTextFields, setModifiedHelperTextFields, modifiedPlaceHolderFields, setModifiedPlaceHolderFields, isReadOnly, setIsReadOnly, isHideField, setIsHideField, timeField, setTimeField, isFreeAddresses, setIsFreeAddresses, emailError, setEmailError, confirmationEmailField, setConfirmationEmailField, specialCharacterField, setSpecialCharacterField, isNegativeValues, setIsNegativeValues, maxFieldLength, setMaxFieldLength, maxDecimalLength, setMaxDecimalLength, maxPhoneLength, setMaxPhoneLength, fileType, setFileType, countryCode, setCountryCode, selectedCurrency, setSelectedCurrency, editableLabel, setEditableLabel, currentLabel, setCurrentLabel, isEditing, setIsEditing, expandedAccordion, setExpandedAccordion, accordionsLevel0, setAccordionsLevel0, accordionsLevel1, setAccordionsLevel1, textValues, setTextValues, editableText, setEditableText, fieldValues, setFieldValues, requiredField, setRequiredField, hoveredId, setHoveredId, selectedField, setSelectedField, titlePropertiesOpen, setTitlePropertiesOpen, sectionPropertiesOpen, setSectionPropertiesOpen, taskPropertiesOpen, setTaskPropertiesOpen, fieldPropertiesOpen, setFieldPropertiesOpen, hoverBlock, setHoverBlock, durationType, setDurationType, PD_Task, setPD_Task, UG_Approvals, setUG_Approvals, isFieldType, setFieldType, showMenu, setShowMenu, menuAnchor, setMenuAnchor, accordionID, setAccordionID, activeParent, setActiveParent, value, setValue, defaultDateToggle, setDefaultDateToggle, dropdownSourceToggle, setDropdownSourceToggle, defaultTimeToggle, setDefaultTimeToggle, systemOptions, selectedSystemValue, setSelectedSystemValue, userDefinedOptions, setUserDefinedOptions, inputValue, setInputValue, selectedUserValue, setSelectedUserValue, getAccordionFieldWidth, getAccordionX_Padding, getFieldLabel, getFieldIcon, handleBlurTitle, handleBlurDescription, handleKeyPress, reorder, handleDragEnd, handleSaveLabel, handleEditLabel, handleRequiredToggle, handleReadOnlyToggle, handleHideFieldToggle, handleConfirmationEmailToggle, handleTimeFieldToggle, handleSpecialCharacterToggle, handleNegativeValuesToggle, getDirectChildCount, getChildCount, handleFreeAddressesToggle, handleKeyDown, handleMenuSelect, handleAccordionToggle, addNewAccordion, addNewAccordionChild, deleteAccordion, handleDoubleClick, handleBlur, handleChange, handleChangeFieldValue, handleChangeSectionTitle, handleChangeTaskTitle, handleChangeFieldTitle, handleChangeCountryCode, handleChangeCurrencySymbol, handleChangeFieldHelperText, handleChangeFieldHoverText, handleChangeFieldPlaceHolder, handleChangeConfirmationEmailPlaceHolder, handleChangeMaxFieldLength, handleChangeMaxDecimalLength, handleChangeMaxPhoneLength, handleChangeFileType, handleProjectPlanChange, handleDescriptionChange, handleAddUserDefinedOption, validateEmail, handleTabChange, handleDateToggleChange, handleDropdownSourceToggleChange, handleTimeToggleChange } = context;

  return (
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
                                                                      minWidth: { xs: 'auto', sm: 700 },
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
                                                                              onChange={(e) =>
                                                                                handleChangeFieldValue(
                                                                                  e,
                                                                                  accordionChildId
                                                                                )
                                                                              }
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
                                                                          <TaskFieldsBranch
                                                                            context={context}
                                                                            accordionId={accordionId}
                                                                            accordionChildId={accordionChildId}
                                                                          />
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
  );
}
