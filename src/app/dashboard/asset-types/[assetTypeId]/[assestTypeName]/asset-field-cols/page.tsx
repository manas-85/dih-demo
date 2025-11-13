'use client';

import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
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
  CircularProgress,
} from '@mui/material';
import { FormJiraStyle } from '../../../asset-tabs/AssetFormJiraStyle';
import { PartDefination } from '../../../asset-tabs/PartDefination';
import { usePageView } from 'src/lib/hooks/use-page-view';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

import { RouterLink } from 'src/components/router-link';
import { paths } from 'src/paths';
import type { ChangeEvent } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronDown } from '@fortawesome/pro-regular-svg-icons';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import { Scrollbar } from 'src/components/scrollbar';
import { assetTypesApi } from '@/app/api/assets/asset-types';
import { AssetType } from 'src/types/asset-types';

const tabs = [
  { label: 'Form', value: 'form' },
  { label: 'Part Definitions', value: 'partdefination' },
];

const Page = () => {
  const params = useParams();
  const router = useRouter();
  const { showSnackbar } = useUI();
  const [currentTab, setCurrentTab] = useState<string>('form');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [assetTypes, setAssetTypes] = useState<AssetType[]>([]);
  const [isLoadingAssetTypes, setIsLoadingAssetTypes] = useState<boolean>(false);
  const [hasFetchedAssetTypes, setHasFetchedAssetTypes] = useState<boolean>(false);
  const open = Boolean(anchorEl);

  // Get current asset type from route params
  const currentAssetTypeId = params?.assetTypeId as string;
  const currentAssetTypeName = params?.assestTypeName as string;

  usePageView();

  // Fetch asset types function
  const fetchAssetTypes = useCallback(async () => {
    // Only fetch if we haven't fetched before (cache the data)
    if (hasFetchedAssetTypes) {
      return;
    }

    try {
      setIsLoadingAssetTypes(true);
      const data = await assetTypesApi.getAllAssetTypes();
      setAssetTypes(data);
      setHasFetchedAssetTypes(true);
    } catch (error) {
      console.error('Error fetching asset types:', error);
      showSnackbar('error', 'Failed to load asset types');
    } finally {
      setIsLoadingAssetTypes(false);
    }
  }, [hasFetchedAssetTypes, showSnackbar]);

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
    setCurrentTab(value);
  }, []);

  const handleMenuClick = useCallback((event: React.MouseEvent<HTMLElement>): void => {
    setAnchorEl(event.currentTarget);
    // Fetch asset types when menu opens (only if not already fetched)
    if (!hasFetchedAssetTypes) {
      fetchAssetTypes();
    }
  }, [hasFetchedAssetTypes, fetchAssetTypes]);

  const handleMenuClose = useCallback((): void => {
    setAnchorEl(null);
    setSearchQuery('');
  }, []);

  const handleSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setSearchQuery(event.target.value);
  }, []);

  const handleMenuItemClick = useCallback((assetType: AssetType): void => {
    router.push(`/dashboard/asset-types/${assetType.id}/${assetType.typeName}/asset-field-cols`);
    handleMenuClose();
  }, [router, handleMenuClose]);

  const filteredMenuItems = useMemo(() => {
    if (!searchQuery.trim()) {
      return assetTypes;
    }
    const searchLower = searchQuery.toLowerCase();
    return assetTypes.filter((assetType) => 
      (assetType.typeName || '').toLowerCase().includes(searchLower)
    );
  }, [assetTypes, searchQuery]);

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
                    {decodeURIComponent(currentAssetTypeName) || 'Asset Type'}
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
                  {!isLoadingAssetTypes && (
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
                  )}
                  <Scrollbar sx={{ maxHeight: '300px' }}>
                    {isLoadingAssetTypes ? (
                      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 3 }}>
                        <CircularProgress size={24} />
                      </Box>
                    ) : filteredMenuItems.length > 0 ? (
                      filteredMenuItems.map((assetType) => (
                        <MenuItem
                          key={assetType.id}
                          onClick={() => handleMenuItemClick(assetType)}
                          selected={assetType.id === currentAssetTypeId}
                        >
                          {assetType.typeName}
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
    handleMenuItemClick,
    open,
    anchorEl,
    searchQuery,
    filteredMenuItems,
    currentAssetTypeId,
    currentAssetTypeName,
    isLoadingAssetTypes,
    hasFetchedAssetTypes,
    fetchAssetTypes,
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
        {currentTab === 'form' && <FormJiraStyle assetTypeId={currentAssetTypeId} />}
        {currentTab === 'partdefination' && <PartDefination />}
      </Stack>
    </Stack>
  );
};

export default Page;
