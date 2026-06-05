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

interface FieldSettingsPanelProps {
  context: BlankPlanContext;
}

export function FieldSettingsPanel({ context }: FieldSettingsPanelProps) {
  const { projectsList, menuOptions, freeEmailDomains, fileTypes, fileTypeMap, countryCodes, currencies, accordionData, resetForm, isStep, setStep, isStepMethod, setStepMethod, templateTitle, templateDescription, viewRightPanel, setViewRightPanel, showPlusIcon, setViewModeOnly, isViewModeOnly, setEditMode, isEditMode, showSnackbar, loading, router, theme, laptopSmallSize, tabletSize, laptopSize, macSize, queryRef, accordionFieldWidth, accordionX_Padding, selectedProject, setSelectedProject, selectedDescription, setSelectedDescription, projectPlanName, setProjectPlanName, Description, setDescription, isEditingTitle, setIsEditingTitle, isEditingDescription, setIsEditingDescription, data, setData, selectedAccordionId, setSelectedAccordionId, sectionTitles, setSectionTitles, taskTitles, setTaskTitles, fieldTitles, setFieldTitles, fieldHelperText, setFieldHelperText, fieldHoverText, setFieldHoverText, fieldPlaceHolder, setFieldPlaceHolder, confirmationEmailPlaceHolder, setConfirmationEmailPlaceHolder, confirmationEmailFieldValues, setConfirmationEmailFieldValues, modifiedHelperTextFields, setModifiedHelperTextFields, modifiedPlaceHolderFields, setModifiedPlaceHolderFields, isReadOnly, setIsReadOnly, isHideField, setIsHideField, timeField, setTimeField, isFreeAddresses, setIsFreeAddresses, emailError, setEmailError, confirmationEmailField, setConfirmationEmailField, specialCharacterField, setSpecialCharacterField, isNegativeValues, setIsNegativeValues, maxFieldLength, setMaxFieldLength, maxDecimalLength, setMaxDecimalLength, maxPhoneLength, setMaxPhoneLength, fileType, setFileType, countryCode, setCountryCode, selectedCurrency, setSelectedCurrency, editableLabel, setEditableLabel, currentLabel, setCurrentLabel, isEditing, setIsEditing, expandedAccordion, setExpandedAccordion, accordionsLevel0, setAccordionsLevel0, accordionsLevel1, setAccordionsLevel1, textValues, setTextValues, editableText, setEditableText, fieldValues, setFieldValues, requiredField, setRequiredField, hoveredId, setHoveredId, selectedField, setSelectedField, titlePropertiesOpen, setTitlePropertiesOpen, sectionPropertiesOpen, setSectionPropertiesOpen, taskPropertiesOpen, setTaskPropertiesOpen, fieldPropertiesOpen, setFieldPropertiesOpen, hoverBlock, setHoverBlock, durationType, setDurationType, PD_Task, setPD_Task, UG_Approvals, setUG_Approvals, isFieldType, setFieldType, showMenu, setShowMenu, menuAnchor, setMenuAnchor, accordionID, setAccordionID, activeParent, setActiveParent, value, setValue, defaultDateToggle, setDefaultDateToggle, dropdownSourceToggle, setDropdownSourceToggle, defaultTimeToggle, setDefaultTimeToggle, systemOptions, selectedSystemValue, setSelectedSystemValue, userDefinedOptions, setUserDefinedOptions, inputValue, setInputValue, selectedUserValue, setSelectedUserValue, getAccordionFieldWidth, getAccordionX_Padding, getFieldLabel, getFieldIcon, handleBlurTitle, handleBlurDescription, handleKeyPress, reorder, handleDragEnd, handleSaveLabel, handleEditLabel, handleRequiredToggle, handleReadOnlyToggle, handleHideFieldToggle, handleConfirmationEmailToggle, handleTimeFieldToggle, handleSpecialCharacterToggle, handleNegativeValuesToggle, getDirectChildCount, getChildCount, handleFreeAddressesToggle, handleKeyDown, handleMenuSelect, handleAccordionToggle, addNewAccordion, addNewAccordionChild, deleteAccordion, handleDoubleClick, handleBlur, handleChange, handleChangeFieldValue, handleChangeSectionTitle, handleChangeTaskTitle, handleChangeFieldTitle, handleChangeCountryCode, handleChangeCurrencySymbol, handleChangeFieldHelperText, handleChangeFieldHoverText, handleChangeFieldPlaceHolder, handleChangeConfirmationEmailPlaceHolder, handleChangeMaxFieldLength, handleChangeMaxDecimalLength, handleChangeMaxPhoneLength, handleChangeFileType, handleProjectPlanChange, handleDescriptionChange, handleAddUserDefinedOption, validateEmail, handleTabChange, handleDateToggleChange, handleDropdownSourceToggleChange, handleTimeToggleChange } = context;

  return (
    <>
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
                        height: 'calc(100dvh - 84px)',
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
                            maxHeight: 'calc(100dvh - 265px)',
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
                                        {userDefinedOptions.map((option) => (
                                          <FieldRow
                                            key={option}
                                            option={option}
                                            onDelete={(value) =>
                                              setUserDefinedOptions((prev) =>
                                                prev.filter((item) => item !== value)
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
  );
}
