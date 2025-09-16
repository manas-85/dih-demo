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
import { logsRowsData } from 'src/app/dashboard/event-logs/logs/logs-row-data';
import Grid from '@mui/system/Unstable_Grid';
import CustomChecklistButton from 'src/custom-components/custom-checklist-button/custom-checklist-button';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';

type Severity = 'Critical' | 'Low' | 'Medium' | 'High';

const Page = () => {
  const [anchorProjectBtn, setAnchorProjectBtn] = React.useState<null | HTMLElement>(null);
  const openProjectBtn = Boolean(anchorProjectBtn);
  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)'; // Default to 'USA (MM/DD/YYYY)' if null
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'HH:MM XM'; // Default to 'HH:MM XM' if null

  const handleProjectBtn = (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    setAnchorProjectBtn(event.currentTarget);
    const currentRow = document.querySelector('[data-id="' + rowId + '"]');
    setTimeout(() => {
      if (currentRow) {
        currentRow.classList.add('Mui-hovered');
      }
    }, 0);
  };

  const handleClose = () => {
    setAnchorProjectBtn(null);
    const hoveredRow = document.querySelectorAll('.Mui-hovered');
    hoveredRow.forEach((row) => {
      row.classList.remove('Mui-hovered');
    });
  };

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
    return {
      children: `${name.split(' ')[0][0]}${name.split(' ')[1][0]}`,
    };
  }

  const columns = [
    { id: 'eventID', label: 'Event ID', minWidth: 208, align: 'left' },
    { id: 'title', label: 'Title', minWidth: 180, align: 'left' },
    {
      id: 'status',
      label: 'Status',
      minWidth: 100,
      align: 'left',
    },
    {
      id: 'severity',
      label: 'severity',
      minWidth: 100,
      align: 'left',
    },
    {
      id: 'location',
      label: 'location',
      minWidth: 260,
      align: 'left',
    },
    {
      id: 'rmsDate',
      label: 'Reported on RMS',
      minWidth: 260,
      align: 'left',
    },
    {
      id: 'ffDate',
      label: 'Received at FF',
      minWidth: 260,
      align: 'left',
    },
    {
      id: 'lapsed',
      label: 'ELAPSED TIME',
      minWidth: 140,
      align: 'left',
    },
    {
      id: 'assign',
      label: 'ASSIGNEE(S)',
      minWidth: 180,
      align: 'left',
    },
    {
      id: 'tenant',
      label: 'TENANT',
      minWidth: 140,
      align: 'left',
    },
    {
      id: 'wo',
      label: 'WORK ORDER',
      minWidth: 160,
      align: 'left',
    },
    {
      id: 'action',
      label: '',
      minWidth: 60,
      align: 'center',
    },
  ];
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);

  const [openDrawer, setOpenDrawer] = React.useState(false);

  const userDrawerOpen = () => {
    setOpenDrawer(true);
  };
  const userDrawerClose = () => {
    setOpenDrawer(false);
  };

  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(100);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  useEffect(() => {
    const initialColors = logsRowsData.map((row, index) => ({
      id: row.id,
      color: getColorByIndex(index),
      lighterColor: getLighterColorByIndex(index),
    }));
    setAvatarBackgroundColors(initialColors);
  }, []);

  //Table Checkbox

  const [selected, setSelected] = React.useState<readonly number[]>([]);

  const isSelected = (id: number) => selected.indexOf(id) !== -1;

  const handleSelectAllClick = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.checked) {
      const newSelected = logsRowsData.map((n) => n.id);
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

  return (
    <>
      <Card
        sx={{
          minHeight: 'calc(100vh - 142px)',
        }}
      >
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
                  variant="contained"
                  sx={{ ml: '1px' }}
                  startIcon={<FontAwesomeIcon icon={faPlus} />}
                >
                  Create
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<FontAwesomeIcon icon={faArrowRotateRight} />}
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
                        handleClose();
                      },
                    },
                    {
                      title: 'Inactive',
                      onClick: handleClose,
                    },
                    {
                      title: 'Closed',
                      onClick: handleClose,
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
                        onClick: handleClose,
                      },
                      {
                        icon: faBan,
                        title: 'Discard',
                        text: 'One line description',
                        onClick: handleClose,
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
                    indeterminate={selected.length > 0 && selected.length < logsRowsData.length}
                    checked={selected.length == logsRowsData.length}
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
              {logsRowsData
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((row) => {
                  const isItemSelected = isSelected(row.id);
                  return (
                    <TableRow
                      hover
                      role="checkbox"
                      tabIndex={-1}
                      key={row.id}
                      className={'table-row-status-' + row.status}
                    >
                      <TableCell>
                        <Checkbox
                          checked={isItemSelected}
                          onClick={(event) => handleClick(event, row.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <Box
                          sx={{
                            '& a': {
                              color: 'text.primary',
                              textDecoration: 'none',
                              fontWeight: '500',
                              '&:hover': {
                                textDecoration: 'underline',
                                cursor: 'pointer',
                              },
                            },
                          }}
                        >
                          <Link>{row.eventID}</Link>
                          {row.wo != '' && (
                            <Box
                              sx={{
                                ml: 1,
                                display: 'inline-flex',
                                flexDirection: 'row',
                                alignItems: 'center',
                              }}
                            >
                              <Tooltip
                                title={
                                  <>
                                    <b>{'Word Order ID: '}</b> {row.wo}
                                  </>
                                }
                              >
                                <FontAwesomeIcon icon={faSheetPlastic} />
                              </Tooltip>
                            </Box>
                          )}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box
                          sx={{
                            '& a': {
                              color: 'text.primary',
                              textDecoration: 'none',
                              fontWeight: '500',
                              '&:hover': {
                                textDecoration: 'underline',
                                cursor: 'pointer',
                              },
                            },
                          }}
                        >
                          <Link>{row.title}</Link>
                        </Box>
                      </TableCell>
                      <TableCell>{row.status}</TableCell>
                      <TableCell>
                        {(() => {
                          let color = 'secondary'; // Default color
                          switch (row.severity) {
                            case 'Critical':
                              color = 'error';
                              break;
                            case 'Low':
                              color = 'info';
                              break;
                            case 'Medium':
                              color = 'primary';
                              break;
                            case 'High':
                              color = 'warning';
                              break;
                            default:
                              color = 'secondary';
                          }

                          return (
                            <SeverityPill
                              sx={(theme) => ({
                                color: theme.palette[getColor(row.severity as Severity)].main,
                                backgroundColor:
                                  theme.palette.mode === 'dark'
                                    ? 'transparent'
                                    : convertHexToRGBA(
                                        theme.palette[getColor(row.severity as Severity)].main,
                                        0.2
                                      ),
                                borderColor: theme.palette[getColor(row.severity as Severity)].main,
                                borderStyle: 'solid',
                                borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                              })}
                            >
                              {row.severity}
                            </SeverityPill>
                          );
                        })()}
                      </TableCell>
                      <TableCell>{row.location}</TableCell>

                      <TableCell>
                        <Box>
                          {formatCustomCompleteDate(row.rmsDate, storedDateFormat)} -{' '}
                          {formatCustomTime(row.rmsTime, storedTimeFormat)}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          {formatCustomCompleteDate(row.ffDate, storedDateFormat)} -{' '}
                          {formatCustomTime(row.ffTime, storedTimeFormat)}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box sx={{ color: 'red' }}>{row.lapsed}</Box>
                      </TableCell>
                      <TableCell>
                        {row.assign && (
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
                                    avatarBackgroundColors.find((color) => color.id === row.id)
                                      ?.color || '#FFFFFF',
                                }}
                                {...stringAvatar(row.assign)}
                              />
                              {row.assign}
                            </Stack>
                          </Box>
                        )}
                      </TableCell>
                      <TableCell>{row.tenant}</TableCell>
                      <TableCell>
                        {row.wo ? (
                          <Box>{row.wo}</Box>
                        ) : (
                          <Button
                            color="inherit"
                            variant="text"
                            endIcon={
                              <SvgIcon sx={{ fontSize: '14px !important' }}>
                                <FontAwesomeIcon icon={faPlus} />
                              </SvgIcon>
                            }
                            size="small"
                          >
                            Create
                          </Button>
                        )}
                      </TableCell>
                      <TableCell>
                        <IconButton
                          aria-label="project-menu"
                          sx={{ width: '34px' }}
                          onClick={(e) => {
                            handleProjectBtn(e, row.id);
                          }}
                        >
                          <FontAwesomeIcon
                            icon={faEllipsisStrokeVertical}
                            fontSize="18px"
                          />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[25, 50, 100]}
          component="div"
          count={logsRowsData.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Card>
      <Menu
        id="project-menu"
        anchorEl={anchorProjectBtn}
        open={openProjectBtn}
        onClose={() => {
          handleClose();
        }}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        <MenuItem onClick={handleClose}>Acknowledge</MenuItem>
        <MenuItem onClick={handleClose}>Discard</MenuItem>
      </Menu>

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
