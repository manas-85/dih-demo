'use client';

import React, { useEffect } from 'react';
import 'src/sections/dashboard/users/create-user/dialog.css';
import Stack from '@mui/material/Stack';

import { Box, Button, Grid, Slide, SlideProps, Skeleton } from '@mui/material';
import { GroupCreateForm } from 'src/sections/dashboard/users/create-group/create-group-form';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { UserGroupPermissionGuard } from 'src/components/guards/user-group-permission-guard';

const Page = () => {
  const router = useRouter();
  const loading = useLoadingDelay(1000);
  const [groupEdit, setgroupEdit] = React.useState<boolean>(false);

  useEffect(() => {
    const storedgroupEdit = localStorage.getItem('Edit') === 'true';
    setgroupEdit(storedgroupEdit);
  }, []);

  const handleEditClick = () => {
    setgroupEdit(false);
    localStorage.setItem('Edit', 'false');
    localStorage.setItem('Input', 'true');
  };
  return (
    <UserGroupPermissionGuard>
      <Grid
        container
        spacing={0}
        sx={{ mb: 2 }}
      >
        <Grid
          xl={11}
          lg={12}
          xs={12}
          sx={{ margin: '0 auto' }}
          display="flex"
          justifyContent="flex-end"
        >
          {loading ? (
            <Skeleton
              width={70}
              height={42}
              animation="wave"
              variant="rounded"
            />
          ) : (
            <Button
              type="submit"
              variant="outlined"
              disabled={groupEdit ? false : true}
              onClick={handleEditClick}
            >
              Edit
            </Button>
          )}
        </Grid>
      </Grid>
      <GroupCreateForm />
      {!groupEdit && (
        <Grid
          container
          spacing={0}
          sx={{ mt: 2 }}
        >
          <Grid
            xl={11}
            lg={12}
            xs={12}
            sx={{ margin: '0 auto' }}
          >
            <Stack
              direction="row"
              justifyContent="flex-end"
              gap={2}
            >
              {loading ? (
                <Skeleton
                  width={80}
                  height={42}
                  animation="wave"
                  variant="rounded"
                />
              ) : (
                <Button
                  variant="text"
                  sx={{ color: 'inherit' }}
                  onClick={() => {
                    router.push(paths.dashboard.users.groups.index);
                    localStorage.removeItem('Edit');
                    localStorage.removeItem('Input');
                  }}
                >
                  Cancel
                </Button>
              )}
              {loading ? (
                <Skeleton
                  width={80}
                  height={42}
                  animation="wave"
                  variant="rounded"
                />
              ) : (
                <Button
                  type="submit"
                  variant="contained"
                  onClick={() => {
                    router.push(paths.dashboard.users.groups.index);
                  }}
                >
                  Save
                </Button>
              )}
            </Stack>
          </Grid>
        </Grid>
      )}
    </UserGroupPermissionGuard>
  );
};

export default Page;
