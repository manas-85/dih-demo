'use client';

import {
  Box,
  Card,
  IconButton,
  MenuItem,
  Menu,
  DialogContent,
  Drawer,
  Stack,
  DialogTitle,
  DialogActions,
  Button,
  Link,
  Avatar,
  SvgIcon,
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableBody,
  TableCell,
  TablePagination,
  Palette,
  OutlinedInput,
  InputAdornment,
  Checkbox,
  Tooltip,
  Tabs,
  Tab,
} from '@mui/material';
import React, { useState, useEffect } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { GridColDef, GRID_CHECKBOX_SELECTION_COL_DEF, GridRowParams } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faEllipsisStrokeVertical,
  faPlus,
  faAngleDown,
  faPen,
  faArrowRotateRight,
  faThumbsUp,
  faBan,
  faMagnifyingGlass,
  faBarsFilter,
  faSheetPlastic,
} from '@fortawesome/pro-light-svg-icons';
import {
  convertHexToRGBA,
  formatCustomCompleteDate,
  formatCustomTime,
} from 'src/custom-components/reusable-functions/functions';
import { SeverityPill } from 'src/components/severity-pill';
import {
  getColorByIndex,
  getLighterColorByIndex,
  AvatarBackgroundColor,
} from 'src/custom-components/avatar-background-color/avatarBgColor';
import Grid from '@mui/system/Unstable_Grid';
import CustomChecklistButton from 'src/custom-components/custom-checklist-button/custom-checklist-button';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { auditApi } from 'src/app/api/audit';
import { AuditHistoryItem, AuditHistoryResponse, AuditHistoryParams } from 'src/types/audit-logs';

type Severity = 'Critical' | 'Low' | 'Medium' | 'High';

const Page = () => {
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  // API state management
  const [auditData, setAuditData] = useState<AuditHistoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(100);
  
  // Filter state
  const [filters, setFilters] = useState<AuditHistoryParams>({
    pageNumber: 1,
    pageSize: 100,
  });

  // Tab state
  const [activeTab, setActiveTab] = useState<number>(0);


  const getColor = (severity: Severity) => {
    switch (severity) {
      case 'Critical':
        return 'error';
        break;
      case 'Low':
        return 'info';
        break;
      case 'Medium':
        return 'primary';
        break;
      case 'High':
        return 'warning';
        break;
      default:
        return 'secondary';
    }
  };

  function stringAvatar(name: string) {
    if (!name || typeof name !== 'string') {
      return { children: '??' };
    }
    
    const nameParts = name.trim().split(' ').filter(part => part.length > 0);
    
    if (nameParts.length === 0) {
      return { children: '??' };
    } else if (nameParts.length === 1) {
      return { children: nameParts[0][0].toUpperCase() };
    } else {
      return { 
        children: `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase() 
      };
    }
  }

  const columns = [
    { id: 'category', label: 'Category', minWidth: 150, align: 'left' },
    { id: 'subcategory', label: 'Subcategory', minWidth: 150, align: 'left' },
    { id: 'action', label: 'Action', minWidth: 120, align: 'left' },
    { id: 'modifiedBy', label: 'Modified By', minWidth: 150, align: 'left' },
    { id: 'dateOfChange', label: 'Date of Change', minWidth: 180, align: 'left' },
    { id: 'source', label: 'Source', minWidth: 120, align: 'left' },
  ];
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);

  const [openDrawer, setOpenDrawer] = React.useState(false);

  const userDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const userDrawerClose = () => {
    setOpenDrawer(false);
  };

  // Fetch audit history data
  const fetchAuditHistory = async (params: AuditHistoryParams = {}) => {
    setLoading(true);
    try {
      const response = await auditApi.GetAuditHistory(params);
      setAuditData(response.items);
      setTotalCount(response.totalCount);
      setCurrentPage(response.pageNumber - 1); // Convert to 0-based index
      setPageSize(response.pageSize);
    } catch (error) {
      console.error('Error fetching audit history:', error);
      setAuditData([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    const updatedFilters = {
      ...filters,
      pageNumber: newPage + 1, // Convert to 1-based index
    };
    setFilters(updatedFilters);
    fetchAuditHistory(updatedFilters);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newPageSize = +event.target.value;
    const updatedFilters = {
      ...filters,
      pageSize: newPageSize,
      pageNumber: 1, // Reset to first page
    };
    setFilters(updatedFilters);
    fetchAuditHistory(updatedFilters);
  };

  useEffect(() => {
    // Fetch initial data based on current tab
    const tabIdMap = {
      0: 1, // All logs
      1: 3, // Login History
      2: 2, // Security Activity
    };
    
    const initialFilters = {
      ...filters,
      tabId: tabIdMap[activeTab as keyof typeof tabIdMap],
    };
    
    fetchAuditHistory(initialFilters);
  }, []);

  useEffect(() => {
    // Update avatar colors when audit data changes
    const initialColors = auditData.map((row, index) => ({
      id: index, // Use index as ID since AuditHistoryItem doesn't have an id field
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, [auditData]);

  //Table Checkbox

  const [selected, setSelected] = React.useState<readonly number[]>([]);

  const isSelected = (id: number) => selected.indexOf(id) !== -1;

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = auditData.map((_, index) => index);
      setSelected(newSelected);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event: React.MouseEvent<unknown>, id: number) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected: readonly number[] = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }
    setSelected(newSelected);
  };

  // Filter functions
  const handleDateFilter = (startDate?: string, endDate?: string) => {
    const updatedFilters = {
      ...filters,
      startDate,
      endDate,
      pageNumber: 1, // Reset to first page
    };
    setFilters(updatedFilters);
    fetchAuditHistory(updatedFilters);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
    
    // Map tab index to tabId
    const tabIdMap = {
      0: 1, // All logs
      1: 3, // Login History
      2: 2, // Security Activity
    };
    
    const updatedFilters = {
      ...filters,
      tabId: tabIdMap[newValue as keyof typeof tabIdMap],
      pageNumber: 1, // Reset to first page
    };
    setFilters(updatedFilters);
    fetchAuditHistory(updatedFilters);
  };

  const handleTabFilter = (tabId?: number) => {
    const updatedFilters = {
      ...filters,
      tabId,
      pageNumber: 1, // Reset to first page
    };
    setFilters(updatedFilters);
    fetchAuditHistory(updatedFilters);
  };

  const handleRefresh = () => {
    fetchAuditHistory(filters);
  };

  return (
    <>
      <Card
        sx={{
          minHeight: 'calc(100vh - 142px)',
        }}
      >
        {/* Tabs Section */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs 
            value={activeTab} 
            onChange={handleTabChange}
            sx={{
              '& .MuiTab-root': {
                textTransform: 'none',
                fontWeight: 500,
                fontSize: '14px',
                minHeight: '48px',
              },
              '& .Mui-selected': {
                color: 'primary.main',
                fontWeight: 600,
              },
            }}
          >
            <Tab label="All Logs" />
            <Tab label="Login History" />
            <Tab label="Security Activity" />
          </Tabs>
        </Box>
        
        <Box>
          <Grid
            container
            padding={2}
            spacing={2}
          >
            <Grid
              xs={12}
              md={12}
              lg={9}
            >
              <Stack
                alignItems={{ xs: 'flex-start', lg: 'center' }}
                direction={{ xs: 'column', lg: 'row' }}
                flexWrap="wrap"
                spacing={2}
              >
                <Button
                  variant="outlined"
                  startIcon={<FontAwesomeIcon icon={faArrowRotateRight} />}
                  onClick={handleRefresh}
                  disabled={loading}
                >
                  Refresh
                </Button>
                <Box
                  component="form"
                  sx={{
                    borderRadius: '8px',
                    ml: { xs: '0 !important', md: '16px !important' },
                  }}
                >
                  <OutlinedInput
                    sx={{
                      width: '100%',
                      minWidth: '285px',
                      maxWidth: '285px',
                    }}
                    defaultValue=""
                    fullWidth
                    inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                    placeholder="Search"
                    startAdornment={
                      <InputAdornment position="start">
                        <FontAwesomeIcon
                          icon={faMagnifyingGlass}
                          color="palette.neutral[500]"
                        />
                      </InputAdornment>
                    }
                  />
                </Box>
                <Button
                  variant="text"
                  startIcon={<FontAwesomeIcon icon={faBarsFilter} />}
                  sx={{
                    color: (theme) =>
                      theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                  }}
                  onClick={() => {
                    // Refresh current tab data
                    handleRefresh();
                  }}
                >
                  Filter
                </Button>
                <CustomChecklistButton
                  buttonVariant="text"
                  buttonColor="black"
                  buttonText="Show"
                  endIcon={faAngleDown}
                  menuItems={[
                    {
                      title: 'Active',
                      onClick: () => {
                        // Handle active filter
                      },
                    },
                    {
                      title: 'Inactive',
                      onClick: () => {
                        // Handle inactive filter
                      },
                    },
                    {
                      title: 'Closed',
                      onClick: () => {
                        // Handle closed filter
                      },
                    },
                  ]}
                />
                {selected.length > 0 && (
                  <CustomMenuButton
                    buttonText="Action"
                    endIcon={faAngleDown}
                    buttonColor="inherit"
                    buttonVariant="text"
                    menuItems={[
                      {
                        icon: faThumbsUp,
                        title: 'Acknowledge',
                        text: 'One line description',
                        onClick: () => {
                          // Handle acknowledge action
                        },
                      },
                      {
                        icon: faBan,
                        title: 'Discard',
                        text: 'One line description',
                        onClick: () => {
                          // Handle discard action
                        },
                      },
                    ]}
                  />
                )}
              </Stack>
            </Grid>
            <Grid
              xs={12}
              md={12}
              lg={3}
              sx={{ display: 'flex', justifyContent: 'flex-end' }}
            >
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ width: '100%' }}
              ></Stack>
            </Grid>
          </Grid>
        </Box>
        <TableContainer sx={{ maxHeight: 'calc(100vh - 270px)' }}>
          <Table
            stickyHeader
            aria-label="sticky table"
            size="small"
          >
            <TableHead
              sx={{
                '& .MuiTableRow-head .MuiTableCell-head:first-child': {
                  padding: '0 16px',
                },
              }}
            >
              <TableRow>
                <TableCell sx={{ width: '80px' }}>
                  <Checkbox
                    indeterminate={selected.length > 0 && selected.length < auditData.length}
                    checked={selected.length == auditData.length && auditData.length > 0}
                    onChange={handleSelectAllClick}
                  />
                </TableCell>
                {columns.map((column) => (
                  <TableCell
                    key={column.id}
                    sx={{ minWidth: column.minWidth }}
                  >
                    {column.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody
              sx={{
                '& .table-row-status-Inactive *': {
                  color: 'text.disabled',
                  pointerEvents: 'none',
                },
              }}
            >
              {loading ? (
                <TableRow>
                  <TableCell colSpan={columns.length + 1} align="center">
                    Loading...
                  </TableCell>
                </TableRow>
              ) : auditData.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={columns.length + 1} align="center">
                    No audit history found
                  </TableCell>
                </TableRow>
              ) : (
                auditData.map((row, index) => {
                  const isItemSelected = isSelected(index);
                  return (
                    <TableRow
                      hover
                      role="checkbox"
                      tabIndex={-1}
                      key={index}
                    >
                      <TableCell>
                        <Checkbox
                          checked={isItemSelected}
                          onClick={(event) => handleClick(event, index)}
                        />
                      </TableCell>
                      <TableCell>{row.category}</TableCell>
                      <TableCell>{row.subcategory}</TableCell>
                      <TableCell>{row.action}</TableCell>
                      <TableCell>
                        {row.modifiedBy && (
                          <Box>
                            <Stack
                              direction="row"
                              gap={0.5}
                              alignItems="center"
                            >
                              <Avatar
                                sx={{
                                  width: '25px',
                                  height: '25px',
                                  fontSize: '12px',
                                  backgroundColor:
                                    avatarBackgroundColors.find((color) => color.id === index)
                                      ?.color || '#FFFFFF',
                                }}
                                {...stringAvatar(row.modifiedBy)}
                              />
                              {row.modifiedBy}
                            </Stack>
                          </Box>
                        )}
                      </TableCell>
                      <TableCell>
                        <Box>
                          {formatCustomCompleteDate(new Date(row.dateOfChange), storedDateFormat)} -{' '}
                          {new Date(row.dateOfChange).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                            hour12: true
                          })}
                        </Box>
                      </TableCell>
                      <TableCell>{row.source}</TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[25, 50, 100]}
          component="div"
          count={totalCount}
          rowsPerPage={pageSize}
          page={currentPage}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>

      <Drawer
        anchor="right"
        open={openDrawer}
        onClose={userDrawerClose}
        sx={{
          '& .MuiPaper-root': {
            width: '100%',
            maxWidth: 1000,
            borderTopLeftRadius: 20,
            borderBottomLeftRadius: 20,
          },
        }}
      >
        <Stack
          direction="row"
          gap={2}
          justifyContent="space-between"
          alignItems="center"
          py={2}
          px={3}
        >
          <DialogTitle
            id="customized-dialog-title"
            sx={{
              padding: 0,
              mt: 0.75,
              maxWidth: { xs: 160, lg: 'none' },
              lineHeight: { xs: 1.3, lg: 1.2 },
            }}
          >
            Projects
          </DialogTitle>
          <DialogActions sx={{ padding: 0 }}>
            <Stack
              direction="row"
              spacing={2}
            >
              <Button
                onClick={userDrawerClose}
                variant="text"
                sx={{ color: 'inherit' }}
              >
                Cancel
              </Button>
            </Stack>
          </DialogActions>
        </Stack>
        <DialogContent dividers>
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 114px)' }}>content</Scrollbar>
        </DialogContent>
      </Drawer>
    </>
  );
};

export default Page;
