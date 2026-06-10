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

interface TaskSettingsPanelProps {
  context: BlankPlanContext;
}

export function TaskSettingsPanel({ context }: TaskSettingsPanelProps) {
  const { projectsList, menuOptions, freeEmailDomains, fileTypes, fileTypeMap, countryCodes, currencies, accordionData, resetForm, isStep, setStep, isStepMethod, setStepMethod, templateTitle, templateDescription, viewRightPanel, setViewRightPanel, showPlusIcon, setViewModeOnly, isViewModeOnly, setEditMode, isEditMode, showSnackbar, loading, router, theme, laptopSmallSize, tabletSize, laptopSize, macSize, queryRef, accordionFieldWidth, accordionX_Padding, selectedProject, setSelectedProject, selectedDescription, setSelectedDescription, projectPlanName, setProjectPlanName, Description, setDescription, isEditingTitle, setIsEditingTitle, isEditingDescription, setIsEditingDescription, data, setData, selectedAccordionId, setSelectedAccordionId, sectionTitles, setSectionTitles, taskTitles, setTaskTitles, fieldTitles, setFieldTitles, fieldHelperText, setFieldHelperText, fieldHoverText, setFieldHoverText, fieldPlaceHolder, setFieldPlaceHolder, confirmationEmailPlaceHolder, setConfirmationEmailPlaceHolder, confirmationEmailFieldValues, setConfirmationEmailFieldValues, modifiedHelperTextFields, setModifiedHelperTextFields, modifiedPlaceHolderFields, setModifiedPlaceHolderFields, isReadOnly, setIsReadOnly, isHideField, setIsHideField, timeField, setTimeField, isFreeAddresses, setIsFreeAddresses, emailError, setEmailError, confirmationEmailField, setConfirmationEmailField, specialCharacterField, setSpecialCharacterField, isNegativeValues, setIsNegativeValues, maxFieldLength, setMaxFieldLength, maxDecimalLength, setMaxDecimalLength, maxPhoneLength, setMaxPhoneLength, fileType, setFileType, countryCode, setCountryCode, selectedCurrency, setSelectedCurrency, editableLabel, setEditableLabel, currentLabel, setCurrentLabel, isEditing, setIsEditing, expandedAccordion, setExpandedAccordion, accordionsLevel0, setAccordionsLevel0, accordionsLevel1, setAccordionsLevel1, textValues, setTextValues, editableText, setEditableText, fieldValues, setFieldValues, requiredField, setRequiredField, hoveredId, setHoveredId, selectedField, setSelectedField, titlePropertiesOpen, setTitlePropertiesOpen, sectionPropertiesOpen, setSectionPropertiesOpen, taskPropertiesOpen, setTaskPropertiesOpen, fieldPropertiesOpen, setFieldPropertiesOpen, hoverBlock, setHoverBlock, durationType, setDurationType, PD_Task, setPD_Task, UG_Approvals, setUG_Approvals, isFieldType, setFieldType, showMenu, setShowMenu, menuAnchor, setMenuAnchor, accordionID, setAccordionID, activeParent, setActiveParent, value, setValue, defaultDateToggle, setDefaultDateToggle, dropdownSourceToggle, setDropdownSourceToggle, defaultTimeToggle, setDefaultTimeToggle, systemOptions, selectedSystemValue, setSelectedSystemValue, userDefinedOptions, setUserDefinedOptions, inputValue, setInputValue, selectedUserValue, setSelectedUserValue, getAccordionFieldWidth, getAccordionX_Padding, getFieldLabel, getFieldIcon, handleBlurTitle, handleBlurDescription, handleKeyPress, reorder, handleDragEnd, handleSaveLabel, handleEditLabel, handleRequiredToggle, handleReadOnlyToggle, handleHideFieldToggle, handleConfirmationEmailToggle, handleTimeFieldToggle, handleSpecialCharacterToggle, handleNegativeValuesToggle, getDirectChildCount, getChildCount, handleFreeAddressesToggle, handleKeyDown, handleMenuSelect, handleAccordionToggle, addNewAccordion, addNewAccordionChild, deleteAccordion, handleDoubleClick, handleBlur, handleChange, handleChangeFieldValue, handleChangeSectionTitle, handleChangeTaskTitle, handleChangeFieldTitle, handleChangeCountryCode, handleChangeCurrencySymbol, handleChangeFieldHelperText, handleChangeFieldHoverText, handleChangeFieldPlaceHolder, handleChangeConfirmationEmailPlaceHolder, handleChangeMaxFieldLength, handleChangeMaxDecimalLength, handleChangeMaxPhoneLength, handleChangeFileType, handleProjectPlanChange, handleDescriptionChange, handleAddUserDefinedOption, validateEmail, handleTabChange, handleDateToggleChange, handleDropdownSourceToggleChange, handleTimeToggleChange } = context;

  return (
    <>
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
                        height: 'calc(100dvh - 84px)',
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
    </>
  );
}
