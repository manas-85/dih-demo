'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import Chip from '@mui/material/Chip';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Unstable_Grid2';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import { useUI } from 'src/lib/hooks/use-ui';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { faMemoCircleCheck, faTriangleExclamation } from '@fortawesome/pro-light-svg-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { Scrollbar } from 'src/components/scrollbar';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { AdminPermissionGuard } from 'src/components/guards/admin-permission-guard';
import { useQuery } from '@tanstack/react-query';
import { tenantKey } from '@/lib/utils/query-keys';
import { rolesApi } from '@/app/api/roles';
import { RoleUserDTO, RoleUserSearchDTO } from '@/types/role';
import { useSearchParams } from 'next/navigation';

interface UserOption {
  id: string;
  label: string;
  email: string;
}

/**
 * Module: Role Permission - Assign Users
 * Client page for managing user-to-role assignments with autocomplete search and diff-aware save/cancel behavior.
 */
const PageContent = () => {
  // ── State, navigation & responsive helpers ───────────────────────
  const isMounted = useMounted();
  const loading = useLoadingDelay(1000);
  const { setComponent } = useUI<UiContextType>();
  const { showSnackbar } = useUI();
  const router = useRouter();
  const theme = useTheme();
  const tabletSize = useMediaQuery(theme.breakpoints.down(1200));
  const mobileSize = useMediaQuery(theme.breakpoints.down(500));

  const searchParams = useSearchParams();
  const roleId = searchParams.get('roleId');

  const [isSuccessDialogOpen, setSuccessDialogOpen] = useState(false);
  const [isCancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<UserOption[]>([]);
  const [initialSelectedUsers, setInitialSelectedUsers] = useState<UserOption[]>([]);

  // Redirect if no roleId
  useEffect(() => {
    if (!roleId) {
      showSnackbar('error', 'No role ID provided');
      router.push(paths.dashboard.users.roles.index);
    }
  }, [roleId, showSnackbar, router]);

  // ── Data fetching ────────────────────────────────────────────────
  // Role metadata is needed for contextual title/subtitle and assignment endpoint targeting.
  const { data: role, isLoading: isLoadingRole } = useQuery({
    queryKey: [tenantKey(), 'roles', roleId],
    queryFn: () => rolesApi.getRoleById(roleId!),
    enabled: !!roleId,
  });

  useEffect(() => {
    if (role === undefined) return;
    if (!role) {
      showSnackbar('error', 'Failed to load role details');
      router.push(paths.dashboard.users.roles.index);
    }
  }, [role, showSnackbar, router]);

  // Prefetch a broad user list to keep most autocomplete interactions local and fast.
  const { data: allUsers = [], isLoading: isFetchingUsers } = useQuery({
    queryKey: [tenantKey(), 'roles', roleId, 'users', 'search'],
    queryFn: async () => {
      const results = await rolesApi.searchRoleUsers(roleId!, { take: 100, skip: 0, excludeAssigned: true });
      return results.map(
        (user: RoleUserSearchDTO): UserOption => ({
          id: user.id,
          label: user.fullName,
          email: user.email,
        })
      );
    },
    enabled: !!roleId,
  });

  // Server-side search is a fallback only when local options cannot satisfy the typed query.
  const [inputValue, setInputValue] = useState('');
  const [debouncedInput, setDebouncedInput] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    debounceRef.current = setTimeout(() => setDebouncedInput(inputValue), 300);
    return () => clearTimeout(debounceRef.current);
  }, [inputValue]);

  /**
   * Determine if the current debounced input has a local match in the prefetched user list.
   * If there is a local match, we can avoid triggering the server search and just rely on client-side filtering.
   * This keeps the autocomplete experience fast and reduces unnecessary API calls while users are typing.
   */
  const hasLocalMatch = useMemo(() => {
    if (!debouncedInput || debouncedInput.length < 2) return true;
    const lower = debouncedInput.toLowerCase();
    return allUsers.some(u => u.label.toLowerCase().includes(lower) || u.email.toLowerCase().includes(lower));
  }, [debouncedInput, allUsers]);

  const { data: searchResults = [], isFetching: isSearching } = useQuery({
    queryKey: [tenantKey(), 'roles', roleId, 'users', 'search', debouncedInput],
    queryFn: async () => {
      const results = await rolesApi.searchRoleUsers(roleId!, {
        search: debouncedInput,
        take: 100,
        skip: 0,
        excludeAssigned: false,
      });
      return results.map(
        (user: RoleUserSearchDTO): UserOption => ({
          id: user.id,
          label: user.fullName,
          email: user.email,
        })
      );
    },
    // Avoid extra API traffic while users type when local matches already exist.
    enabled: !!roleId && !hasLocalMatch && debouncedInput.length >= 2,
  });

  // Combine base users + search results (deduped)
  const combinedOptions = useMemo(() => {
    if (searchResults.length === 0) return allUsers;
    const existingIds = new Set(allUsers.map(u => u.id));
    const newUsers = searchResults.filter(u => !existingIds.has(u.id));
    return [...allUsers, ...newUsers];
  }, [allUsers, searchResults]);

  // Fetch users already assigned to this role
  const { data: rawRoleUsers = [], isLoading: isFetchingRoleUsers } = useQuery({
    queryKey: [tenantKey(), 'roles', roleId, 'users'],
    queryFn: () => rolesApi.getRoleUsers(roleId!),
    enabled: !!roleId,
  });

  // Rehydrate role users with richer labels from user grid data for clearer autocomplete chips/options.
  const userMap = useMemo(() => new Map(combinedOptions.map(u => [u.id, u])), [combinedOptions]);

  const enrichedRoleUsers = useMemo(() => {
    return rawRoleUsers.map((u: RoleUserDTO): UserOption => {
      const full = userMap.get(u.id);
      // Keep assignment intact even if a user is not present in the current option payload.
      return full || { id: u.id, label: u.name || u.email || u.id, email: u.email || '' };
    });
  }, [rawRoleUsers, userMap]);

  // Sync selectedUsers/initialSelectedUsers once when initial data is ready.
  // A ref guard prevents re-running when enrichedRoleUsers recomputes due to
  // search results merging into combinedOptions — without this, the effect would
  // overwrite user selections and reset the autocomplete input mid-typing.
  const hasHydrated = useRef(false);

  useEffect(() => {
    if (hasHydrated.current) return;
    if (isFetchingUsers || isFetchingRoleUsers) return;
    hasHydrated.current = true;
    setSelectedUsers(enrichedRoleUsers);
    setInitialSelectedUsers(enrichedRoleUsers);
  }, [enrichedRoleUsers, isFetchingUsers, isFetchingRoleUsers]);

  const hasChanges = useMemo(() => {
    // Compare sorted ID snapshots so ordering differences do not count as logical changes.
    const currentIds = selectedUsers.map(u => u.id).sort();
    const initialIds = initialSelectedUsers.map(u => u.id).sort();
    if (currentIds.length !== initialIds.length) return true;
    return currentIds.some((id, i) => id !== initialIds[i]);
  }, [selectedUsers, initialSelectedUsers]);

  const handleSave = async () => {
    if (!roleId) return;
    try {
      setIsSubmitting(true);
      const userIds = selectedUsers.map(u => u.id);
      await rolesApi.assignUsersToRole(roleId, { userIds });
      setInitialSelectedUsers([...selectedUsers]);
      setSuccessDialogOpen(true);
    } catch (error: unknown) {
      console.error('Failed to assign users:', error);
      const message = error instanceof Error ? error.message : 'Failed to assign users to role';
      showSnackbar('error', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccessOk = () => {
    setSuccessDialogOpen(false);
    router.push(paths.dashboard.users.roles.index);
  };

  const handleCancelDialogOpen = () => {
    if (hasChanges) {
      setCancelDialogOpen(true);
    } else {
      router.push(paths.dashboard.users.roles.index);
    }
  };

  const handleYesOnCancel = () => {
    showSnackbar('error', 'Changes have been discarded!');
    router.push(paths.dashboard.users.roles.index);
  };

  const handleDialogClose = () => {
    setSuccessDialogOpen(false);
    setCancelDialogOpen(false);
  };

  const handleUsersChange = useCallback((_event: React.SyntheticEvent, newValue: UserOption[]) => {
    setSelectedUsers(newValue);
  }, []);

  const handleInputChange = useCallback((_event: React.SyntheticEvent, value: string, reason: string) => {
    // Allow 'input' (typing) and 'clear' always.
    // For 'reset': only accept empty-string resets (triggered after selecting an option
    // in multiple mode). Ignore non-empty resets caused by value/options reference changes
    // so the typed query isn't wiped mid-search.
    if (reason === 'reset' && value !== '') return;
    setInputValue(value);
  }, []);

  const isDataLoading = loading || isLoadingRole || isFetchingUsers || isFetchingRoleUsers;

  // ── Shared UI shell metadata ─────────────────────────────────────
  // Inject breadcrumb/header info into the global dashboard shell once mounted.
  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <Stack direction='row' gap={1}>
              <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                <Link color='text.primary' component={RouterLink} href={paths.dashboard.users.roles.index} variant='h2'>
                  Users & Groups
                </Link>
                <Link
                  color='text.primary'
                  variant='h2'
                  sx={{
                    textDecoration: 'none !important',
                    fontWeight: 'bold',
                  }}
                >
                  Assign Users
                </Link>
              </Breadcrumbs>
            </Stack>
          }
          subTitle={role?.name ? `Manage user assignments for "${role?.name}"` : 'Manage user assignments for this role'}
          showProjectInfo={true}
        />
      );
    }
  }, [isMounted, setComponent, role?.name]);

  return (
    <AdminPermissionGuard>
      <Box
        sx={{
          borderBottom: '1px solid',
          borderBottomColor: 'divider',
          mt: 1,
        }}
      />
      <Scrollbar
        sx={{
          height: mobileSize ? 'calc(100dvh - 284px)' : tabletSize ? 'calc(100dvh - 240px)' : 'calc(100dvh - 164px)',
          overflowX: 'hidden',
        }}
        autoHide={true}
      >
        <Grid container spacing={4} sx={{ mt: 0.25 }}>
          <Grid xl={11} lg={12} sx={{ margin: '0 auto' }}>
            <Card>
              <CardContent>
                <Grid container spacing={3}>
                  <Grid xs={12} md={4}>
                    <Typography variant='h6'>
                      {isDataLoading ? <Skeleton width={270} height={25} animation='wave' variant='rounded' /> : 'Assign Users'}
                    </Typography>
                    <Typography variant='body2'>
                      {isDataLoading ? (
                        <Skeleton height={10} animation='wave' variant='rounded' sx={{ marginTop: 1, maxWidth: '430px' }} />
                      ) : (
                        'Select users to assign to this role'
                      )}
                    </Typography>
                  </Grid>
                  <Grid xs={12} md={8}>
                    <Stack spacing={2}>
                      {isDataLoading ? (
                        <Skeleton height={60} animation='wave' variant='rounded' sx={{ maxWidth: '930px' }} />
                      ) : (
                        <Autocomplete
                          fullWidth
                          multiple
                          filterSelectedOptions
                          options={combinedOptions}
                          value={selectedUsers}
                          inputValue={inputValue}
                          loading={isSearching}
                          isOptionEqualToValue={(option, value) => option.id === value.id}
                          getOptionLabel={option => option.label}
                          onChange={handleUsersChange}
                          onInputChange={handleInputChange}
                          renderOption={(props, option) => (
                            <li {...props} key={option.id}>
                              <Stack>
                                <Typography variant='body2'>{option.label}</Typography>
                                <Typography variant='caption' color='text.secondary'>
                                  {option.email}
                                </Typography>
                              </Stack>
                            </li>
                          )}
                          renderTags={(value, getTagProps) =>
                            value.map((option, index) => <Chip variant='outlined' label={option.label} {...getTagProps({ index })} key={option.id} />)
                          }
                          renderInput={params => (
                            <TextField
                              {...params}
                              label='Users'
                              placeholder='Search and select users'
                              InputProps={{
                                ...params.InputProps,
                                endAdornment: (
                                  <>
                                    {isSearching ? <CircularProgress color='inherit' size={20} /> : null}
                                    {params.InputProps.endAdornment}
                                  </>
                                ),
                              }}
                            />
                          )}
                        />
                      )}
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Scrollbar>
      <Grid
        pt={2}
        spacing={0}
        container
        sx={{
          paddingTop: 2,
          position: 'sticky',
          bottom: 0,
          width: '100%',
          backgroundColor: 'background.default',
          zIndex: 1,
        }}
      >
        <Grid xl={11} lg={12} md={12} sm={12} xs={12} sx={{ margin: '0 auto' }}>
          <Stack direction='row' spacing={2} justifyContent='flex-end'>
            {loading ? (
              <Skeleton width={80} height={42} animation='wave' variant='rounded' />
            ) : (
              <Button variant='text' onClick={handleCancelDialogOpen} color='inherit'>
                Cancel
              </Button>
            )}
            {loading ? (
              <Skeleton width={80} height={42} animation='wave' variant='rounded' />
            ) : (
              <Button variant='contained' color='success' onClick={handleSave} disabled={isSubmitting || !hasChanges || isDataLoading}>
                {isSubmitting ? 'Saving...' : 'Save'}
              </Button>
            )}
          </Stack>
        </Grid>
      </Grid>
      <CustomDialog
        isOpen={isSuccessDialogOpen}
        onClose={handleDialogClose}
        icon={faMemoCircleCheck}
        iconBackgroundColor='success.main'
        title='Success'
        content='Users have been successfully assigned to the role.'
        button1Text='OK'
        Button1={handleSuccessOk}
      />
      <CustomDialog
        isOpen={isCancelDialogOpen}
        onClose={handleDialogClose}
        icon={faTriangleExclamation}
        iconBackgroundColor='warning.main'
        title='Discard'
        content='Are you sure you want to discard your changes? All unsaved changes will be lost.'
        button1Text='No'
        button2Text='Yes'
        Button1={handleDialogClose}
        Button2={handleYesOnCancel}
      />
    </AdminPermissionGuard>
  );
};

const Page = () => (
  <Suspense>
    <PageContent />
  </Suspense>
);

export default Page;
