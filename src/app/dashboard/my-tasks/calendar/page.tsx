'use client';

import React, { useState, useEffect } from 'react';
import { useMounted } from 'src/hooks/use-mounted';
import NavInfo from 'src/sections/dashboard/locations/nav-info';
import { useUI } from 'src/hooks/use-ui';
import { UiContextType } from 'src/contexts/ui';
import TaskCalendarView from 'src/sections/dashboard/locations/calendar/calendar-view';
import Grid from '@mui/material/Unstable_Grid2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import {
  Box,
  Button,
  ButtonBase,
  Card,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  OutlinedInput,
  Stack,
  SvgIcon,
} from '@mui/material';
import {
  faMagnifyingGlass,
  faPlus,
  faArrowUpArrowDown,
  faXmark,
} from '@fortawesome/pro-light-svg-icons';
import { rows } from 'src/app/dashboard/locations/table-data/tasks';

const Page = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [openSort, setOpenSort] = React.useState(false);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();

  const handleSearchChange = (event: any) => {
    setSearchTerm(event.target.value);
  };

  // filter rows based on searchTerm
  const filteredItems = rows.filter(
    (item) =>
      item.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const [anchorSortBtn, setAnchorSortBtn] = React.useState<null | HTMLElement>(null);
  const openSortBtn = Boolean(anchorSortBtn);

  const handleSortBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorSortBtn(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorSortBtn(null);
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title="Tasks"
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Box
        sx={{
          flexGrow: 1,
          mt: 2,
        }}
      >
        <Card>
          <Grid
            container
            padding={2}
            spacing={2}
          >
            <Grid
              xs={9}
              md={9}
              lg={9}
              xl={9}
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
                <Box
                  component="form"
                  sx={{
                    borderRadius: '8px',
                  }}
                >
                  <OutlinedInput
                    sx={{
                      width: '100%',
                      maxWidth: '300px',
                      minWidth: '285px',
                    }}
                    defaultValue=""
                    fullWidth
                    inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                    placeholder="Search by Task ID or Type"
                    startAdornment={
                      <InputAdornment position="start">
                        <FontAwesomeIcon
                          icon={faMagnifyingGlass}
                          color="palette.neutral[500]"
                        />
                      </InputAdornment>
                    }
                    endAdornment={
                      <InputAdornment position="end">
                        {searchTerm && (
                          <FontAwesomeIcon
                            icon={faXmark}
                            style={{ cursor: 'pointer' }}
                            onClick={() => setSearchTerm('')}
                          />
                        )}
                      </InputAdornment>
                    }
                    onChange={handleSearchChange}
                    value={searchTerm}
                  />
                </Box>
              </Stack>
            </Grid>
            <Grid
              xs={3}
              md={3}
              lg={3}
              xl={3}
              sx={{ display: 'flex', justifyContent: 'flex-end' }}
            >
              <IconButton
                aria-controls={openSortBtn ? 'sort-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={openSortBtn ? 'true' : undefined}
                onClick={handleSortBtn}
                sx={{
                  color: (theme) =>
                    theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                }}
              >
                <SvgIcon sx={{ fontSize: '18px' }}>
                  <FontAwesomeIcon icon={faArrowUpArrowDown} />
                </SvgIcon>
              </IconButton>
              <Menu
                id="sort-menu"
                anchorEl={anchorSortBtn}
                open={openSortBtn}
                onClose={handleClose}
                MenuListProps={{
                  'aria-labelledby': 'sort-menu',
                }}
              >
                <MenuItem onClick={handleClose}>None</MenuItem>
                <MenuItem onClick={handleClose}>Created on</MenuItem>
                <MenuItem onClick={handleClose}>Last Modified on</MenuItem>
                <MenuItem onClick={handleClose}>Alphabetical</MenuItem>
              </Menu>
            </Grid>
          </Grid>
          <TaskCalendarView />
        </Card>
      </Box>
    </>
  );
};

export default Page;
