'use client';

import React, { useCallback, useRef, FormEvent, useState, useEffect } from 'react';
import 'src/sections/dashboard/users/create-user/dialog.css';
import Stack from '@mui/material/Stack';
import {
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  InputAdornment,
  Menu,
  MenuItem,
  OutlinedInput,
  SvgIcon,
  TextField,
  Skeleton,
  Typography,
} from '@mui/material';
import { faTriangleExclamation } from '@fortawesome/pro-light-svg-icons';
import Grid from '@mui/material/Unstable_Grid2';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { RolePermissionTable } from 'src/sections/dashboard/role-permission/create-role/permission/role-permission-table';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleDown } from '@fortawesome/pro-thin-svg-icons';
import { useUI } from 'src/lib/hooks/use-ui';
import { RolePermissionCreateForm } from 'src/sections/dashboard/role-permission/create-role/general/create-role-permission-form';
import { Scrollbar } from 'src/components/scrollbar';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

function setFilters(arg0: (prevState: any) => any) {
  throw new Error('Function not implemented.');
}

const Role = [
  {
    id: 0,
    name: 'Administrator',
  },
  {
    id: 1,
    name: 'Recruiter',
  },
  {
    id: 2,
    name: 'Manager',
  },
];

const Page = () => {
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const queryRef = useRef<HTMLInputElement | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [openCloneDrawer, setOpenCloneDrawer] = React.useState(false);
  const editMode = localStorage.getItem('Edit') === 'true';
  const [inputMode, setInputMode] = useState<boolean>(false);

  const { showSnackbar } = useUI();
  const [searchQuery, setSearchQuery] = useState('');
  const [accordianExpanded, setAccordianExpanded] = useState(false);
  const [locationExpand, setLocationExpand] = useState(false);
  const [projectExpand, setProjectExpand] = useState(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = React.useState<boolean>(false);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleOpenCloneDrawer = () => {
    setOpenCloneDrawer(true);
    handleClose();
  };

  const handleCloseCloneDrawer = () => {
    setOpenCloneDrawer(false);
  };

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleDialogClose = () => {
    setCancelDialogOpen(false);
  };

  const handleQueryChange = useCallback((event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setFilters((prevState) => ({
      ...prevState,
      query: queryRef.current?.value,
    }));
  }, []);

  const handleEditClick = () => {
    console.log('inputMode:', inputMode);
    setInputMode(true);
  };

  const handleExpandAll = () => {
    setAccordianExpanded(true);
    setLocationExpand(true);
    setProjectExpand(true);
    handleClose();
  };

  const handleCollapseAll = () => {
    setAccordianExpanded(false);
    setLocationExpand(false);
    setProjectExpand(false);
    handleClose();
  };

  const updateAccordianExpanded = (expanded: boolean) => {
    setAccordianExpanded(expanded);
  };

  const updateProjectExpand = (expanded: boolean) => {
    setProjectExpand(expanded);
  };

  const updateLocationExpand = (expanded: boolean) => {
    setLocationExpand(expanded);
  };

  useEffect(() => {
    const storedInputMode = localStorage.getItem('Input') === 'true';
    setInputMode(storedInputMode);
  }, []);

  return (
    <>
      <Scrollbar
        sx={{
          maxHeight: 'calc(100vh - 202px)',
          minHeight: 'calc(100vh - 202px)',
          overflowX: 'hidden',
        }}
        autoHide={true}
      >
        <Grid container>
          <Grid
            xl={11}
            lg={12}
            sx={{ margin: '0 auto' }}
          >
            {/* <Stack
            direction="row"
            alignItems="flex-end"
            justifyContent="space-between"
          >
            <Stack mb={2}>
              <Typography
                variant="h6"
                color="text.primary"
              >
                Configure Permissions
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1 }}
              >
                Set role permissions for enhanced access control.
              </Typography>
            </Stack>
          </Stack> */}
            <RolePermissionCreateForm onEditClick={handleEditClick} />
            <Box
              mt={2}
              display="flex"
              alignItems="center"
              component="form"
              onSubmit={handleQueryChange}
              sx={{
                borderRadius: '8px',
                width: '100%',
              }}
            >
              <Card sx={{ flexGrow: 1 }}>
                <CardContent
                  sx={{
                    padding: '16px !important',
                  }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    flexGrow={1}
                    flexWrap="wrap"
                    rowGap={2}
                  >
                    {loading ? (
                      <Skeleton
                        width={300}
                        height={45}
                        animation="wave"
                        variant="rounded"
                      />
                    ) : (
                      <>
                        <OutlinedInput
                          defaultValue=""
                          sx={{
                            width: { xs: '100%', lg: '300px' },
                          }}
                          inputProps={{
                            ref: queryRef,
                            sx: {
                              py: '12px',
                            },
                          }}
                          placeholder="Search"
                          startAdornment={
                            <InputAdornment position="start">
                              <SvgIcon>
                                <SearchMdIcon />
                              </SvgIcon>
                            </InputAdornment>
                          }
                          onChange={(e) => handleSearch(e.target.value)}
                        />
                      </>
                    )}
                    <div>
                      {loading ? (
                        <Skeleton
                          width={105}
                          height={42}
                          animation="wave"
                          variant="rounded"
                        />
                      ) : (
                        <Button
                          aria-controls="simple-menu"
                          aria-haspopup="true"
                          onClick={handleClick}
                          variant="outlined"
                          sx={{ position: 'relative' }}
                          endIcon={
                            <SvgIcon sx={{ height: '15px', width: '15px' }}>
                              <FontAwesomeIcon icon={faAngleDown} />
                            </SvgIcon>
                          }
                        >
                          Action
                        </Button>
                      )}
                      <Menu
                        id="simple-menu"
                        anchorEl={anchorEl}
                        keepMounted
                        open={Boolean(anchorEl)}
                        onClose={handleClose}
                      >
                        <MenuItem onClick={handleOpenCloneDrawer}>Clone From</MenuItem>
                        <MenuItem onClick={handleClose}>Clear All</MenuItem>
                        <Divider />
                        <MenuItem onClick={handleExpandAll}>Expand All</MenuItem>
                        <MenuItem onClick={handleCollapseAll}>Collapse All</MenuItem>
                      </Menu>
                    </div>
                  </Stack>
                </CardContent>
              </Card>
            </Box>
          </Grid>
        </Grid>

        {/* </Box> */}
        <RolePermissionTable
          searchQuery={searchQuery}
          accordianExpanded={accordianExpanded}
          projectExpand={projectExpand}
          locationExpand={locationExpand}
          updateAccordianExpanded={updateAccordianExpanded}
          updateProjectExpand={updateProjectExpand}
          updateLocationExpand={updateLocationExpand}
        />
      </Scrollbar>
      <Grid
        container
        spacing={0}
        sx={{
          paddingTop: 2,
          position: 'sticky',
          bottom: 0,
          width: '100%',
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#0B0F19' : 'neutral.50'),
          zIndex: 1,
        }}
      >
        <Grid
          xs={12}
          xl={11}
          lg={12}
          sx={{ margin: '0 auto' }}
        >
          {!editMode && (
            <Stack
              direction="row"
              justifyContent="flex-end"
              gap={2}
            >
              {loading ? (
                <Skeleton
                  width={73}
                  height={42}
                  animation="wave"
                  variant="rounded"
                />
              ) : (
                <Button
                  variant="text"
                  sx={{ color: 'inherit' }}
                  onClick={() => {
                    router.push(paths.dashboard.rolePermission.index);
                    // setCancelDialogOpen(true);
                    showSnackbar('warning', 'No New Role Added!');
                    localStorage.removeItem('Edit');
                    localStorage.removeItem('Input');
                  }}
                >
                  Cancel
                </Button>
              )}
              {loading ? (
                <Skeleton
                  width={73}
                  height={42}
                  animation="wave"
                  variant="rounded"
                />
              ) : (
                <Button
                  type="submit"
                  variant="contained"
                  onClick={() => {
                    showSnackbar('success', 'Role created successfully');
                    router.push(paths.dashboard.rolePermission.createRole.users);
                  }}
                >
                  Save
                </Button>
              )}
            </Stack>
          )}
          {editMode && (
            <Stack
              direction="row"
              justifyContent="flex-end"
              gap={2}
            >
              {loading ? (
                <Skeleton
                  width={73}
                  height={42}
                  animation="wave"
                  variant="rounded"
                />
              ) : (
                <Button
                  variant="text"
                  sx={{ color: 'inherit' }}
                  onClick={() => {
                    if (inputMode) {
                      setCancelDialogOpen(true);
                    } else {
                      router.push(paths.dashboard.rolePermission.index);
                      localStorage.removeItem('Edit');
                      localStorage.removeItem('Input');
                    }
                  }}
                >
                  Cancel
                </Button>
              )}
              {loading ? (
                <Skeleton
                  width={73}
                  height={42}
                  animation="wave"
                  variant="rounded"
                />
              ) : (
                <Button
                  disabled={!inputMode}
                  type="submit"
                  variant="contained"
                  onClick={() => {
                    router.push(paths.dashboard.rolePermission.index);
                    showSnackbar('success', 'Role Edited Successfully');
                    localStorage.removeItem('Edit');
                    localStorage.removeItem('Input');
                  }}
                >
                  Save
                </Button>
              )}
            </Stack>
          )}
        </Grid>
      </Grid>

      <CustomDrawer
        isOpen={openCloneDrawer}
        onClose={handleCloseCloneDrawer}
        title={'Roles & Permissions'}
        subTitle={'Clone Permissions'}
        drawerWidth={600}
        actionButton={
          <>
            <Button
              onClick={handleCloseCloneDrawer}
              variant="text"
              sx={{ color: 'inherit' }}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                handleCloseCloneDrawer(),
                  showSnackbar('success', 'Permission Cloned Successfully!');
              }}
              variant="contained"
            >
              Save
            </Button>
          </>
        }
        content={
          <Box
            component="form"
            sx={{ flexGrow: 1, height: 'auto' }}
          >
            <Stack
              gap={1}
              mb={2}
            >
              <Typography variant="h6">Clone Permissions From</Typography>
              <Typography
                variant="caption"
                fontWeight={300}
              >
                Select a role to clone its permission on new role
              </Typography>
            </Stack>
            <TextField
              sx={{ width: '100%', fontWeight: 500, fontSize: 20 }}
              select
              label="Role"
              variant="filled"
            >
              {Role.map((option) => (
                <MenuItem
                  key={option.id}
                  value={option.id}
                >
                  {option.name}
                </MenuItem>
              ))}
            </TextField>
          </Box>
        }
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor="#F79009"
        title={'Unsaved Data'}
        content={'Do you really want to cancel? All unsaved data will be lost.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setCancelDialogOpen(false);
        }}
        Button2={() => {
          if (!editMode) {
            showSnackbar('warning', 'No New Role Added!');
          }
          router.push(paths.dashboard.rolePermission.index);
          localStorage.removeItem('Edit');
          localStorage.removeItem('Input');
          setCancelDialogOpen(false);
        }}
      />
    </>
  );
};

export default Page;
