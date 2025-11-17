'use client';

import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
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

// Module-level cache to persist asset types across route changes
let cachedAssetTypes: AssetType[] = [];
let isAssetTypesCacheValid = false;

const Page = () => {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showSnackbar } = useUI();
  
  // Initialize tab from URL query parameter
  const tabParam = searchParams.get('tab');
  const initialTab = tabParam && tabs.some(tab => tab.value === tabParam) ? tabParam : 'form';
  const [currentTab, setCurrentTab] = useState<string>(initialTab);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  // Initialize from cache if available
  const [assetTypes, setAssetTypes] = useState<AssetType[]>(cachedAssetTypes);
  const [isLoadingAssetTypes, setIsLoadingAssetTypes] = useState<boolean>(false);
  const open = Boolean(anchorEl);

  // Get current asset type from route params
  const currentAssetTypeId = params?.assetTypeId as string;
  const currentAssetTypeName = params?.assestTypeName as string;

  usePageView();

  // Update tab when URL parameter changes (e.g., browser back/forward)
  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl && tabs.some(tab => tab.value === tabFromUrl)) {
      setCurrentTab(tabFromUrl);
    } else if (!tabFromUrl) {
      // If no tab param, reset to default
      setCurrentTab('form');
    }
  }, [searchParams]);

  // Fetch asset types function
  const fetchAssetTypes = useCallback(async () => {
    // Only fetch if cache is not valid
    if (isAssetTypesCacheValid) {
      // Update state from cache
      setAssetTypes(cachedAssetTypes);
      return;
    }

    try {
      setIsLoadingAssetTypes(true);
      const data = await assetTypesApi.getAllAssetTypes();
      // Update cache
      cachedAssetTypes = data;
      isAssetTypesCacheValid = true;
      setAssetTypes(data);
    } catch (error) {
      console.error('Error fetching asset types:', error);
      showSnackbar('error', 'Failed to load asset types');
    } finally {
      setIsLoadingAssetTypes(false);
    }
  }, [showSnackbar]);

  const handleTabsChange = useCallback((event: ChangeEvent<any>, value: string): void => {
    setCurrentTab(value);
    
    // Update URL with new tab parameter
    const url = new URL(window.location.href);
    url.searchParams.set('tab', value);
    router.replace(url.pathname + url.search, { scroll: false });
  }, [router]);

  const handleMenuClick = useCallback((event: React.MouseEvent<HTMLElement>): void => {
    setAnchorEl(event.currentTarget);
    // Fetch asset types when menu opens (only if not already cached)
    if (!isAssetTypesCacheValid) {
      fetchAssetTypes();
    }
  }, [fetchAssetTypes]);

  const handleMenuClose = useCallback((): void => {
    setAnchorEl(null);
    setSearchQuery('');
  }, []);

  const handleSearchChange = useCallback((event: ChangeEvent<HTMLInputElement>): void => {
    setSearchQuery(event.target.value);
  }, []);

  const handleMenuItemClick = useCallback((assetType: AssetType): void => {
    // Preserve the current tab when navigating to a different asset type
    const currentTabParam = searchParams.get('tab');
    const tabQuery = currentTabParam && tabs.some(tab => tab.value === currentTabParam) 
      ? `?tab=${currentTabParam}` 
      : '';
    router.push(`/dashboard/asset-types/${assetType.id}/${assetType.typeName}/asset-field-cols${tabQuery}`);
    handleMenuClose();
  }, [router, handleMenuClose, searchParams]);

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
        {currentTab === 'partdefination' && <PartDefination assetTypeId={currentAssetTypeId} />}
      </Stack>
    </Stack>
  );
};

export default Page;
