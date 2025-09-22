import React, { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Stack,
  Table,
  TableBody,
  TableRow,
  TableCell,
  TextField,
  SvgIcon,
  Avatar,
  Tooltip,
  Autocomplete,
  IconButton,
  Checkbox,
  Menu,
  MenuItem,
  Divider,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown, faChevronUp, faAsterisk } from '@fortawesome/pro-solid-svg-icons';
import {
  faBinary,
  faCalendar,
  faCircleDollar,
  faDiagramSubtask,
  faEnvelope,
  faGear,
  faTrash,
  faGripDotsVertical,
  faHashtag,
  faInputNumeric,
  faLink,
  faListDropdown,
  faParagraph,
  faPhone,
  faPlus,
  faWindow,
  faFileArrowUp,
  faCheckDouble,
} from '@fortawesome/pro-light-svg-icons';
import { stringAvatar } from 'src/custom-components/reusable-functions/functions';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import { AccordionData } from '../../project-plan-builder/accordionViewData';
import { FileDropzone } from 'src/components/file-dropzone';
import type { File } from 'src/components/file-dropzone';
import type { FileWithPath } from 'react-dropzone';
import { IconProp } from '@fortawesome/fontawesome-svg-core';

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

interface GenericAccordionProps {
  data: AccordionData[];
  viewRightPanel?: boolean;
  setViewRightPanel?: React.Dispatch<React.SetStateAction<boolean>>;
  setData: React.Dispatch<React.SetStateAction<AccordionData[]>>;
  titlePropertiesOpen?: boolean;
  setTitlePropertiesOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  sectionPropertiesOpen?: boolean;
  setSectionPropertiesOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  taskPropertiesOpen?: boolean;
  setTaskPropertiesOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  fieldPropertiesOpen?: boolean;
  setFieldPropertiesOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  isSelectedField?: string | null;
  setSelectedField?: React.Dispatch<React.SetStateAction<string | null>>;
  editableLabel: string;
  isEditing: string | null;
  setEditableLabel: React.Dispatch<React.SetStateAction<string>>;
  setIsEditing: React.Dispatch<React.SetStateAction<string | null>>;
  currentLabel: string;
  setCurrentLabel: React.Dispatch<React.SetStateAction<string>>;
  handleSaveLabel: (rowId: string) => void;
  handleEditLabel: (rowId: string, currentLabel: string) => void;
}

const GenericAccordion: React.FC<GenericAccordionProps> = ({
  data,
  viewRightPanel = false,
  setViewRightPanel,
  setData,
  titlePropertiesOpen = true,
  setTitlePropertiesOpen,
  sectionPropertiesOpen = false,
  setSectionPropertiesOpen,
  taskPropertiesOpen = false,
  setTaskPropertiesOpen,
  fieldPropertiesOpen = false,
  setFieldPropertiesOpen,
  isSelectedField = '',
  setSelectedField,
  editableLabel,
  setEditableLabel,
  isEditing,
  setIsEditing,
  currentLabel,
  setCurrentLabel,
  handleSaveLabel,
  handleEditLabel,
}) => {
  const [hoveredAccordion, setHoveredAccordion] = useState<string | null>(null);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [expandedState, setExpandedState] = useState<{ [key: string]: boolean }>({});
  const [showMenu, setShowMenu] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const [files, setFiles] = useState<{ [key: string]: File[] }>({});

  const theme = useTheme();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1367));
  const tabletSize = useMediaQuery(theme.breakpoints.down(1025));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const macSize = useMediaQuery(theme.breakpoints.down(1601));

  const getAccordionLevel1MR = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 4.25;
    } else if (laptopSize && !laptopSmallSize) {
      return 15;
    } else if (laptopSmallSize) {
      return 19;
    } else {
      return 0.5;
    }
  };
  const accordionLevel1MR = getAccordionLevel1MR(macSize, laptopSize, laptopSmallSize);

  const getAccordionTableWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 460;
    } else if (laptopSize && !laptopSmallSize) {
      return 400;
    } else if (laptopSmallSize) {
      return 370;
    } else {
      return 480;
    }
  };
  const accordionTableWidth = getAccordionTableWidth(macSize, laptopSize, laptopSmallSize);
  
  const getTextfieldWidth = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 420;
    } else if (laptopSize && !laptopSmallSize) {
      return 360;
    } else if (laptopSmallSize) {
      return 336;
    } else {
      return 440;
    }
  };
  const TextfieldWidth = getTextfieldWidth(macSize, laptopSize, laptopSmallSize);

  const getFieldActionButtonsLeftPadding = (
    macSize: boolean,
    laptopSize: boolean,
    laptopSmallSize: boolean
  ): number => {
    if (macSize && !laptopSize) {
      return 8;
    } else if (laptopSize && !laptopSmallSize) {
      return 5;
    } else if (laptopSmallSize) {
      return 4.5;
    } else {
      return 9.25;
    }
  };
  const fieldActionButtonsLeftPadding = getFieldActionButtonsLeftPadding(
    macSize,
    laptopSize,
    laptopSmallSize
  );


  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setMenuAnchor(event.currentTarget);
    setShowMenu(true);
  };

  const handleFilesDrop = (accordionId: string, newFiles: File[]): void => {
    setFiles((prevFiles) => ({
      ...prevFiles,
      [accordionId]: [...(prevFiles[accordionId] || []), ...newFiles],
    }));
  };

  const handleFileRemove = (accordionId: string, file: File): void => {
    setFiles((prevFiles) => ({
      ...prevFiles,
      [accordionId]: prevFiles[accordionId]?.filter((_file) => _file !== file) || [],
    }));
  };

  const handleFilesRemoveAll = (accordionId: string): void => {
    setFiles((prevFiles) => ({
      ...prevFiles,
      [accordionId]: [],
    }));
  };

  const handleAccordionToggle = (id: string) => {
    setExpandedState((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleRowDelete = (accordionId: string, rowIndex: number) => {
    setData((prevData) => {
      const deleteRowRecursively = (items: AccordionData[], level: number): AccordionData[] =>
        items.map((accordion, index) => {
          const currentAccordionId = `${level}-${index}`;
          if (
            currentAccordionId === accordionId &&
            accordion.type === 'table' &&
            accordion.content
          ) {
            return {
              ...accordion,
              content: accordion.content.filter((_, i) => i !== rowIndex),
            };
          }
          if (accordion.children) {
            return {
              ...accordion,
              children: deleteRowRecursively(accordion.children, level + 1),
            };
          }
          return accordion;
        });

      return deleteRowRecursively(prevData, 0);
    });
  };

  const handleAccordionDelete = (accordionId: string) => {
    setData((prevData) => {
      const deleteAccordionRecursively = (
        items: AccordionData[],
        level: number
      ): AccordionData[] => {
        return items
          .filter((accordion, index) => `${level}-${index}` !== accordionId)
          .map((accordion, index) => {
            if (accordion.children) {
              return {
                ...accordion,
                children: deleteAccordionRecursively(accordion.children, level + 1),
              };
            }
            return accordion;
          });
      };

      return deleteAccordionRecursively(prevData, 0);
    });
  };

  const renderAccordion = (data: AccordionData[], level = 0) => {
    return data.map((item, index) => {
      const [avatarBackgroundColors, setAvatarBackgroundColors] = React.useState<
        AvatarBackgroundColor[]
      >([]);
      const accordionId = `${level}-${index}`;
      const isExpanded = expandedState[accordionId] || false;

      //  const [isEditing, setIsEditing] = useState<string | null>(null);
      // const [editableLabel, setEditableLabel] = useState<string>('');

      const [editingTitle, setEditingTitle] = useState<string | null>(null);
      const [editableTitle, setEditableTitle] = useState<string>('');

      const handleEditTitle = (itemId: string, currentTitle: string) => {
        setEditingTitle(itemId);
        setEditableTitle(currentTitle);
      };

      const handleSaveTitle = (itemId: string) => {
        setData((prevData) => {
          const updateTitleRecursively = (items: AccordionData[], level: number): AccordionData[] =>
            items.map((accordion, index) => {
              const currentAccordionId = `${level}-${index}`;
              return {
                ...accordion,
                title: currentAccordionId === itemId ? editableTitle : accordion.title,
                children: accordion.children
                  ? updateTitleRecursively(accordion.children, level + 1)
                  : [],
              };
            });

          return updateTitleRecursively(prevData, 0);
        });

        setEditingTitle(null);
      };

      // const handleEditLabel = (rowId: string, currentLabel: string) => {
      //   setIsEditing(rowId);
      //   setEditableLabel(currentLabel);
      // };

      // const handleSaveLabel = (rowId: string) => {
      //   setData((prevData) => {
      //     const updateLabelRecursively = (items: AccordionData[], level: number): AccordionData[] =>
      //       items.map((accordion, index) => {
      //         const currentAccordionId = `${level}-${index}`;
      //         return {
      //           ...accordion,
      //           content: accordion.content?.map((row, idx) =>
      //             `${currentAccordionId}-row-${idx}` === rowId
      //               ? { ...row, label: editableLabel }
      //               : row
      //           ),
      //           children: accordion.children
      //             ? updateLabelRecursively(accordion.children, level + 1)
      //             : [],
      //         };
      //       });

      //     return updateLabelRecursively(prevData, 0);
      //   });

      //   setIsEditing(null);
      // };

      const renderIcon = (type: string) => {
        switch (type) {
          case 'Alphanumeric':
          case 'alphanumeric':
            return <FontAwesomeIcon icon={faInputNumeric} />;
          case 'currency':
          case 'Currency':
            return <FontAwesomeIcon icon={faCircleDollar} />;
          case 'date':
          case 'Date':
            return <FontAwesomeIcon icon={faCalendar} />;
          case 'decimal':
          case 'Decimal':
            return <FontAwesomeIcon icon={faBinary} />;
          case 'dropdown':
          case 'Dropdown':
            return <FontAwesomeIcon icon={faChevronDown} />;
          case 'email':
          case 'Email':
            return <FontAwesomeIcon icon={faEnvelope} />;
          case 'link':
          case 'Link':
            return <FontAwesomeIcon icon={faLink} />;
          case 'number':
          case 'Number':
            return <FontAwesomeIcon icon={faHashtag} />;
          case 'paragraph':
          case 'Paragraph':
            return <FontAwesomeIcon icon={faParagraph} />;
          case 'phone':
          case 'Phone':
            return <FontAwesomeIcon icon={faPhone} />;
          default:
            return <FontAwesomeIcon icon={faPlus} />;
        }
      };

      useEffect(() => {
        const initialColors = data.map((row, index) => ({
          id: row.id,
          color: getColorByIndex(index),
          lighterColor: getLighterColorByIndex(index),
        }));
        setAvatarBackgroundColors(initialColors);
      }, []);

      return (
        <>
          <Accordion
            key={accordionId}
            onMouseEnter={() => setHoveredAccordion(accordionId)}
            onMouseLeave={() => setHoveredAccordion(null)}
            expanded={isExpanded}
            sx={{
              border: 'none',
              boxShadow: 'none',
              '&.Mui-expanded': {
                margin: '0px',
              },
            }}
          >
            <AccordionSummary
              aria-controls={`${accordionId}-content`}
              id={`${accordionId}-header`}
              onClick={() => {
                if (setSelectedField) setSelectedField(accordionId);
                if (level === 0) {
                  if (setFieldPropertiesOpen) setFieldPropertiesOpen(false);
                  if (setTitlePropertiesOpen) setTitlePropertiesOpen(false);
                  if (setTaskPropertiesOpen) setTaskPropertiesOpen(false);
                  if (setSectionPropertiesOpen) setSectionPropertiesOpen(true);
                }
                if (level === 1) {
                  if (setSectionPropertiesOpen) setSectionPropertiesOpen(false);
                  if (setFieldPropertiesOpen) setFieldPropertiesOpen(false);
                  if (setTitlePropertiesOpen) setTitlePropertiesOpen(false);
                  if (setTaskPropertiesOpen) setTaskPropertiesOpen(true);
                }
              }}
              sx={{
                cursor: 'pointer !important',
                borderBottom: isSelectedField === accordionId ? '2px Solid' : '0px Solid',
                borderColor: isSelectedField === accordionId ? 'primary.main' : '#E2E2E2',

                minHeight: '40px',
                maxHeight: '48px',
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
                sx={{ width: '100%' }}
              >
                <Stack
                  direction="row"
                  alignItems="center"
                  gap={1.5}
                  sx={{ flexGrow: 1 }}
                  ml={level === 1 ? 0.5 : 0}
                >
                  <IconButton onClick={handleMenuClick}>
                    <SvgIcon
                      fontSize="small"
                      sx={{
                        color:
                          level === 0
                            ? 'primary.main'
                            : level === 1
                            ? 'text.secondary'
                            : 'text.secondary',
                        cursor: 'pointer',
                        width: '22px',
                        opacity: level !== 0 ? (hoveredAccordion === accordionId ? 1 : 0) : 1,
                        transition: 'opacity 0.01s ease',
                      }}
                    >
                      <FontAwesomeIcon icon={faPlus} />
                    </SvgIcon>
                  </IconButton>
                  <SvgIcon
                    fontSize="small"
                    sx={{
                      color:
                        level === 0
                          ? 'primary.main'
                          : level === 1
                          ? 'text.secondary'
                          : 'text.secondary',
                      cursor: 'pointer',
                      width: '18px',
                    }}
                    onClick={() => handleAccordionToggle(accordionId)}
                  >
                    <FontAwesomeIcon icon={isExpanded ? faChevronUp : faChevronDown} />
                  </SvgIcon>
                  {editingTitle === accordionId ? (
                    <TextField
                      value={editableTitle}
                      onChange={(e) => setEditableTitle(e.target.value)}
                      onBlur={() => handleSaveTitle(accordionId)} // Save on blur
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveTitle(accordionId); // Save on Enter
                      }}
                      autoFocus
                      size="small"
                      variant="outlined"
                      sx={{
                        '&.MuiTextField-root .MuiInputBase-root': {
                          borderColor: 'transparent',
                        },
                        '&.MuiTextField-root .MuiInputBase-root:hover': {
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
                      sx={{
                        color:
                          level === 0
                            ? 'primary.main'
                            : level === 1
                            ? 'text.primary'
                            : 'text.secondary',
                      }}
                      variant={level === 0 ? 'subtitle1' : level === 1 ? 'body2' : 'body1'}
                      onDoubleClick={() => handleEditTitle(accordionId, item.title)} // Enable edit mode on double-click
                    >
                      {item.title}
                    </Typography>
                  )}
                  {level === 0 && item.children && (
                    <Typography
                      component="span"
                      sx={{ marginLeft: 1, color: 'text.secondary', fontSize: '0.85em' }}
                    >
                      {item.children.length}
                    </Typography>
                  )}
                  {level === 1 && (item.dependencies?.length || 0) > 0 && (
                    <Stack
                      direction="row"
                      alignItems="center"
                      gap={1}
                      ml={3}
                    >
                      <SvgIcon sx={{ fontSize: '16px', color: 'success.main' }}>
                        <FontAwesomeIcon icon={faDiagramSubtask} />
                      </SvgIcon>
                      {item.dependencies && item.dependencies.length === 1 ? (
                        <Typography
                          variant="body2"
                          color={'success.main'}
                        >
                          {item.dependencies[0]}
                        </Typography>
                      ) : item.dependencies && item.dependencies.length > 1 ? (
                        <Tooltip
                          arrow
                          placement="right"
                          title={
                            <Stack spacing={1}>
                              {item.dependencies.map((dependency, index) => (
                                <Typography
                                  key={index}
                                  variant="body2"
                                  color="text.primary"
                                >
                                  {dependency}
                                </Typography>
                              ))}
                            </Stack>
                          }
                        >
                          <Typography
                            variant="body2"
                            color={'success.main'}
                            sx={{ cursor: 'pointer' }}
                          >
                            {item.dependencies.length} Dependencies
                          </Typography>
                        </Tooltip>
                      ) : null}
                    </Stack>
                  )}
                </Stack>

                <Stack
                  direction="row"
                  alignItems="center"
                  gap={1}
                  mr={0.5}
                  sx={{
                    minWidth: '100px',
                    justifyContent: 'flex-end',
                  }}
                >
                  {level === 1 && (
                    <>
                      <Stack>
                        <Tooltip
                          arrow
                          placement="left"
                          title={item.owner}
                        >
                          <Avatar
                            sx={{
                              width: '25px',
                              height: '25px',
                              fontSize: '12px',
                              backgroundColor:
                                avatarBackgroundColors.find((color) => color.id === index)?.color ||
                                '#FFFFFF',
                            }}
                            {...stringAvatar(item.owner || 'Unknown')}
                          />
                        </Tooltip>
                      </Stack>
                    </>
                  )}
                  {hoveredAccordion === accordionId && (
                    <Stack
                      direction="row"
                      alignItems="center"
                      gap={1}
                      mr={level === 1 ? accordionLevel1MR : 0}
                    >
                      <IconButton
                      // onClick={() => handleAccordionDelete(accordionId)}
                      >
                        <FontAwesomeIcon
                          icon={faTrash}
                          fontSize="20px"
                        />
                      </IconButton>
                      <IconButton
                        onClick={() => {
                          // setTitlePropertiesOpen(false);
                          // setTaskPropertiesOpen(false);
                          // setFieldPropertiesOpen(false);
                          // if (sectionPropertiesOpen === false) {
                          //   setSectionPropertiesOpen(true);
                          // }
                        }}
                      >
                        <FontAwesomeIcon
                          icon={faGear}
                          fontSize="20px"
                        />
                      </IconButton>
                      <IconButton>
                        <FontAwesomeIcon
                          icon={faGripDotsVertical}
                          fontSize="20px"
                        />
                      </IconButton>
                    </Stack>
                  )}
                </Stack>
              </Stack>
            </AccordionSummary>
            <AccordionDetails>
              {item.type === 'table' ? (
                <Stack pl={1.5}>
                  <Table
                    className="noRowBorders"
                    sx={{
                      width: 936,
                      '& .MuiTableCell-body:first-child': {
                        width: '200px !important',
                        color: 'text.secondary',
                      },
                    }}
                  >
                    <TableBody>
                      {item.content?.map((row, rowIndex) => {
                        const rowId = `${accordionId}-row-${rowIndex}`;
                        return (
                          <Stack
                            gap={1}
                            sx={{ width: '100%' }}
                          >
                            <TableRow
                              key={rowIndex}
                              onMouseEnter={() => setHoveredRow(rowId)}
                              onMouseLeave={() => setHoveredRow(null)}
                              onClick={() => {
                                if (setSelectedField) setSelectedField(rowId);
                                if (setSectionPropertiesOpen) setSectionPropertiesOpen(false);
                                if (setTitlePropertiesOpen) setTitlePropertiesOpen(false);
                                if (setTaskPropertiesOpen) setTaskPropertiesOpen(false);
                                if (setFieldPropertiesOpen) setFieldPropertiesOpen(true);
                                setCurrentLabel(row.label);
                                setEditableLabel('');
                              }}
                              sx={{
                                border: isSelectedField === rowId ? '1px solid' : '1px solid',
                                borderColor:
                                  isSelectedField === rowId ? 'primary.main' : 'transparent',
                                height: 'auto',
                                borderRadius: '12px',
                                cursor: 'pointer',
                              }}
                            >
                              <Stack
                                direction="row"
                                alignItems="center"
                                sx={{ width: '100%' }}
                              >
                                <TableCell>
                                  <Stack
                                    direction="row"
                                    alignItems="center"
                                    gap={1}
                                  >
                                    <Stack
                                      direction="row"
                                      alignItems="center"
                                      gap={1}
                                    >
                                      <IconButton
                                        sx={{
                                          opacity: hoveredRow === rowId ? 1 : 0,
                                          transition: 'opacity 0.01s ease',
                                        }}
                                        onClick={handleMenuClick}
                                      >
                                        <FontAwesomeIcon
                                          icon={faPlus}
                                          fontSize="20px"
                                        />
                                      </IconButton>
                                      {isEditing === rowId ? (
                                        <TextField
                                          value={editableLabel}
                                          onChange={(e) => setEditableLabel(e.target.value)}
                                          onBlur={() => handleSaveLabel(rowId)}
                                          onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleSaveLabel(rowId);
                                          }}
                                          autoFocus
                                          size="small"
                                          variant="outlined"
                                          sx={{
                                            flexGrow: 1,
                                            '&.MuiTextField-root .MuiInputBase-root': {
                                              borderColor: 'transparent',
                                            },
                                            '&.MuiTextField-root .MuiInputBase-root:hover': {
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
                                          variant="body2"
                                          sx={{ color: 'text.secondary', cursor: 'pointer' }}
                                          onDoubleClick={() => handleEditLabel(rowId, row.label)}
                                        >
                                          {row.label}
                                        </Typography>
                                      )}
                                    </Stack>
                                    {row.mandatory === true && (
                                      <sup
                                        className="required-asterisk"
                                        style={{ color: 'red' }}
                                      >
                                        *
                                      </sup>
                                    )}
                                  </Stack>
                                </TableCell>
                                <TableCell>
                                  <Stack
                                    direction="row"
                                    gap={1}
                                    alignItems="center"
                                    sx={{
                                      width: accordionTableWidth,
                                    }}
                                  >
                                    {row.type === 'paragraph' || row.type === 'Paragraph' ? (
                                      <>
                                        <TextField
                                          multiline
                                          rows={2}
                                          variant="filled"
                                          placeholder="Enter Description"
                                          size="small"
                                          type={row.type || 'text'}
                                          sx={{
                                            width: TextfieldWidth,
                                            // flexGrow: 1,
                                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                                              borderColor: 'transparent',
                                            },
                                            '& .MuiFormLabel-asterisk': {
                                              color: 'error.main',
                                            },
                                            '& .MuiInputBase-root': {
                                              overflow: 'hidden',
                                            },
                                            '& .MuiFilledInput-input': {
                                              paddingTop: '0px !important',
                                              paddingBottom: '0px !important',
                                              padding: '0px !important',
                                            },
                                            '& .MuiFilledInput-root': {
                                              padding: '8px 8px !important',
                                            },
                                            '& .MuiInputBase-input::placeholder': {
                                              color: 'text.secondary',
                                              opacity: 1,
                                            },
                                          }}
                                          InputProps={{
                                            endAdornment: (
                                              <SvgIcon
                                                sx={{
                                                  fontSize: '16px',
                                                  cursor: 'pointer',
                                                  color: 'text.secondary',
                                                }}
                                              >
                                                {renderIcon(row.type || 'default')}
                                              </SvgIcon>
                                            ),
                                          }}
                                        />
                                      </>
                                    ) : row.type === 'dropdown' || row.type === 'Dropdown' ? (
                                      <>
                                        <Autocomplete
                                          options={[
                                            'Option 1',
                                            'Option 2',
                                            'Option 3',
                                            'Option 4',
                                            'Option 5',
                                          ]}
                                          renderInput={(params) => (
                                            <TextField
                                              {...params}
                                              variant="filled"
                                              size="small"
                                              placeholder="Select Option"
                                              type={row.type || 'text'}
                                              sx={{
                                                width: TextfieldWidth,
                                                flexGrow: 1,
                                                '&.MuiTextField-root .MuiInputBase-root:hover': {
                                                  borderColor: 'transparent',
                                                },
                                                '& .MuiFormLabel-asterisk': {
                                                  color: 'error.main',
                                                },
                                                '& .MuiInputBase-root': {
                                                  overflow: 'hidden',
                                                },
                                                '& .MuiFilledInput-input': {
                                                  paddingTop: '0px !important',
                                                  paddingBottom: '0px !important',
                                                  padding: '0px !important',
                                                },
                                                '& .MuiFilledInput-root': {
                                                  padding: '8px 8px !important',
                                                },
                                                '& .MuiInputBase-input::placeholder': {
                                                  color: 'text.secondary',
                                                  opacity: 1,
                                                },
                                              }}
                                              InputProps={{
                                                ...params.InputProps,
                                                endAdornment: (
                                                  <SvgIcon
                                                    sx={{
                                                      fontSize: '16px',
                                                      cursor: 'pointer',
                                                      color: 'text.secondary',
                                                    }}
                                                  >
                                                    {renderIcon(row.type || 'default')}
                                                  </SvgIcon>
                                                ),
                                              }}
                                            />
                                          )}
                                        />
                                      </>
                                    ) : row.type === 'document' || row.type === 'Document' ? (
                                      <>
                                        <FileDropzone
                                          accept={{ 'image/*, document/*': [] }}
                                          caption="(Maximum 10MB)"
                                          width={TextfieldWidth}
                                          uploaderText="Choose a file or drag here"
                                          files={files[accordionId] || []}
                                          onDrop={(newFiles) =>
                                            handleFilesDrop(accordionId, newFiles)
                                          }
                                          onRemove={(file) => handleFileRemove(accordionId, file)}
                                          onRemoveAll={() => handleFilesRemoveAll(accordionId)}
                                        />
                                      </>
                                    ) : (
                                      <>
                                        <TextField
                                          type={row.type || 'text'}
                                          variant="filled"
                                          placeholder="Enter Value"
                                          size="small"
                                          sx={{
                                            width: TextfieldWidth,
                                            // flexGrow: 1,
                                            '&.MuiTextField-root .MuiInputBase-root:hover': {
                                              borderColor: 'transparent',
                                            },
                                            '& .MuiFormLabel-asterisk': {
                                              color: 'error.main',
                                            },
                                            '& .MuiInputBase-root': {
                                              overflow: 'hidden',
                                            },
                                            '& .MuiFilledInput-input': {
                                              paddingTop: '0px !important',
                                              paddingBottom: '0px !important',
                                              padding: '0px !important',
                                            },
                                            '& .MuiFilledInput-root': {
                                              padding: '8px 8px !important',
                                            },
                                            '& .MuiInputBase-input::placeholder': {
                                              color: 'text.secondary',
                                              opacity: 1,
                                            },
                                          }}
                                          InputProps={{
                                            endAdornment:
                                              row.type !== 'date' && row.type !== 'Date' ? (
                                                <SvgIcon
                                                  sx={{
                                                    fontSize: '16px',
                                                    cursor: 'pointer',
                                                    color: 'text.secondary',
                                                  }}
                                                >
                                                  {renderIcon(row.type || 'default')}
                                                </SvgIcon>
                                              ) : null,
                                          }}
                                        />
                                      </>
                                    )}
                                    {hoveredRow === rowId && (
                                      <Checkbox
                                        sx={{
                                          color: 'text.secondary',
                                          '&.Mui-checked': {
                                            color: 'error.main',
                                          },
                                        }}
                                        icon={<FontAwesomeIcon icon={faAsterisk} />}
                                        checkedIcon={<FontAwesomeIcon icon={faAsterisk} />}
                                        checked={row.mandatory}
                                        // onChange={() => handleRequiredToggle(accordionChildId)}
                                      />
                                    )}
                                  </Stack>
                                </TableCell>
                                <TableCell
                                  align="right"
                                  sx={{
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                    alignItems: 'center',
                                    marginLeft: fieldActionButtonsLeftPadding,
                                  }}
                                >
                                  {hoveredRow === rowId && (
                                    <Stack
                                      direction="row"
                                      alignItems="center"
                                      gap={1}
                                      sx={{
                                        // minWidth: '100px',
                                        justifyContent: 'flex-end',
                                      }}
                                    >
                                      <IconButton
                                        onClick={() => handleRowDelete(accordionId, rowIndex)}
                                      >
                                        <FontAwesomeIcon
                                          icon={faTrash}
                                          fontSize="20px"
                                        />
                                      </IconButton>
                                      <IconButton
                                        onClick={() => {
                                          // setTitlePropertiesOpen(false);
                                          // setTaskPropertiesOpen(false);
                                          // setFieldPropertiesOpen(false);
                                          // if (sectionPropertiesOpen === false) {
                                          //   setSectionPropertiesOpen(true);
                                          // }
                                        }}
                                      >
                                        <FontAwesomeIcon
                                          icon={faGear}
                                          fontSize="20px"
                                        />
                                      </IconButton>
                                      <IconButton>
                                        <FontAwesomeIcon
                                          icon={faGripDotsVertical}
                                          fontSize="20px"
                                        />
                                      </IconButton>
                                    </Stack>
                                  )}
                                </TableCell>
                              </Stack>
                            </TableRow>
                          </Stack>
                        );
                      })}
                    </TableBody>
                  </Table>
                  <Stack
                    alignItems="center"
                    direction="row"
                    mt={1}
                    ml={2}
                    sx={{
                      opacity: hoveredAccordion === accordionId ? 1 : 0,
                      transition: 'opacity 0.01s ease',
                    }}
                  >
                    <IconButton onClick={handleMenuClick}>
                      <FontAwesomeIcon
                        icon={faPlus}
                        fontSize="20px"
                      />
                    </IconButton>
                    <TextField
                      fullWidth
                      onKeyDown={(e) => {
                        setMenuAnchor(e.currentTarget);
                        setShowMenu(true);
                      }}
                      placeholder='Type "/" to insert Field Blocks'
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
                  </Stack>
                </Stack>
              ) : item.children ? (
                <Stack
                  pl={1.5}
                  sx={{ width: viewRightPanel ? '980px' : '1444px' }}
                >
                  {renderAccordion(item.children, level + 1)}
                  <Stack
                    alignItems="center"
                    direction="row"
                    mt={1}
                    gap={0.5}
                    ml={2.75}
                    sx={{
                      opacity: hoveredAccordion === accordionId ? 1 : 0,
                      transition: 'opacity 0.01s ease',
                    }}
                  >
                    <IconButton onClick={handleMenuClick}>
                      <FontAwesomeIcon
                        icon={faPlus}
                        fontSize="20px"
                      />
                    </IconButton>
                    <TextField
                      fullWidth
                      onKeyDown={(e) => {
                        setMenuAnchor(e.currentTarget);
                        setShowMenu(true);
                      }}
                      placeholder='Type "/" to insert Field Blocks'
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
                  </Stack>
                </Stack>
              ) : null}
            </AccordionDetails>
          </Accordion>
        </>
      );
    });
  };

  return (
    <div>
      {renderAccordion(data)}{' '}
      <Stack
        alignItems="center"
        direction="row"
        mt={1}
        gap={0.5}
        ml={2.25}
        // sx={{
        //   opacity: hoveredAccordion === accordionId ? 1 : 0,
        //   transition: 'opacity 0.01s ease',
        // }}
      >
        <IconButton onClick={handleMenuClick}>
          <FontAwesomeIcon
            icon={faPlus}
            fontSize="20px"
          />
        </IconButton>
        <TextField
          fullWidth
          onKeyDown={(e) => {
            setMenuAnchor(e.currentTarget);
            setShowMenu(true);
          }}
          placeholder='Type "/" to insert Field Blocks'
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
      </Stack>
      <Menu
        anchorEl={menuAnchor}
        open={showMenu}
        onClose={() => setShowMenu(false)}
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
                // handleMenuSelect(option.label, option.type);
                setShowMenu(false);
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
                // handleMenuSelect(option.label, option.type);
                setShowMenu(false);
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
    </div>
  );
};

export default GenericAccordion;
