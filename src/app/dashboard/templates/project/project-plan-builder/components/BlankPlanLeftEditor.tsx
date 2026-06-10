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
import { SectionDndTree } from './SectionDndTree';

interface BlankPlanLeftEditorProps {
  context: BlankPlanContext;
}

export function BlankPlanLeftEditor({ context }: BlankPlanLeftEditorProps) {
  const { projectsList, menuOptions, freeEmailDomains, fileTypes, fileTypeMap, countryCodes, currencies, accordionData, resetForm, isStep, setStep, isStepMethod, setStepMethod, templateTitle, templateDescription, viewRightPanel, setViewRightPanel, showPlusIcon, setViewModeOnly, isViewModeOnly, setEditMode, isEditMode, showSnackbar, loading, router, theme, laptopSmallSize, tabletSize, laptopSize, macSize, queryRef, accordionFieldWidth, accordionX_Padding, selectedProject, setSelectedProject, selectedDescription, setSelectedDescription, projectPlanName, setProjectPlanName, Description, setDescription, isEditingTitle, setIsEditingTitle, isEditingDescription, setIsEditingDescription, data, setData, selectedAccordionId, setSelectedAccordionId, sectionTitles, setSectionTitles, taskTitles, setTaskTitles, fieldTitles, setFieldTitles, fieldHelperText, setFieldHelperText, fieldHoverText, setFieldHoverText, fieldPlaceHolder, setFieldPlaceHolder, confirmationEmailPlaceHolder, setConfirmationEmailPlaceHolder, confirmationEmailFieldValues, setConfirmationEmailFieldValues, modifiedHelperTextFields, setModifiedHelperTextFields, modifiedPlaceHolderFields, setModifiedPlaceHolderFields, isReadOnly, setIsReadOnly, isHideField, setIsHideField, timeField, setTimeField, isFreeAddresses, setIsFreeAddresses, emailError, setEmailError, confirmationEmailField, setConfirmationEmailField, specialCharacterField, setSpecialCharacterField, isNegativeValues, setIsNegativeValues, maxFieldLength, setMaxFieldLength, maxDecimalLength, setMaxDecimalLength, maxPhoneLength, setMaxPhoneLength, fileType, setFileType, countryCode, setCountryCode, selectedCurrency, setSelectedCurrency, editableLabel, setEditableLabel, currentLabel, setCurrentLabel, isEditing, setIsEditing, expandedAccordion, setExpandedAccordion, accordionsLevel0, setAccordionsLevel0, accordionsLevel1, setAccordionsLevel1, textValues, setTextValues, editableText, setEditableText, fieldValues, setFieldValues, requiredField, setRequiredField, hoveredId, setHoveredId, selectedField, setSelectedField, titlePropertiesOpen, setTitlePropertiesOpen, sectionPropertiesOpen, setSectionPropertiesOpen, taskPropertiesOpen, setTaskPropertiesOpen, fieldPropertiesOpen, setFieldPropertiesOpen, hoverBlock, setHoverBlock, durationType, setDurationType, PD_Task, setPD_Task, UG_Approvals, setUG_Approvals, isFieldType, setFieldType, showMenu, setShowMenu, menuAnchor, setMenuAnchor, accordionID, setAccordionID, activeParent, setActiveParent, value, setValue, defaultDateToggle, setDefaultDateToggle, dropdownSourceToggle, setDropdownSourceToggle, defaultTimeToggle, setDefaultTimeToggle, systemOptions, selectedSystemValue, setSelectedSystemValue, userDefinedOptions, setUserDefinedOptions, inputValue, setInputValue, selectedUserValue, setSelectedUserValue, getAccordionFieldWidth, getAccordionX_Padding, getFieldLabel, getFieldIcon, handleBlurTitle, handleBlurDescription, handleKeyPress, reorder, handleDragEnd, handleSaveLabel, handleEditLabel, handleRequiredToggle, handleReadOnlyToggle, handleHideFieldToggle, handleConfirmationEmailToggle, handleTimeFieldToggle, handleSpecialCharacterToggle, handleNegativeValuesToggle, getDirectChildCount, getChildCount, handleFreeAddressesToggle, handleKeyDown, handleMenuSelect, handleAccordionToggle, addNewAccordion, addNewAccordionChild, deleteAccordion, handleDoubleClick, handleBlur, handleChange, handleChangeFieldValue, handleChangeSectionTitle, handleChangeTaskTitle, handleChangeFieldTitle, handleChangeCountryCode, handleChangeCurrencySymbol, handleChangeFieldHelperText, handleChangeFieldHoverText, handleChangeFieldPlaceHolder, handleChangeConfirmationEmailPlaceHolder, handleChangeMaxFieldLength, handleChangeMaxDecimalLength, handleChangeMaxPhoneLength, handleChangeFileType, handleProjectPlanChange, handleDescriptionChange, handleAddUserDefinedOption, validateEmail, handleTabChange, handleDateToggleChange, handleDropdownSourceToggleChange, handleTimeToggleChange } = context;

  return (
            <Grid
              xl={viewRightPanel ? 9 : 12}
              lg={viewRightPanel ? 9 : 12}
              md={viewRightPanel ? 9 : 12}
              xs={viewRightPanel ? 9 : 12}
            >
              <Box
                py={6}
                px={accordionX_Padding}
                sx={{ height: 'calc(100dvh - 112px)', width: '100%' }}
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
                    <SectionTree
                      isEditMode={isEditMode}
                      isViewModeOnly={isViewModeOnly}
                      data={data}
                      accordionData={accordionData}
                      setData={setData}
                      setViewRightPanel={setViewRightPanel}
                      setTitlePropertiesOpen={setTitlePropertiesOpen}
                      setSectionPropertiesOpen={setSectionPropertiesOpen}
                      setTaskPropertiesOpen={setTaskPropertiesOpen}
                      setFieldPropertiesOpen={setFieldPropertiesOpen}
                      selectedField={selectedField}
                      setSelectedField={setSelectedField}
                      editableLabel={editableLabel}
                      setEditableLabel={setEditableLabel}
                      isEditing={isEditing}
                      setIsEditing={setIsEditing}
                      currentLabel={currentLabel}
                      setCurrentLabel={setCurrentLabel}
                      handleSaveLabel={handleSaveLabel as (...args: unknown[]) => void}
                      handleEditLabel={handleEditLabel as (...args: unknown[]) => void}
                    >
                      <SectionDndTree context={context} />
                    </SectionTree>
                  </Stack>
                </Stack>
              </Box>
            </Grid>
  );
}
