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

interface TemplateSettingsPanelProps {
  context: BlankPlanContext;
}

export function TemplateSettingsPanel({ context }: TemplateSettingsPanelProps) {
  const { projectsList, menuOptions, freeEmailDomains, fileTypes, fileTypeMap, countryCodes, currencies, accordionData, resetForm, isStep, setStep, isStepMethod, setStepMethod, templateTitle, templateDescription, viewRightPanel, setViewRightPanel, showPlusIcon, setViewModeOnly, isViewModeOnly, setEditMode, isEditMode, showSnackbar, loading, router, theme, laptopSmallSize, tabletSize, laptopSize, macSize, queryRef, accordionFieldWidth, accordionX_Padding, selectedProject, setSelectedProject, selectedDescription, setSelectedDescription, projectPlanName, setProjectPlanName, Description, setDescription, isEditingTitle, setIsEditingTitle, isEditingDescription, setIsEditingDescription, data, setData, selectedAccordionId, setSelectedAccordionId, sectionTitles, setSectionTitles, taskTitles, setTaskTitles, fieldTitles, setFieldTitles, fieldHelperText, setFieldHelperText, fieldHoverText, setFieldHoverText, fieldPlaceHolder, setFieldPlaceHolder, confirmationEmailPlaceHolder, setConfirmationEmailPlaceHolder, confirmationEmailFieldValues, setConfirmationEmailFieldValues, modifiedHelperTextFields, setModifiedHelperTextFields, modifiedPlaceHolderFields, setModifiedPlaceHolderFields, isReadOnly, setIsReadOnly, isHideField, setIsHideField, timeField, setTimeField, isFreeAddresses, setIsFreeAddresses, emailError, setEmailError, confirmationEmailField, setConfirmationEmailField, specialCharacterField, setSpecialCharacterField, isNegativeValues, setIsNegativeValues, maxFieldLength, setMaxFieldLength, maxDecimalLength, setMaxDecimalLength, maxPhoneLength, setMaxPhoneLength, fileType, setFileType, countryCode, setCountryCode, selectedCurrency, setSelectedCurrency, editableLabel, setEditableLabel, currentLabel, setCurrentLabel, isEditing, setIsEditing, expandedAccordion, setExpandedAccordion, accordionsLevel0, setAccordionsLevel0, accordionsLevel1, setAccordionsLevel1, textValues, setTextValues, editableText, setEditableText, fieldValues, setFieldValues, requiredField, setRequiredField, hoveredId, setHoveredId, selectedField, setSelectedField, titlePropertiesOpen, setTitlePropertiesOpen, sectionPropertiesOpen, setSectionPropertiesOpen, taskPropertiesOpen, setTaskPropertiesOpen, fieldPropertiesOpen, setFieldPropertiesOpen, hoverBlock, setHoverBlock, durationType, setDurationType, PD_Task, setPD_Task, UG_Approvals, setUG_Approvals, isFieldType, setFieldType, showMenu, setShowMenu, menuAnchor, setMenuAnchor, accordionID, setAccordionID, activeParent, setActiveParent, value, setValue, defaultDateToggle, setDefaultDateToggle, dropdownSourceToggle, setDropdownSourceToggle, defaultTimeToggle, setDefaultTimeToggle, systemOptions, selectedSystemValue, setSelectedSystemValue, userDefinedOptions, setUserDefinedOptions, inputValue, setInputValue, selectedUserValue, setSelectedUserValue, getAccordionFieldWidth, getAccordionX_Padding, getFieldLabel, getFieldIcon, handleBlurTitle, handleBlurDescription, handleKeyPress, reorder, handleDragEnd, handleSaveLabel, handleEditLabel, handleRequiredToggle, handleReadOnlyToggle, handleHideFieldToggle, handleConfirmationEmailToggle, handleTimeFieldToggle, handleSpecialCharacterToggle, handleNegativeValuesToggle, getDirectChildCount, getChildCount, handleFreeAddressesToggle, handleKeyDown, handleMenuSelect, handleAccordionToggle, addNewAccordion, addNewAccordionChild, deleteAccordion, handleDoubleClick, handleBlur, handleChange, handleChangeFieldValue, handleChangeSectionTitle, handleChangeTaskTitle, handleChangeFieldTitle, handleChangeCountryCode, handleChangeCurrencySymbol, handleChangeFieldHelperText, handleChangeFieldHoverText, handleChangeFieldPlaceHolder, handleChangeConfirmationEmailPlaceHolder, handleChangeMaxFieldLength, handleChangeMaxDecimalLength, handleChangeMaxPhoneLength, handleChangeFileType, handleProjectPlanChange, handleDescriptionChange, handleAddUserDefinedOption, validateEmail, handleTabChange, handleDateToggleChange, handleDropdownSourceToggleChange, handleTimeToggleChange } = context;

  return (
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
                            maxHeight: 'calc(100dvh - 265px)',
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
                              sx={{ height: 'calc(100dvh - 270px)' }}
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
    </>
  );
}
