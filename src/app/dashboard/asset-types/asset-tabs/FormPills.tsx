import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Grid from '@mui/material/Unstable_Grid2';
import {
  Box,
  Chip,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  Stack,
  SvgIcon,
  TextField,
  Tooltip,
  Typography,
  Button,
  Table,
  TableBody,
  TableRow,
  TableCell,
  Select,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faTrash } from '@fortawesome/pro-regular-svg-icons';
import { faEdit } from '@fortawesome/pro-light-svg-icons';
import { faCheck, faTimes, faChevronLeft, faChevronRight } from '@fortawesome/pro-light-svg-icons';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DriveFileRenameOutlineIcon from '@mui/icons-material/DriveFileRenameOutline';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { useUI } from 'src/lib/hooks/use-ui';

interface FormPillsProps {
  canAddNewChip?: boolean;
}

export const FormPills = ({ canAddNewChip = true }: FormPillsProps) => {
  const { showSnackbar } = useUI();
  const [isSearchFromsOpen, setIsSearchFromsOpen] = useState(false);
  const [createDrawer, setCreateDrawer] = useState(false);
  const [typeName, setTypeName] = useState('');
  const [createFromValue, setCreateFromValue] = useState('emptyform');
  const [createFromOptions] = useState([
    { value: 'createnew', label: 'Create New Form' },
    { value: 'basebandunit', label: 'Base Band Unit' },
    { value: 'rectifier', label: 'Rectifier' },
    { value: 'microwave', label: 'Microwave' },
  ]);
  const isLeftPanelOpen: boolean =
    typeof window !== 'undefined' && localStorage.getItem('openDrawer') === 'true';

  const initialChipViews = [
    { id: 1, label: 'Router', value: 'default', isNotSaved: true, isDefault: true },
    { id: 2, label: 'Base Band Unit', value: 'unit', isNotSaved: false, isDefault: false },
    { id: 3, label: 'Rectifier', value: 'rectifier', isNotSaved: false, isDefault: false },
    { id: 4, label: 'Microwave', value: 'microwave', isNotSaved: false, isDefault: false },
  ];

  const [selectedChipView, setSelectedChipView] = useState<string>(
    () => (typeof window !== 'undefined' && localStorage.getItem('selectedAssetPill')) || 'default'
  );
  const [chipViews, setChipViews] = useState(() => {
    if (typeof window === 'undefined') return initialChipViews;
    try {
      const stored = localStorage.getItem('assetPills');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length) {
          return parsed;
        }
      }
    } catch {}
    return initialChipViews;
  });
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [editingChip, setEditingChip] = useState<any>(null);
  const [editingChipName, setEditingChipName] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newChipName, setNewChipName] = useState('');
  const [nextChipId, setNextChipId] = useState(() => {
    const maxId = Array.isArray(chipViews)
      ? chipViews.reduce((m: number, c: any) => (c?.id > m ? c.id : m), 0)
      : 0;
    return Math.max(5, maxId + 1);
  });
  const [editingChipId, setEditingChipId] = useState<number | null>(null);
  const [searchValueFroms, setSearchValueFroms] = useState<string>('');

  const chipScrollRef = useRef<HTMLDivElement | null>(null);
  const addButtonStickyRef = useRef<HTMLDivElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = chipScrollRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth);
  }, []);

  const scrollChipsLeft = () => {
    if (chipScrollRef.current) {
      chipScrollRef.current.scrollBy({ left: -240, behavior: 'smooth' });
    }
  };
  const scrollChipsRight = () => {
    if (chipScrollRef.current) {
      chipScrollRef.current.scrollBy({ left: 240, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    updateScrollButtons();
  }, [updateScrollButtons, isSearchFromsOpen, chipViews, selectedChipView]);

  // Persist chip views list so pills survive tab switches/unmounts
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('assetPills', JSON.stringify(chipViews));
      } catch {}
    }
  }, [chipViews]);

  // Persist selected pill across tab switches and reloads
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('selectedAssetPill', selectedChipView);
    }
  }, [selectedChipView]);
  useEffect(() => {
    const el = chipScrollRef.current;
    if (!el) return;
    const onScroll = () => updateScrollButtons();
    el.addEventListener('scroll', onScroll);
    return () => el.removeEventListener('scroll', onScroll);
  }, [updateScrollButtons]);

  const filteredChipViews = useMemo(
    () =>
      chipViews.filter((view) =>
        !searchValueFroms
          ? true
          : String(view.label).toLowerCase().includes(String(searchValueFroms).toLowerCase())
      ),
    [chipViews, searchValueFroms]
  );

  const handleChipViewChange = useCallback((value: string): void => {
    setSelectedChipView(value);
  }, []);

  const handleMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>, chip: any): void => {
    setAnchorEl(event.currentTarget);
    setEditingChip(chip);
  }, []);
  const handleMenuClose = useCallback((): void => {
    setAnchorEl(null);
    if (!editingChipName && editingChipId === null) {
      setEditingChip(null);
    }
  }, [editingChipName, editingChipId]);
  const handleEditChip = useCallback((): void => {
    if (editingChip) {
      setEditingChipName(editingChip.label);
      setEditingChipId(editingChip.id);
    }
    handleMenuClose();
  }, [editingChip, handleMenuClose]);
  const handleDeleteChip = useCallback((): void => {
    if (editingChip) {
      setChipViews((prev) => prev.filter((chip) => chip.id !== editingChip.id));
      if (selectedChipView === editingChip.value) {
        setSelectedChipView(chipViews[0]?.value || '');
      }
    }
    handleMenuClose();
  }, [editingChip, selectedChipView, chipViews, handleMenuClose]);
  const handleSaveEdit = useCallback((): void => {
    if (editingChipId !== null) {
      setChipViews((prev) =>
        prev.map((chip) =>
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

  const handleCancelEdit = useCallback((): void => {
    setEditingChipId(null);
    setEditingChipName('');
    setEditingChip(null);
    setAnchorEl(null);
  }, []);

  const handleSaveNew = useCallback((): void => {
    if (newChipName.trim()) {
      const newChip = {
        id: nextChipId,
        label: newChipName,
        value: newChipName.toLowerCase().replace(/\s+/g, '-'),
        isNotSaved: false,
        isDefault: false,
      } as any;
      setChipViews((prev) => [...prev, newChip]);
      setNextChipId((id) => id + 1);
      setNewChipName('');
      setIsAddingNew(false);
    }
  }, [newChipName, nextChipId]);

  const handleCancelNew = useCallback((): void => {
    setNewChipName('');
    setIsAddingNew(false);
  }, []);

  const handleCreateNew = useCallback((): void => {
    setCreateDrawer(true);
    setAnchorEl(null);
    setEditingChip(null);
  }, []);
  return (
    <>
      {/* Chip-style switch buttons */}

      <Grid
        container
        spacing={0}
        mt={'0 !important'}
      >
        <Grid
          xl={12}
          md={12}
        >
          <Stack
            direction="row"
            spacing={2}
            alignItems="center"
          >
            <Box
              sx={{
                mt: '0 !important',
                py: 2,
                '&:hover': { '.menu-button': { opacity: 1 } },
              }}
            >
              <Stack
                direction="row"
                spacing={0}
                alignItems="center"
              >
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  mr={1}
                >
                  <Tooltip title={isSearchFromsOpen ? 'Close Search' : 'Search Forms'}>
                    <IconButton
                      onClick={() => {
                        if (isSearchFromsOpen) {
                          setSearchValueFroms('');
                          setIsSearchFromsOpen(false);
                        } else {
                          setIsSearchFromsOpen(true);
                        }
                      }}
                      sx={{
                        transition: 'all 0.3s ease-in-out',
                        backgroundColor: isSearchFromsOpen ? 'primary.main' : 'transparent',
                        color: isSearchFromsOpen ? 'white' : 'text.secondary',
                        '&:hover': {
                          backgroundColor: isSearchFromsOpen ? 'primary.dark' : 'transparent',
                          color: isSearchFromsOpen ? 'white' : 'primary.main',
                        },
                      }}
                    >
                      <SvgIcon sx={{ fontSize: '16px' }}>
                        <FontAwesomeIcon icon={faMagnifyingGlass} />
                      </SvgIcon>
                    </IconButton>
                  </Tooltip>
                  {/* {isSearchFromsOpen && ( */}
                  <TextField
                    value={searchValueFroms}
                    onChange={(e) => setSearchValueFroms(e.target.value)}
                    placeholder="Search Forms"
                    variant="outlined"
                    size="small"
                    sx={{
                      transition: 'all 0.3s ease-in-out',
                      borderRadius: '20px',
                      backgroundColor: 'common.white',
                      '& .MuiInputBase-root': {
                        borderRadius: '20px',
                      },
                      '& .MuiInputBase-input': {
                        pt: '6px',
                        pb: '7px',
                      },
                      '&.MuiFormControl-root': {
                        pb: 0,
                        width: isSearchFromsOpen ? '220px' : '0px',
                        opacity: isSearchFromsOpen ? 1 : 0,
                        marginLeft: isSearchFromsOpen ? '8px' : '0px !important',
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <FontAwesomeIcon
                            color="palette.neutral[500]"
                            icon={faMagnifyingGlass}
                          />
                        </InputAdornment>
                      ),
                      endAdornment: searchValueFroms ? (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setSearchValueFroms('')}
                            sx={{
                              '&:hover': {
                                color: 'primary.main',
                              },
                            }}
                          >
                            <SvgIcon sx={{ fontSize: '16px' }}>
                              <FontAwesomeIcon
                                color="palette.neutral[500]"
                                size="sm"
                                icon={faTimes}
                              />
                            </SvgIcon>
                          </IconButton>
                        </InputAdornment>
                      ) : undefined,
                    }}
                  />
                  {/* )} */}
                </Stack>
                <Stack
                  direction="row"
                  spacing={0}
                  alignItems="center"
                  sx={{
                    maxWidth: isSearchFromsOpen
                      ? isLeftPanelOpen
                        ? 'calc(100vw - 664px)'
                        : 'calc(100vw - 448px)'
                      : isLeftPanelOpen
                      ? 'calc(100vw - 436px)'
                      : 'calc(100vw - 220px)',
                    transition: 'all 0.3s ease-in-out',
                    overflowX: 'auto',
                    overflowY: 'hidden',
                    height: '37px',
                    flexWrap: 'nowrap',
                    '&::-webkit-scrollbar': { display: 'none' },
                    scrollbarWidth: 'none',
                  }}
                  ref={chipScrollRef}
                >
                  {filteredChipViews.map((view) => (
                    <Box
                      key={view.value}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      {editingChipId === view.id ? (
                        // Inline editing mode
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          <TextField
                            value={editingChipName}
                            onChange={(e) => setEditingChipName(e.target.value)}
                            variant="outlined"
                            size="small"
                            sx={{
                              width: '250px',
                              '& .MuiOutlinedInput-root': {
                                borderRadius: '20px',
                                height: '36px',
                                backgroundColor: 'white',
                                borderColor: 'grey.300',
                              },
                            }}
                            autoFocus
                          />
                          <IconButton
                            size="small"
                            onClick={handleSaveEdit}
                            sx={{ color: 'success.main' }}
                          >
                            <FontAwesomeIcon
                              icon={faCheck}
                              fontSize={16}
                            />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={handleCancelEdit}
                            sx={{ color: 'error.main' }}
                          >
                            <FontAwesomeIcon
                              icon={faTimes}
                              fontSize={16}
                            />
                          </IconButton>
                        </Box>
                      ) : (
                        // Normal chip display
                        <>
                          <Chip
                            label={view.label}
                            size="small"
                            onClick={() => handleChipViewChange(view.value)}
                            variant={selectedChipView === view.value ? 'filled' : 'outlined'}
                            onDelete={view.isNotSaved ? () => console.log('delete') : undefined}
                            deleteIcon={
                              <Tooltip
                                placement="top-start"
                                title={'Unsaved changes'}
                              >
                                <DriveFileRenameOutlineIcon />
                              </Tooltip>
                            }
                            icon={
                              view.isDefault ? (
                                <>
                                  <Tooltip
                                    placement="top-start"
                                    title={'Default category'}
                                  >
                                    <HomeOutlined />
                                  </Tooltip>
                                </>
                              ) : undefined
                            }
                            sx={{
                              backgroundColor:
                                selectedChipView === view.value ? 'primary.main' : 'transparent',
                              color: selectedChipView === view.value ? 'white' : 'text.secondary',
                              '& .MuiSvgIcon-root': {
                                color:
                                  selectedChipView === view.value ? 'common.white' : 'grey.500',
                                fontSize: '18px',
                                '&.MuiChip-deleteIcon': {
                                  color:
                                    selectedChipView === view.value ? 'common.white' : 'grey.500',
                                  mx: 0,
                                },
                              },
                              borderColor:
                                selectedChipView === view.value ? 'primary.main' : 'grey.300',
                              '&:hover': {
                                backgroundColor:
                                  selectedChipView === view.value ? 'primary.dark' : 'grey.100',
                              },
                              '& .MuiChip-deleteIcon': {
                                '&:hover': {
                                  color:
                                    selectedChipView === view.value ? 'common.white' : 'grey.500',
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
                            size="small"
                            onClick={(e) => handleMenuOpen(e, view)}
                            className="menu-button"
                            sx={{
                              width: '24px',
                              height: '24px',
                              color: 'grey.500',
                              opacity: 0,
                              mx: 0.5,
                              transition: 'opacity 0.3s ease-in-out',
                              '&:hover': {
                                color: 'primary.main',
                              },
                            }}
                          >
                            <MoreVertIcon fontSize="small" />
                          </IconButton>
                        </>
                      )}
                    </Box>
                  ))}
                  {searchValueFroms && filteredChipViews.length === 0 && (
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100%',
                      }}
                    >
                      <Typography variant="h6">No categories found</Typography>
                    </Box>
                  )}
                  {!searchValueFroms && canAddNewChip && (
                    <Stack
                      sx={{
                        position: 'sticky',
                        right: 0,
                        zIndex: 1000,
                        backgroundColor: 'background.default',
                      }}
                      ref={addButtonStickyRef}
                    >
                      {isAddingNew ? (
                        // Inline add new chip mode
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                          }}
                        >
                          <TextField
                            value={newChipName}
                            onChange={(e) => setNewChipName(e.target.value)}
                            variant="outlined"
                            size="small"
                            placeholder="Enter category name"
                            sx={{
                              width: '250px',
                              '& .MuiOutlinedInput-root': {
                                borderRadius: '20px',
                                height: '36px',
                                backgroundColor: 'white',
                                borderColor: 'grey.300',
                              },
                            }}
                            autoFocus
                          />
                          <IconButton
                            size="small"
                            onClick={handleSaveNew}
                            disabled={!newChipName.trim()}
                            sx={{ color: 'success.main' }}
                          >
                            <FontAwesomeIcon
                              icon={faCheck}
                              fontSize={16}
                            />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={handleCancelNew}
                            sx={{ color: 'error.main' }}
                          >
                            <FontAwesomeIcon
                              icon={faTimes}
                              fontSize={16}
                            />
                          </IconButton>
                        </Box>
                      ) : (
                        // Add new chip button
                        <>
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
                              },
                            }}
                            onClick={handleCreateNew}
                          >
                            <AddIcon />
                          </IconButton>
                        </>
                      )}
                    </Stack>
                  )}
                </Stack>
                {filteredChipViews.length > 0 && (canScrollLeft || canScrollRight) && (
                  <Stack
                    direction="row"
                    spacing={1}
                    alignItems="center"
                    ml={1}
                  >
                    <IconButton
                      onClick={scrollChipsLeft}
                      disabled={!canScrollLeft}
                    >
                      <SvgIcon sx={{ fontSize: '16px' }}>
                        <FontAwesomeIcon icon={faChevronLeft} />
                      </SvgIcon>
                    </IconButton>
                    <IconButton
                      onClick={scrollChipsRight}
                      disabled={!canScrollRight}
                    >
                      <SvgIcon sx={{ fontSize: '16px' }}>
                        <FontAwesomeIcon icon={faChevronRight} />
                      </SvgIcon>
                    </IconButton>
                  </Stack>
                )}
              </Stack>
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
                  <FontAwesomeIcon
                    icon={faEdit}
                    style={{ marginRight: '8px' }}
                  />
                  Edit
                </MenuItem>
                {chipViews.length > 1 && (
                  <MenuItem
                    onClick={handleDeleteChip}
                    sx={{ color: 'error.main' }}
                  >
                    <FontAwesomeIcon
                      icon={faTrash}
                      style={{ marginRight: '8px' }}
                    />
                    Delete
                  </MenuItem>
                )}
              </Menu>
            </Box>
          </Stack>
        </Grid>
      </Grid>

      <CustomDrawer
        isOpen={createDrawer}
        onClose={() => {
          setCreateDrawer(false);
          setTypeName('');
          setCreateFromValue('emptyform');
        }}
        title={'Assets'}
        subTitle={'Create Type'}
        drawerWidth={'50vw'}
        actionButton={
          <>
            <Button
              onClick={() => {
                setCreateDrawer(false);
                setTypeName('');
                setCreateFromValue('emptyform');
              }}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (typeName.trim()) {
                  const newChip = {
                    id: nextChipId,
                    label: typeName.trim(),
                    value: typeName.trim().toLowerCase().replace(/\s+/g, '-'),
                    isNotSaved: false,
                    isDefault: false,
                  } as any;
                  setChipViews((prev) => [...prev, newChip]);
                  setNextChipId((id) => id + 1);
                  setSelectedChipView(newChip.value);
                  setTypeName('');
                  setCreateFromValue('emptyform');
                  setCreateDrawer(false);
                  showSnackbar('success', 'Asset has been Created!');

                  // Scroll to the end to show the newly created pill
                  setTimeout(() => {
                    if (chipScrollRef.current) {
                      chipScrollRef.current.scrollTo({
                        left: chipScrollRef.current.scrollWidth,
                        behavior: 'smooth',
                      });
                    }
                  }, 100);
                }
              }}
              color="primary"
              variant="contained"
              disabled={!typeName.trim()}
            >
              Create
            </Button>
          </>
        }
        content={
          <Scrollbar sx={{ maxHeight: 'calc(100dvh - 116px)' }}>
            <Stack p={'2px'}>
              <Table
                className="editable-tasks-drawer noRowBorders standardPadding"
                sx={{
                  minWidth: { xs: 'auto', sm: 700 },
                  '& .MuiTableCell-body:first-child': {
                    width: { xs: 'auto', sm: '226px' },
                    color: 'text.secondary',
                  },
                }}
              >
                <TableBody>
                  <TableRow>
                    <TableCell>
                      <Typography>Create From</Typography>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={createFromValue}
                        onChange={(e) => setCreateFromValue(e.target.value as string)}
                        fullWidth
                        sx={{
                          '&.Mui-disabled .MuiOutlinedInput-notchedOutline': {
                            borderColor: '#E5E7EB',
                          },
                        }}
                      >
                        <MenuItem
                          value="emptyform"
                          disabled
                          sx={{
                            color: 'text.secondary',
                          }}
                        >
                          Select create from
                        </MenuItem>
                        {createFromOptions.map((type) => (
                          <MenuItem
                            key={type.value}
                            value={type.value}
                          >
                            <Stack
                              direction="row"
                              alignItems="center"
                              spacing={1}
                            >
                              <Typography>{type.label}</Typography>
                            </Stack>
                          </MenuItem>
                        ))}
                      </Select>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>
                      <Typography>
                        Type <sup className="required-asterisk">*</sup>
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <TextField
                        type="text"
                        placeholder="Type Name"
                        value={typeName}
                        onChange={(e) => setTypeName(e.target.value)}
                        fullWidth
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
                          mb: 1,
                        }}
                      />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </Stack>
          </Scrollbar>
        }
      />
    </>
  );
};
