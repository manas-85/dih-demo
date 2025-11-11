'use client';

import React, { useCallback, useEffect, useState, useMemo } from 'react';
import NavInfo from 'src/sections/dashboard/users/create-user/nav-info';
import { UiContextType } from 'src/providers/ui';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import {
  Box,
  Stack,
  Tab,
  Tabs,
  Breadcrumbs,
  Link,
  Button,
  IconButton,
  SvgIcon,
  Menu,
  MenuItem,
  TextField,
  InputAdornment,
} from '@mui/material';
import { FormJiraStyle } from '../asset-tabs/AssetFormJiraStyle';
import { PartDefination } from '../asset-tabs/PartDefination';
import { usePageView } from 'src/lib/hooks/use-page-view';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

import { RouterLink } from 'src/components/router-link';
import { paths } from 'src/paths';
import type { ChangeEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/pro-regular-svg-icons';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import { Scrollbar } from 'src/components/scrollbar';

const tabs = [
  { label: 'Form', value: 'form' },
  { label: 'Part Definitions', value: 'partdefination' },
];

const menuItems = [
  'Router',
  'Base Band Unit',
  'Rectifier',
  'Microwave',
  'Asset Type 1',
  'Asset Type 2',
  'Asset Type 3',
  'Asset Type 4',
  'Asset Type 5',
  'Asset Type 6',
  'Asset Type 7',
  'Asset Type 8',
  'Asset Type 9',
  'Asset Type 10',
];

const Page = () => {
  const [currentTab, setCurrentTab] = useState<string>('form');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const open = Boolean(anchorEl);

  usePageView();

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
    setCurrentTab(value);
  }, []);

  const handleMenuClick = useCallback((event: React.MouseEvent<HTMLElement>): void => {
    setAnchorEl(event.currentTarget);
  }, []);

  const handleMenuClose = useCallback((): void => {
    setAnchorEl(null);
    setSearchQuery('');
  }, []);

  const handleSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setSearchQuery(event.target.value);
  }, []);

  const filteredMenuItems = useMemo(() => {
    return menuItems.filter((item) => item.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [searchQuery]);

  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.assetTypes.index}
                    variant="h2"
                  >
                    Asset Type
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    Router
                  </Link>
                </Breadcrumbs>
                <IconButton
                  onClick={handleMenuClick}
                  aria-controls={open ? 'menu-with-search' : undefined}
                  aria-haspopup="true"
                  aria-expanded={open ? 'true' : undefined}
                >
                  <SvgIcon sx={{ fontSize: '16px' }}>
                    <FontAwesomeIcon icon={faChevronDown} />
                  </SvgIcon>
                </IconButton>
                <Menu
                  id="menu-with-search"
                  anchorEl={anchorEl}
                  open={open}
                  onClose={handleMenuClose}
                  PaperProps={{
                    sx: {
                      width: 280,
                      maxHeight: 400,
                      mt: 1,
                    },
                  }}
                  transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                  anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                >
                  <Box sx={{ p: '0 12px 6px 12px' }}>
                    <TextField
                      fullWidth
                      size="small"
                      variant="outlined"
                      placeholder="Search"
                      value={searchQuery}
                      onChange={handleSearchChange}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <SvgIcon sx={{ fontSize: '16px' }}>
                              <SearchMdIcon />
                            </SvgIcon>
                          </InputAdornment>
                        ),
                      }}
                      autoFocus
                    />
                  </Box>
                  <Scrollbar sx={{ maxHeight: '300px' }}>
                    {filteredMenuItems.length > 0 ? (
                      filteredMenuItems.map((item) => (
                        <MenuItem
                          key={item}
                          onClick={handleMenuClose}
                        >
                          {item}
                        </MenuItem>
                      ))
                    ) : (
                      <MenuItem disabled>No results found</MenuItem>
                    )}
                  </Scrollbar>
                </Menu>
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [
    isMounted,
    setComponent,
    handleMenuClick,
    handleMenuClose,
    handleSearchChange,
    open,
    anchorEl,
    searchQuery,
    filteredMenuItems,
  ]);
  return (
    <Stack spacing={3}>
      <Box
        sx={(theme) => ({
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
        })}
      >
        <Tabs
          indicatorColor="primary"
          onChange={handleTabsChange}
          scrollButtons="auto"
          textColor="primary"
          value={currentTab}
          variant="scrollable"
          sx={{
            minHeight: '36px',
            marginLeft: 2,
          }}
        >
          {tabs.map((tab) => (
            <Tab
              key={tab.value}
              label={tab.label}
              value={tab.value}
              sx={{
                minHeight: '36px',
                paddingTop: 0,
                paddingBottom: 1,
              }}
            />
          ))}
        </Tabs>
      </Box>

      <Stack sx={{ marginTop: '0 !important' }}>
        {currentTab === 'form' && <FormJiraStyle />}
        {currentTab === 'partdefination' && <PartDefination />}
      </Stack>
    </Stack>
  );
};

export default Page;
