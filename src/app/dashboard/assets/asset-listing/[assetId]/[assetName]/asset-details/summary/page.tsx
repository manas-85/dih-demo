'use client';

import React, { useState, useEffect, useRef, ChangeEvent, useCallback } from 'react';
import { useParams } from 'next/navigation';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { useTheme } from '@mui/material/styles';
import { RouterLink } from 'src/components/router-link';
import { UiContextType } from 'src/providers/ui';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import { useDialog } from 'src/lib/hooks/use-dialog';
import { paths } from 'src/paths';
import useMediaQuery from '@mui/material/useMediaQuery';
import { assetSummaryAPI } from 'src/app/api/assets/summary';
import {
  AssetSummaryResponse,
  AssetSummaryTimelineItem,
  AssetSummarySection,
  AssetSummaryField,
  LinkTicketsToAssetRequest,
  UnlinkTicketsFromAssetRequest,
  LinkedTicketItem,
} from 'src/types/assets';
import { formatCustomCompleteDate, formatCustomTime } from 'src/custom-components/reusable-functions/functions';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  styled,
  Avatar,
  Box,
  Breadcrumbs,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  IconButton,
  Link,
  Skeleton,
  Stack,
  SvgIcon,
  Tab,
  Tabs,
  Tooltip,
  Typography,
  Button,
  OutlinedInput,
  InputAdornment,
} from '@mui/material';
import { Scrollbar } from 'src/components/scrollbar';
import Grid from '@mui/material/Unstable_Grid2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAngleDown, faPlus, faLinkSlash, faAngleRight } from '@fortawesome/pro-light-svg-icons';
import { faCircleCheck, faComment } from '@fortawesome/pro-solid-svg-icons';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { faChevronDown, faChevronUp } from '@fortawesome/pro-solid-svg-icons';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { convertHexToRGBA, CustomNoRowsOverlay, CustomNoResultOverlay, StyledDataGrid, stringAvatar } from 'src/custom-components/reusable-functions/functions';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { GridColDef, GridDensity, GridFilterModel, GridPaginationModel, GridRowSelectionModel, GridSortModel } from '@mui/x-data-grid-premium';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-assets';
import { faMagnifyingGlass, faXmark, faArrowUp, faCircleInfo, faEllipsisStrokeVertical, faFlagPennant } from '@fortawesome/pro-regular-svg-icons';
import { LinkedTicketsDetailsDrawer } from 'src/sections/dashboard/tickets/linked-tickets-details-drawer';
import { ticketsApi } from 'src/app/api/tickets';
import { SeverityPill } from 'src/components/severity-pill';
import NextLink from 'next/link';
import { getColorByIndex, getLighterColorByIndex, AvatarBackgroundColor } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { getAvatarColorForUsername } from '@/lib/utils/avatar-utils';
import CustomMenuButton from 'src/custom-components/custom-menu-button/custom-menu-button';
import { ChangeAssetStatusRequest } from 'src/types/assets';
import { googleMapConfig } from '@/config';
import { getProxyImageUrlFromParts } from '@/lib/utils/image-proxy';
import { DataTypeEnum } from '@/types/dataTypeEnum';
import { formatNumber, formatLastModifiedDate } from 'src/lib/utils/helpers';

type TimelineItemProps = {
  item: AssetSummaryTimelineItem;
  timelineLength: number;
  storedDateFormat: string;
  storedTimeFormat: string;
};

const TimelineButton = styled('div')(({ theme }) => ({
  position: 'fixed',
  top: '220px',
  right: '-28px',
  padding: '4px 8px',
  borderRadius: '0 0 8px 8px',
  borderColor: theme.palette.primary.main,
  borderWidth: '1px',
  borderStyle: 'solid',
  backgroundColor: theme.palette.common.white,
  zIndex: 1000,
  rotate: '90deg',
  transition: 'all 0.3s ease-in-out',
  transformOrigin: 'center center',
  color: theme.palette.primary.main,
  cursor: 'pointer',
  '&:hover': {
    boxShadow: '0 0 5px 2px rgba(0, 0, 0, 0.2)',
  },
  '&.hide': {
    right: '-60px',
  },
}));

// Component to show tooltip only when text is truncated
const EllipsisTooltip: React.FC<{ text: string; children: React.ReactElement }> = ({ text, children }) => {
  const textRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const checkOverflow = () => {
      if (textRef.current) {
        // Find the Typography element inside
        const typographyElement = textRef.current.querySelector('p, span, div') as HTMLElement;
        if (typographyElement) {
          // Check if text is actually truncated by comparing scrollWidth with clientWidth
          const hasHorizontalOverflow = typographyElement.scrollWidth > typographyElement.clientWidth;
          // For multi-line text, we check vertical overflow
          const hasVerticalOverflow = typographyElement.scrollHeight > typographyElement.clientHeight;
          setIsOverflowing(hasHorizontalOverflow || hasVerticalOverflow);
        } else {
          // Fallback: check the container itself
          const element = textRef.current;
          setIsOverflowing(element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight);
        }
      }
    };

    // Use setTimeout to ensure DOM is rendered
    const timeoutId = setTimeout(checkOverflow, 0);
    // Also check after a short delay to account for any layout shifts
    const delayId = setTimeout(checkOverflow, 100);
    // Check on resize
    window.addEventListener('resize', checkOverflow);
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(delayId);
      window.removeEventListener('resize', checkOverflow);
    };
  }, [text]);

  const content = (
    <Box ref={textRef} sx={{ display: 'inline-block', width: '100%', maxWidth: '100%' }}>
      {children}
    </Box>
  );

  // Only show tooltip if text is actually overflowing
  if (isOverflowing && text && String(text).trim()) {
    return <Tooltip title={text}>{content}</Tooltip>;
  }

  return content;
};

const Page = () => {
  const params = useParams();
  const assetId = params?.assetId as string;

  // Decode the base64 encoded asset name for display
  // The assetName is first base64-encoded, then URL-encoded in the URL
  // So we need to: 1) URL-decode first, 2) then base64-decode
  const assetName = (() => {
    if (!params?.assetName) {
      return '';
    }
    try {
      return atob(decodeURIComponent(params.assetName as string));
    } catch (error) {
      console.error('Error decoding asset name:', error);
      // Fallback to the encoded value if decoding fails
      return params.assetName as string;
    }
  })();

  const loading = useLoadingDelay(1000);
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const LinkedTicketsDetailsDialog = useDialog();
  const { showSnackbar, setShowAssetDetailsToggle } = useUI();
  const theme = useTheme();
  const laptopSmallSize = useMediaQuery(theme.breakpoints.down(1368));
  const laptopSize = useMediaQuery(theme.breakpoints.down(1441));
  const isFeatureEnabled: boolean = localStorage.getItem('openDrawer') === 'true';
  const drawerOpenResponsiveWidth = 190;
  const drawerCloseResponsiveWidth = 214;

  const storedDateFormat = localStorage.getItem('dateFormat') || 'USA (MM/DD/YYYY)';
  const storedTimeFormat = localStorage.getItem('timeFormat') || 'USA (HH:MM AM/PM)';

  // API State
  const [assetSummary, setAssetSummary] = useState<AssetSummaryResponse | null>(null);
  const [linkedTickets, setLinkedTickets] = useState<LinkedTicketItem[]>([]);
  const [linkedTicketsTotalCount, setLinkedTicketsTotalCount] = useState<number>(0);
  const [linkedTicketsPagination, setLinkedTicketsPagination] = useState<{
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  }>({
    page: 1,
    pageSize: 100,
    totalCount: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });
  const [isLoadingSummary, setIsLoadingSummary] = useState<boolean>(true);
  const [isLoadingTickets, setIsLoadingTickets] = useState<boolean>(false);
  const [isLinkingTickets, setIsLinkingTickets] = useState<boolean>(false);
  const [isUnlinkingTickets, setIsUnlinkingTickets] = useState<boolean>(false);
  const [dynamicStatusMenuItems, setDynamicStatusMenuItems] = useState<Array<{ title: string; onClick: () => void }>>([]);
  const linkedTicketsFetchedRef = useRef<boolean>(false);
  const isInitialLoadRef = useRef<boolean>(true);

  // Tickets drawer state
  const [ticketsDrawerData, setTicketsDrawerData] = useState<Array<Record<string, any>>>([]);
  const [isLoadingTicketsDrawer, setIsLoadingTicketsDrawer] = useState<boolean>(false);
  const [ticketsDrawerPagination, setTicketsDrawerPagination] = useState<GridPaginationModel>({ page: 0, pageSize: 100 });
  const [ticketsDrawerTotalCount, setTicketsDrawerTotalCount] = useState<number>(0);
  const [ticketsDrawerSortModel, setTicketsDrawerSortModel] = useState<GridSortModel>([]);
  const [ticketsDrawerSearchQuery, setTicketsDrawerSearchQuery] = useState<string>('');
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const ticketsDrawerAbortControllerRef = useRef<AbortController | null>(null);

  // ---------------------------------------------------------------------------------------------

  const [currentTab, setCurrentTab] = useState(0);
  const [isMapViewExpanded, setIsMapViewExpanded] = useState<boolean>(false);
  const [isLinkedTicketsExpanded, setIsLinkedTicketsExpanded] = useState<boolean>(false);
  const [expandedAssetSections, setExpandedAssetSections] = useState<Record<string, boolean>>({});
  const [open, setOpen] = useState(false);
  const [openLink, setOpenLink] = useState(false);
  const [linkDrawerText, setLinkDrawerText] = useState<string>('');
  const [rowTicketSelectionModel, setRowTicketSelectionModel] = React.useState<boolean>(false);
  const storedGridDensity = (localStorage.getItem('gridDensity') || 'standard').toLowerCase();
  const [density, setDensity] = React.useState<GridDensity>(storedGridDensity as GridDensity);
  // ----------------------------------------------------Handle Functions---------------------------------------------

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleClickMap = () => {
    setOpen(true);
  };

  const handleCloseDrawer = () => {
    setOpen(false);
    setOpenLink(false);
  };

  // ---------------------------------------------------------------------------------------------

  // Handle status change
  const handleStatusChange = async (statusId: string, statusName: string) => {
    if (!assetId) return;
    try {
      const request: ChangeAssetStatusRequest = {
        newStatusId: statusId,
      };
      await assetSummaryAPI.changeAssetStatus(assetId, request);
      showSnackbar('success', `Asset status changed to ${statusName}`);
      // Refresh asset summary after status change
      await fetchAssetSummary();
    } catch (error: any) {
      console.error('Error changing asset status:', error);
      showSnackbar('error', 'Failed to change asset status');
    }
  };

  // Create status menu items from available transitions
  const createStatusMenuItems = (availableTransitions: AssetSummaryResponse['availableStatusTransitions']) => {
    if (!availableTransitions || availableTransitions.length === 0) return [];
    return availableTransitions.map(transition => ({
      title: transition.statusName,
      onClick: () => handleStatusChange(transition.statusId, transition.statusName),
    }));
  };

  // Fetch asset summary
  const fetchAssetSummary = async (showLoading: boolean = false) => {
    if (!assetId) return;
    try {
      // Only show loading skeleton on initial load or when explicitly requested
      if (isInitialLoadRef.current || showLoading) {
        setIsLoadingSummary(true);
      }
      const response = await assetSummaryAPI.getAssetSummary(assetId);
      if (response) {
        setAssetSummary(response);
        // Create status menu items from available transitions
        const menuItems = createStatusMenuItems(response.availableStatusTransitions);
        setDynamicStatusMenuItems(menuItems);
        // Mark initial load as complete after first successful fetch
        if (isInitialLoadRef.current) {
          isInitialLoadRef.current = false;
        }
      }
    } catch (error: any) {
      console.error('Error fetching asset summary:', error);
      showSnackbar('error', error?.message || 'Failed to fetch asset summary');
    } finally {
      setIsLoadingSummary(false);
    }
  };

  // Fetch linked tickets
  const fetchLinkedTickets = async (page: number = 1, pageSize: number = 100) => {
    if (!assetId) return;
    try {
      setIsLoadingTickets(true);
      const response = await assetSummaryAPI.getLinkedTickets(assetId, {
        page,
        pageSize,
      });
      setLinkedTickets(response?.items || []);
      setLinkedTicketsTotalCount(response?.totalCount || 0);
      setLinkedTicketsPagination({
        page: response?.page || 1,
        pageSize: response?.pageSize || 100,
        totalCount: response?.totalCount || 0,
        totalPages: response?.totalPages || 0,
        hasNextPage: response?.hasNextPage || false,
        hasPreviousPage: response?.hasPreviousPage || false,
      });
      linkedTicketsFetchedRef.current = true;
    } catch (error: any) {
      console.error('Error fetching linked tickets:', error);
      showSnackbar('error', error?.message || 'Failed to fetch linked tickets');
      // Reset state on error
      setLinkedTickets([]);
    } finally {
      setIsLoadingTickets(false);
    }
  };

  // Handle link tickets
  const handleLinkTickets = async (ticketIds: string[]) => {
    if (!assetId) {
      showSnackbar('error', 'Asset ID is missing');
      return;
    }
    if (!ticketIds || ticketIds.length === 0) {
      showSnackbar('warning', 'Please select at least one ticket to link');
      return;
    }
    try {
      setIsLinkingTickets(true);
      const request: LinkTicketsToAssetRequest = {
        ticketIds: ticketIds.map(id => String(id)), // Ensure all IDs are strings
      };
      const response = await assetSummaryAPI.linkTicketsToAsset(assetId, request);
      if (response.successfulLinks > 0) {
        showSnackbar('success', `Successfully linked ${response.successfulLinks} ticket(s)`);
        // Refresh linked tickets and asset summary
        await fetchLinkedTickets(linkedTicketsPagination.page, linkedTicketsPagination.pageSize);
        await fetchAssetSummary();
      }
      if (response.failedLinks > 0) {
        showSnackbar('error', `Failed to link ${response.failedLinks} ticket(s)`);
      }
    } catch (error: any) {
      console.error('❌ Error linking tickets:', error);
      showSnackbar('error', error?.message || 'Failed to link tickets');
    } finally {
      setIsLinkingTickets(false);
    }
  };

  // Handle unlink tickets
  const handleUnlinkTickets = async (linkIds: string[]) => {
    if (!assetId) return;
    try {
      setIsUnlinkingTickets(true);
      const request: UnlinkTicketsFromAssetRequest = {
        linkIds,
      };
      const response = await assetSummaryAPI.unlinkTicketsFromAsset(assetId, request);
      if (response.successfulUnlinks > 0) {
        showSnackbar('success', `Successfully unlinked ${response.successfulUnlinks} ticket(s)`);
        await fetchLinkedTickets(linkedTicketsPagination.page, linkedTicketsPagination.pageSize);
        await fetchAssetSummary();
      }
      if (response.failedUnlinks > 0) {
        showSnackbar('error', `Failed to unlink ${response.failedUnlinks} ticket(s)`);
      }
    } catch (error: any) {
      console.error('Error unlinking tickets:', error);
      showSnackbar('error', error?.message || 'Failed to unlink tickets');
    } finally {
      setIsUnlinkingTickets(false);
    }
  };

  // Handle asset edit success - refetch asset summary with updated data
  const triggerFunctionEditing = async () => {
    await fetchAssetSummary(true);
  };

  // Fetch tickets data for drawer
  const fetchTicketsDrawerData = async (request: any) => {
    // Cancel any pending request
    if (ticketsDrawerAbortControllerRef.current) {
      ticketsDrawerAbortControllerRef.current.abort();
    }

    // Create new AbortController for this request
    const currentController = new AbortController();
    ticketsDrawerAbortControllerRef.current = currentController;

    try {
      setIsLoadingTicketsDrawer(true);

      // Create filter to exclude linked tickets using assetId
      const excludeLinkedTicketsFilter = assetId
        ? {
            items: [
              {
                field: 'Id', // API field name for ticket ID (capital T and I)
                operator: 'notLinkedWithAsset',
                value: assetId,
              },
            ],
            linkOperator: 'And' as const,
          }
        : undefined;

      // Merge with existing filterModel if present, or use the exclude filter
      const filterModel = request.filterModel
        ? {
            items: [...(request.filterModel.items || []), ...(excludeLinkedTicketsFilter?.items || [])],
            linkOperator: 'And' as const,
          }
        : excludeLinkedTicketsFilter;

      // Add globalSearch and filterModel to the request
      const requestWithSearch = {
        ...request,
        globalSearch: ticketsDrawerSearchQuery || undefined,
        filterModel: filterModel,
      };

      const response = await ticketsApi.getTicketsGrid(requestWithSearch);

      // Only update state if this request wasn't cancelled
      if (!currentController.signal.aborted) {
        const ticketsData = response?.data || [];
        setTicketsDrawerData(ticketsData);
        setTicketsDrawerTotalCount(response?.totalCount || 0);
        setTicketsDrawerPagination({
          page: (response?.page || 1) - 1,
          pageSize: response?.pageSize || 100,
        });

        const initialColors = ticketsData.map((row: Record<string, any>, index: number) => ({
          id: row?.id,
          color: getColorByIndex(index),
          lighterColor: getLighterColorByIndex(index),
        }));
        setAvatarBackgroundColors(initialColors);
        setAllRowSelectionButtonText(`Select all ${response?.totalCount || 0} rows`);
        setIsLoadingTicketsDrawer(false);
      }
    } catch (error: any) {
      if (error?.isCancelled || error?.status === 0 || error?.message === 'Request was cancelled') {
        // Request cancelled - newer request initiated
        return;
      }

      if (!currentController.signal.aborted) {
        console.error('Error fetching tickets:', error);
        setIsLoadingTicketsDrawer(false);
      }
    }
  };

  const TimelineItem: React.FC<TimelineItemProps> = ({ item, timelineLength, storedDateFormat, storedTimeFormat }) => {
    const changedDate = new Date(item.transitionedAt);
    const formattedDate = formatCustomCompleteDate(changedDate, storedDateFormat);
    // Always use 12-hour format for timeline - use 'USA (HH:MM AM/PM)' if storedTimeFormat doesn't support 12-hour
    const timeFormatForDisplay =
      storedTimeFormat === 'USA (HH:MM AM/PM)' || storedTimeFormat === 'USA (HH:MM:SS AM/PM)' ? storedTimeFormat : 'USA (HH:MM AM/PM)';
    const formattedTime = formatCustomTime(changedDate.toLocaleTimeString('en-US', { hour12: true }), timeFormatForDisplay);

    return (
      <>
        <Stack direction='row' justifyContent='space-between' alignItems='center' sx={{ minWidth: '233px', marginTop: '0px !important' }}>
          <Stack direction='row' spacing={2} alignItems='center'>
            <SvgIcon sx={{ fontSize: '18px', color: 'success.main' }}>
              <FontAwesomeIcon icon={faCircleCheck} />
            </SvgIcon>
            <Stack justifyContent='flex-start'>
              <Typography variant='body2'>{item.statusName}</Typography>
              <Stack direction='row' gap={1} alignItems='center'>
                <Typography variant='caption' color={'text.secondary'}>
                  {formattedDate}
                </Typography>
                <Typography variant='caption' color={'text.secondary'}>
                  -
                </Typography>
                <Typography variant='caption' color={'text.secondary'}>
                  {formattedTime}
                </Typography>
              </Stack>
            </Stack>
          </Stack>
          <Tooltip title={item.changedByName}>
            <Avatar
              sx={{
                marginLeft: '8px',
                width: '32px',
                height: '32px',
                backgroundColor: getAvatarColorForUsername(item.changedByName || ''),
              }}
            >
              {item.changedByInitials}
            </Avatar>
          </Tooltip>
        </Stack>
        {timelineLength > 1 && (
          <Box
            sx={{
              marginLeft: '8px !important',
              marginTop: '0px !important',
              marginBottom: '0px !important',
              height: '16px',
              width: '1px',
              backgroundColor: 'neutral.300',
            }}
          />
        )}
      </>
    );
  };

  const queryRef = useRef<HTMLInputElement | null>(null);

  const [openComments, setOpenComments] = React.useState(false);
  const handleCommentsClose = () => {
    setOpenComments(false);
  };
  const handleCommentsOpen = () => {
    setOpenComments(true);
  };

  const [searchTermComments, setSearchTermComments] = useState('');

  const [searchCommentsInput, setSearchCommentsInput] = useState<string>('');

  const handleSearchCommentsChange = (event: ChangeEvent<HTMLInputElement>) => {
    const term = event.target.value.toLowerCase();
    setSearchTermComments(term);
  };

  const clearSearchComments = () => {
    setSearchTermComments('');
  };

  // ---------------------------------------------------------------------------------------------

  const linkedTicketsColumns: GridColDef[] = [
    {
      field: 'ticketDisplayId',
      headerName: 'Ticket ID',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoadingTickets ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                TICKET ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => (
        <>
          {isLoadingTickets ? (
            <Skeleton animation='wave' variant='rounded' width={130} />
          ) : (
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
              <Link
                href={
                  paths.dashboard.tickets.mainRouteDetail + '/' + params.row.ticketId + '/' + encodeURIComponent(params.row.ticketDisplayId) + '/' + 'summary'
                }
                target='_blank'
                rel='noopener noreferrer'
              >
                {params.value}
              </Link>
            </Box>
          )}
        </>
      ),
    },
    {
      field: 'locationCode',
      headerName: 'Location ID',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoadingTickets ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                {'LOCATION ID'}
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        // Check if there's a locations field (array format) or use locationCode
        const locationsData = params.row.locations || (params.row.locationCode ? [{ value: params.row.locationId, label: params.row.locationCode }] : null);

        // Parse and normalize the locations data
        const items = (() => {
          if (!locationsData) return [];
          try {
            const parsed = typeof locationsData === 'string' ? JSON.parse(locationsData) : locationsData;
            const array = Array.isArray(parsed) ? parsed : [];
            // Normalize items to have both value and label fields
            return array.map((item: any) => ({
              value: item.value || item.locationId || item.id,
              label: item.label || item.locationCode || item.name || item.code || '',
            }));
          } catch {
            const array = Array.isArray(locationsData) ? locationsData : [];
            // Normalize items to have both value and label fields
            return array.map((item: any) => ({
              value: item.value || item.locationId || item.id,
              label: item.label || item.locationCode || item.name || item.code || '',
            }));
          }
        })();

        if (isLoadingTickets) {
          return <Skeleton animation='wave' variant='rounded' width={150} />;
        }

        if (!items.length || !items[0]?.label) {
          return <Typography variant='body2'>-</Typography>;
        }

        // If only one location, show just the name
        if (items.length === 1) {
          const first = items[0];
          const displayLabel = first.label || '-';
          return (
            <NextLink
              title={displayLabel}
              key={first.value}
              href={`/dashboard/locations/location-details/${first.value}/${encodeURIComponent(displayLabel)}/summary`}
              target='_blank'
              rel='noopener noreferrer'
              passHref
              style={{ textDecoration: 'none' }}
            >
              {displayLabel.length > 15 ? (
                <Tooltip title={displayLabel}>
                  <Typography variant='body2' color='text.primary' sx={{ textDecoration: 'none !important', cursor: 'pointer' }}>
                    {`${displayLabel.slice(0, 15)}...`}
                  </Typography>
                </Tooltip>
              ) : (
                <Typography variant='body2' color='text.primary' sx={{ textDecoration: 'none !important', cursor: 'pointer' }}>
                  {displayLabel}
                </Typography>
              )}
            </NextLink>
          );
        }

        // If multiple locations, show first location name and "+X" chip with tooltip showing all locations
        const first = items[0];
        const remaining = items.length - 1;
        const allLocationLabels = items.map((x: any) => x.label).filter(Boolean);
        const displayLabel = first.label || '-';

        return (
          <Stack direction='row' gap={0.5} alignItems='center'>
            <NextLink
              title={displayLabel}
              key={first.value}
              href={`/dashboard/locations/location-details/${first.value}/${encodeURIComponent(displayLabel)}/summary`}
              target='_blank'
              rel='noopener noreferrer'
              passHref
              style={{ textDecoration: 'none' }}
            >
              {displayLabel.length > 15 ? (
                <Tooltip title={displayLabel}>
                  <Typography variant='body2' color='text.primary' sx={{ textDecoration: 'none !important', cursor: 'pointer' }}>
                    {`${displayLabel.slice(0, 15)}...`}
                  </Typography>
                </Tooltip>
              ) : (
                <Typography variant='body2' color='text.primary' sx={{ textDecoration: 'none !important', cursor: 'pointer' }}>
                  {displayLabel}
                </Typography>
              )}
            </NextLink>
            <Tooltip title={allLocationLabels.join(', ')} placement='top' arrow>
              <Chip label={`+${remaining}`} size='small' variant='outlined' sx={{ height: 20, borderRadius: 1.5, fontSize: 12, px: 0.5, cursor: 'pointer' }} />
            </Tooltip>
          </Stack>
        );
      },
    },
    {
      field: 'ticketTypeName',
      headerName: 'Ticket Type',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoadingTickets ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                {'TICKET TYPE'}
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{isLoadingTickets ? <Skeleton width={130} /> : params.value || '-'}</>,
    },
    {
      field: 'ticketFormName',
      headerName: 'Ticket Form',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoadingTickets ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                {'TICKET FORM'}
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => <>{isLoadingTickets ? <Skeleton width={130} /> : params.value || '-'}</>,
    },
    {
      field: 'currentStatusName',
      headerName: 'Status',
      minWidth: 160,
      flex: 0.5,
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoadingTickets ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                STATUS
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        return (
          <>
            {isLoadingTickets ? (
              <Skeleton width={130} />
            ) : (
              <SeverityPill
                sx={theme => ({
                  color: params.row?.statusColor || '#1269BA',
                  backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(params.row?.statusColor || '#1269BA', 0.2),
                  borderColor: convertHexToRGBA(params.row?.statusColor || '#1269BA', 0.2),
                  borderStyle: 'solid',
                  borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                })}
              >
                {params.value}
              </SeverityPill>
            )}
          </>
        );
      },
    },
  ];
  const [isCompactView, setIsCompactView] = useState<boolean>(false);

  // Tickets drawer columns definition - According to AUG-225: Ticket ID, Location ID, Workflow, Status
  const ticketsDrawerColumns: GridColDef[] = [
    {
      field: 'ticketId',
      headerName: 'Ticket ID',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      type: 'string',
      display: 'flex',
      hideable: false,
      renderHeader: () => {
        return (
          <>
            {isLoadingTicketsDrawer ? (
              <Skeleton animation='wave' variant='rounded' width={180} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Ticket ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        return (
          <>
            {isLoadingTicketsDrawer ? (
              <Skeleton animation='wave' variant='rounded' width={180} />
            ) : (
              <Box
                sx={{
                  '& a': {
                    color: 'text.primary',
                    textDecoration: 'none',
                    fontWeight: '500',
                    minWidth: '100%',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                    '&:hover': {
                      textDecoration: 'underline',
                    },
                  },
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                <Link
                  href={paths.dashboard.tickets.mainRouteDetail + '/' + params.row.id + '/' + encodeURIComponent(params.row.ticketId) + '/' + 'summary'}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  {params.value}
                </Link>
                {params.row.description && (
                  <Tooltip title={params.row.description} placement='right'>
                    <SvgIcon
                      className='descriptionIcon'
                      sx={{
                        fontSize: 14,
                        color: theme => (theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900'),
                        ml: '4px',
                      }}
                    >
                      <FontAwesomeIcon icon={faCircleInfo} />
                    </SvgIcon>
                  </Tooltip>
                )}
              </Box>
            )}
          </>
        );
      },
    },
    {
      field: 'locations',
      headerName: 'Location ID',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      type: 'string',
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoadingTicketsDrawer ? (
              <Skeleton animation='wave' variant='rounded' width={120} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Location ID
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        const items = (() => {
          try {
            const parsed = typeof params?.value === 'string' ? JSON.parse(params.value) : params.value;
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return Array.isArray(params?.value) ? params.value : [];
          }
        })();
        if (isLoadingTicketsDrawer) {
          return <Skeleton animation='wave' variant='rounded' width={150} />;
        }
        if (!items.length) {
          return <Typography variant='body2'>-</Typography>;
        }
        const first = items[0];
        const remaining = items.length - 1;
        const remainingLabels =
          remaining > 0
            ? items
                .slice(1)
                .map((x: any) => x?.label)
                .filter(Boolean)
            : [];
        return (
          <Stack direction='row' gap={0.5} alignItems='center'>
            <NextLink
              title={first?.label}
              key={first?.value}
              href={`/dashboard/locations/location-details/${first?.value}/${encodeURIComponent(first?.label)}/summary`}
              target='_blank'
              rel='noopener noreferrer'
              passHref
              style={{ textDecoration: 'none' }}
            >
              {(first?.label || '').length > 15 ? (
                <Tooltip title={first?.label || ''}>
                  <Typography variant='body2' color='text.primary' sx={{ textDecoration: 'none !important', cursor: 'pointer' }}>
                    {`${(first?.label || '').slice(0, 15)}...`}
                  </Typography>
                </Tooltip>
              ) : (
                <Typography variant='body2' color='text.primary' sx={{ textDecoration: 'none !important', cursor: 'pointer' }}>
                  {first?.label || ''}
                </Typography>
              )}
            </NextLink>
            {remaining > 0 && (
              <Tooltip title={remainingLabels.join(', ')} placement='top' arrow>
                <Chip
                  label={`+${remaining}`}
                  size='small'
                  variant='outlined'
                  sx={{ height: 20, borderRadius: 1.5, fontSize: 12, px: 0.5, cursor: 'pointer' }}
                />
              </Tooltip>
            )}
          </Stack>
        );
      },
    },
    {
      field: 'formName',
      headerName: 'Workflow',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      display: 'flex',
      type: 'string',
      renderCell: (params: any) => {
        return <>{isLoadingTicketsDrawer ? <Skeleton animation='wave' variant='rounded' width={120} /> : params.value || '-'}</>;
      },
      renderHeader: () => {
        return (
          <>
            {isLoadingTicketsDrawer ? (
              <Skeleton animation='wave' variant='rounded' width={120} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Workflow
              </Typography>
            )}
          </>
        );
      },
    },
    {
      field: 'currentStatusName',
      headerName: 'Status',
      minWidth: isFeatureEnabled ? drawerOpenResponsiveWidth : drawerCloseResponsiveWidth,
      flex: 1,
      type: 'string',
      display: 'flex',
      renderHeader: () => {
        return (
          <>
            {isLoadingTicketsDrawer ? (
              <Skeleton animation='wave' variant='rounded' width={80} />
            ) : (
              <Typography variant='subtitle2' fontWeight={600}>
                Status
              </Typography>
            )}
          </>
        );
      },
      renderCell: (params: any) => {
        return (
          <>
            {isLoadingTicketsDrawer ? (
              <Skeleton animation='wave' variant='rounded' width={150} />
            ) : (
              <SeverityPill
                sx={theme => ({
                  color: params.row.statusColor,
                  backgroundColor: theme.palette.mode === 'dark' ? 'transparent' : convertHexToRGBA(params.row.statusColor || '#1269BA', 0.2),
                  borderColor: convertHexToRGBA(params.row.statusColor || '#1269BA', 0.2),
                  borderStyle: 'solid',
                  borderWidth: theme.palette.mode === 'dark' ? 1 : 0,
                })}
              >
                {params.value}
              </SeverityPill>
            )}
          </>
        );
      },
    },
  ];

  const [drawerColumn, setDrawerColumn] = useState(ticketsDrawerColumns);
  const [clearAllRowSelection, setClearAllRowSelection] = React.useState(false);
  const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
  const [rowDrawerSelectionModel, setRowDrawerSelectionModel] = React.useState<boolean>(false);
  const [allRowDrawerSelection, setAllRowDrawerSelection] = React.useState<boolean>(false);
  const [selectedRows, setSelectedRows] = React.useState<GridRowSelectionModel>([]); // For linked tickets accordion
  const [selectedDrawerRows, setSelectedDrawerRows] = React.useState<GridRowSelectionModel>([]); // For drawer
  const [allRowSelectionButtonText, setAllRowSelectionButtonText] = React.useState<string>('Select all rows');
  const [clearSelectionWarning, setClearSelectionWarning] = React.useState<boolean>(false);
  const [filterModel, setFilterModel] = React.useState<GridFilterModel>({
    items: [],
  });
  const [showAllRows, setShowAllRows] = React.useState(true);
  const [timelineOpen, setTimelineOpen] = React.useState(false);

  // ------------------------------------------------Linking Drawer Functions---------------------------------------------

  const clearAllRowSelectionButton = () => {
    setSelectedDrawerRows([]);
    setAllRowSelectionButtonText(`Select all ${ticketsDrawerTotalCount} rows`);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearAllRowSelection(false);
  };

  const allRowSelectionButtonClick = () => {
    // This is for linked tickets accordion, not the drawer
    setSelectedRows(linkedTickets.map(row => row.linkId));
    setAllRowSelectionButtonText('Undo Selection');
    setClearAllRowSelection(true);
  };

  // Debounced search handler for tickets drawer
  const useDebouncedCallback = (callback: Function, delay: number) => {
    const timeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
    const callbackRef = useRef(callback);

    useEffect(() => {
      callbackRef.current = callback;
    }, [callback]);

    const debouncedCallback = useCallback(
      (...args: any[]) => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(() => {
          callbackRef.current(...args);
        }, delay);
      },
      [delay]
    );

    useEffect(() => {
      return () => {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
    }, []);

    return debouncedCallback;
  };

  const handleSearchSubmitDebounced = useDebouncedCallback((searchValue: string) => {
    setTicketsDrawerSearchQuery(searchValue);
    setTicketsDrawerPagination(prev => ({ ...prev, page: 0 }));
  }, 500);

  const clearSelectionOpen = () => {
    setClearSelectionWarning(true);
  };

  const clearSelectionClose = () => {
    setSelectedDrawerRows([]);
    setShowAllRows(true);
    setRowDrawerSelectionModel(false);
    setAllRowDrawerSelection(false);
    setClearSelectionWarning(false);
  };

  const handleShowSelected = () => {
    setShowAllRows(false);
  };

  const handleShowAll = () => {
    setShowAllRows(true);
  };

  // Fetch data on mount
  useEffect(() => {
    if (assetId) {
      // Reset initial load flag when assetId changes (new asset selected)
      isInitialLoadRef.current = true;
      fetchAssetSummary();
      // Reset linked tickets fetched flag when assetId changes
      linkedTicketsFetchedRef.current = false;
    }
  }, [assetId]);

  // Fetch linked tickets when accordion is opened
  useEffect(() => {
    if (assetId && isLinkedTicketsExpanded && !linkedTicketsFetchedRef.current && !isLoadingTickets) {
      fetchLinkedTickets(linkedTicketsPagination.page, linkedTicketsPagination.pageSize);
    }
  }, [assetId, isLinkedTicketsExpanded]);

  // Fetch tickets data when drawer opens or filters change
  useEffect(() => {
    if (openLink && linkDrawerText === 'Link Tickets') {
      const request = {
        page: ticketsDrawerPagination.page + 1,
        pageSize: ticketsDrawerPagination.pageSize,
        sortModel: ticketsDrawerSortModel.length > 0 ? [...ticketsDrawerSortModel] : [{ field: 'createdAt', sort: 'desc' }],
        globalSearch: ticketsDrawerSearchQuery,
      };
      fetchTicketsDrawerData(request);
    }
    // Cleanup: abort any pending requests when dependencies change or component unmounts
    return () => {
      if (ticketsDrawerAbortControllerRef.current) {
        ticketsDrawerAbortControllerRef.current.abort();
      }
    };
  }, [openLink, linkDrawerText, ticketsDrawerPagination.page, ticketsDrawerPagination.pageSize, ticketsDrawerSortModel, ticketsDrawerSearchQuery, assetId]);

  // ---------------------------------------------------------------------------------------------
  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack direction='row' gap={1} alignItems='center' sx={{ width: '100%' }}>
                <Stack direction='row' gap={1} alignItems='center' sx={{ flex: 1 }}>
                  <Breadcrumbs maxItems={2} separator={<NavigateNextIcon fontSize='small' />}>
                    <Link color='text.primary' component={RouterLink} href={paths.dashboard.assets.assetManagement.index} variant='h2'>
                      Assets
                    </Link>
                    <Link
                      color='text.primary'
                      variant='h2'
                      sx={{
                        textDecoration: 'none !important',
                        fontWeight: 'bold',
                      }}
                    >
                      <Stack direction='row' justifyItems='center' alignItems='center' gap={2}>
                        <Typography sx={{ fontWeight: 700, fontSize: '20px' }}>{assetName}</Typography>
                      </Stack>
                    </Link>
                  </Breadcrumbs>
                  <FavIcon onEditSuccess={triggerFunctionEditing} />
                </Stack>
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent, assetSummary, assetName, isLoadingSummary]);

  // Enable/disable the toggle button in the top navigation
  useEffect(() => {
    // Enable the toggle button when this page loads
    setShowAssetDetailsToggle(true);

    // Disable it when leaving the page
    return () => {
      setShowAssetDetailsToggle(false);
    };
  }, [setShowAssetDetailsToggle]);

  // Handle expand all
  const handleExpandAll = () => {
    setIsMapViewExpanded(true);
    setIsLinkedTicketsExpanded(true);
    const expandedSectionsState: Record<string, boolean> = {};
    if (assetSummary?.sections) {
      assetSummary.sections.forEach(section => {
        expandedSectionsState[section.sectionId] = true;
      });
    }
    setExpandedAssetSections(expandedSectionsState);
  };

  // Handle collapse all
  const handleCollapseAll = () => {
    setIsMapViewExpanded(false);
    setIsLinkedTicketsExpanded(false);
    const collapsedSections: Record<string, boolean> = {};
    if (assetSummary?.sections) {
      assetSummary.sections.forEach(section => {
        collapsedSections[section.sectionId] = false;
      });
    }
    setExpandedAssetSections(collapsedSections);
  };

  // Initialize expanded sections when assetSummary loads
  useEffect(() => {
    if (assetSummary?.sections) {
      const initialExpanded: Record<string, boolean> = {};
      assetSummary.sections.forEach(section => {
        initialExpanded[section.sectionId] = section.isExpandedByDefault || false;
      });
      setExpandedAssetSections(initialExpanded);
    }
  }, [assetSummary]);

  // Listen for collapse/expand all events from top navigation
  useEffect(() => {
    const handleTogglePanels = (event: Event) => {
      const customEvent = event as CustomEvent<{ collapsed: boolean }>;
      if (customEvent.detail.collapsed) {
        handleCollapseAll();
      } else {
        handleExpandAll();
      }
    };

    window.addEventListener('toggleAssetPanels', handleTogglePanels);
    return () => {
      window.removeEventListener('toggleAssetPanels', handleTogglePanels);
    };
  }, [assetSummary]);

  // Notify top navigation about panel state changes
  useEffect(() => {
    const sectionsExpanded = Object.values(expandedAssetSections).some(expanded => expanded);
    const hasAnyExpanded = isMapViewExpanded || isLinkedTicketsExpanded || sectionsExpanded;

    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('assetPanelsStateChange', {
          detail: { hasAnyExpanded },
        })
      );
    }
  }, [isMapViewExpanded, isLinkedTicketsExpanded, expandedAssetSections]);

  // Reset selection when drawer opens (only when openLink changes from false to true)
  const prevOpenLinkRef = React.useRef<boolean>(false);
  useEffect(() => {
    // Only reset when drawer transitions from closed to open
    if (openLink && !prevOpenLinkRef.current) {
      // Reset selection state when drawer opens (use drawer-specific state)
      setSelectedDrawerRows([]);
      setRowDrawerSelectionModel(false);
      setAllRowDrawerSelection(false);
      setShowAllRows(true);
      setClearSelectionWarning(false);
      setClearAllRowSelection(false);
      setAllRowSelectionButtonText(`Select all ${ticketsDrawerTotalCount || 0} rows`);
    }
    // Update ref to track previous state
    prevOpenLinkRef.current = openLink;
  }, [openLink]);

  return (
    <Stack>
      <Grid container spacing={2} sx={{ overflowX: 'hidden', overflowY: 'hidden', width: '100%' }}>
        <Grid
          lg={timelineOpen ? 12 : !laptopSize ? 9 : isFeatureEnabled && laptopSmallSize ? 8 : 8.5}
          md={timelineOpen ? 12 : !laptopSize ? 9 : isFeatureEnabled && laptopSmallSize ? 8 : 8.5}
          xl={timelineOpen ? 12 : !laptopSize ? 9 : isFeatureEnabled && laptopSmallSize ? 8 : 8.5}
          sm={timelineOpen ? 12 : !laptopSize ? 9 : isFeatureEnabled && laptopSmallSize ? 8 : 8.5}
          sx={{ transition: 'all 0.3s ease-in-out', overflowX: 'hidden' }}
        >
          <Scrollbar
            sx={{
              maxHeight: 'calc(100vh - 132px)',
              minHeight: 'calc(100vh - 132px)',
              overflowX: 'hidden',
              overflowY: 'auto',
            }}
            autoHide={true}
          >
            <Stack gap={2}>
              {/* // --------------------------------------------- Custom Sections ------------------------------------------------ */}

              {isLoadingSummary ? (
                <Card>
                  <Accordion
                    expanded={false}
                    sx={{
                      borderRadius: '10px !important',
                    }}
                  >
                    <AccordionSummary
                      sx={{
                        height: isFeatureEnabled && laptopSize ? '104px' : '70px',
                        pr: 2,
                      }}
                    >
                      <Skeleton variant='rectangular' width='100%' height={40} />
                    </AccordionSummary>
                  </Accordion>
                </Card>
              ) : (
                <>
                  {assetSummary?.sections?.map((section: AssetSummarySection, sectionIndex: number) => (
                    <Card key={section.sectionId}>
                      <Accordion
                        expanded={expandedAssetSections[section.sectionId] === true}
                        sx={{
                          borderRadius: '10px !important',
                        }}
                      >
                        <AccordionSummary
                          aria-controls={`section-${section.sectionId}-content`}
                          id={`section-${section.sectionId}-header`}
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            height: isFeatureEnabled && laptopSize ? '104px' : '70px',
                            pr: 2,
                            cursor: 'default !important',
                          }}
                        >
                          <Stack direction={isFeatureEnabled && laptopSize ? 'column' : 'row'} sx={{ width: '100%' }}>
                            <Stack direction='row' justifyContent='space-between' alignItems='center' sx={{ width: '100%' }}>
                              <Stack direction='row' alignItems='center' gap={1}>
                                <IconButton
                                  onClick={() => {
                                    setExpandedAssetSections(prev => ({
                                      ...prev,
                                      [section.sectionId]: !prev[section.sectionId],
                                    }));
                                  }}
                                >
                                  <SvgIcon fontSize='small' sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}>
                                    <FontAwesomeIcon icon={expandedAssetSections[section.sectionId] === true ? faChevronUp : faChevronDown} />
                                  </SvgIcon>
                                </IconButton>
                                <Typography variant='h6'>{section.displayName || section.sectionName}</Typography>
                                {section.showPill && (
                                  <Chip label='Section' size='small' color='warning' variant='outlined' sx={{ fontSize: '0.875rem', height: '20px' }} />
                                )}
                              </Stack>
                              {sectionIndex === 0 && (
                                <Stack direction='row' gap={0} alignItems='center'>
                                  {dynamicStatusMenuItems.length > 0 ? (
                                    <CustomMenuButton
                                      buttonText={
                                        <>
                                          <Chip
                                            label={
                                              <Typography
                                                variant='caption'
                                                sx={{
                                                  color: theme.palette.mode === 'dark' ? 'inherit' : assetSummary?.statusColor,
                                                  fontSize: '16px',
                                                }}
                                              >
                                                {assetSummary?.currentStatusName}
                                              </Typography>
                                            }
                                            size='small'
                                            sx={{
                                              backgroundColor:
                                                theme.palette.mode === 'dark'
                                                  ? convertHexToRGBA(assetSummary?.statusColor || '#1269BA', 0.2)
                                                  : convertHexToRGBA(assetSummary?.statusColor || '#1269BA', 0.1),
                                            }}
                                          />
                                        </>
                                      }
                                      buttonVariant='text'
                                      endIcon={faChevronDown}
                                      menuItems={dynamicStatusMenuItems}
                                    />
                                  ) : (
                                    <Chip
                                      label={
                                        <Typography
                                          variant='caption'
                                          sx={{
                                            color: theme.palette.mode === 'dark' ? 'inherit' : assetSummary?.statusColor,
                                            fontSize: '16px',
                                          }}
                                        >
                                          {assetSummary?.currentStatusName}
                                        </Typography>
                                      }
                                      size='small'
                                      sx={{
                                        backgroundColor:
                                          theme.palette.mode === 'dark'
                                            ? convertHexToRGBA(assetSummary?.statusColor || '#1269BA', 0.2)
                                            : convertHexToRGBA(assetSummary?.statusColor || '#1269BA', 0.1),
                                      }}
                                    />
                                  )}
                                </Stack>
                              )}
                            </Stack>
                          </Stack>
                        </AccordionSummary>
                        <AccordionDetails>
                          <Stack direction='row' gap={3} sx={{ width: '100%' }}>
                            {/* Primary Image - Only show in first section */}
                            {sectionIndex === 0 && assetSummary?.primaryImageObjectName && (
                              <Box
                                sx={{
                                  width: '300px',
                                  height: '300px',
                                  borderRadius: '12px',
                                  overflow: 'hidden',
                                  flexShrink: 0,
                                  backgroundColor: 'grey.100',
                                }}
                              >
                                {isLoadingSummary ? (
                                  <Skeleton variant='rectangular' width='100%' height='100%' />
                                ) : (
                                  <img
                                    src={getProxyImageUrlFromParts(`/api/v1/storage/${assetSummary.primaryImageObjectName}`)}
                                    alt={assetSummary.partName || 'Asset image'}
                                    style={{
                                      width: '100%',
                                      height: '100%',
                                      objectFit: 'cover',
                                    }}
                                  />
                                )}
                              </Box>
                            )}
                            <Stack
                              sx={{
                                flex: 1,
                                display: 'grid',
                                gridTemplateColumns: isCompactView ? '11.66% 21.66% 11.66% 21.66% 11.66% 21.66%' : 'repeat(4, 1fr)',
                                '& .MuiStack-root': {
                                  '&:nth-of-type(2n)': {
                                    position: 'relative',
                                    '&::before': {
                                      content: '""',
                                      position: 'absolute',
                                      backgroundColor: 'white',
                                      width: '20px',
                                      height: 'calc(100% + 1px)',
                                      zIndex: 1,
                                      right: 0,
                                      top: 0,
                                    },

                                    '&::after': {
                                      content: '""',
                                      position: 'absolute',
                                      backgroundColor: theme.palette.divider,
                                      width: '1px',
                                      height: 'calc(100% + 1px)',
                                      zIndex: 1,
                                      right: '9px',
                                      top: 0,
                                    },
                                  },
                                  [isCompactView ? '&:nth-child(6n)' : '&:nth-child(4n)']: {
                                    '&::before': {
                                      display: 'none',
                                    },

                                    '&::after': {
                                      display: 'none',
                                    },
                                  },
                                  '&:last-child': {
                                    '&::after': {
                                      display: 'none',
                                    },
                                  },
                                },
                              }}
                            >
                              {section.fields?.map((field: AssetSummaryField, index: number) => {
                                const isDescription = field.displayName?.toLowerCase().includes('description');
                                const hasMediaFiles = field.mediaFiles && field.mediaFiles.length > 0;
                                const isImageField = field.dataTypeId === DataTypeEnum.Image; // Image data type
                                // Check if mediaFiles contain images (by mediaType or file extension)
                                const hasImageFiles =
                                  hasMediaFiles &&
                                  field.mediaFiles.some((file: any) => {
                                    if (file.mediaType && typeof file.mediaType === 'string' && file.mediaType.startsWith('image/')) {
                                      return true;
                                    }
                                    if (file.fileName) {
                                      const ext = file.fileName.split('.').pop()?.toLowerCase();
                                      return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(ext || '');
                                    }
                                    return false;
                                  });

                                // For dropdown fields (dataTypeId === 4), prioritize label from dropdownSelections
                                // Find the matching selection by value, otherwise use formattedValue or value
                                const displayValue = (() => {
                                  // For dropdown fields, find the matching selection and use its label
                                  if (field.dataTypeId === 4 && field.dropdownSelections && field.dropdownSelections.length > 0) {
                                    const fieldValue = field.value || field.formattedValue;
                                    const matchingSelection = field.dropdownSelections.find(
                                      (selection: any) => selection.value === fieldValue || selection.value === field.value
                                    );
                                    if (matchingSelection?.label) {
                                      return matchingSelection.label;
                                    }
                                    // If no match found, use the first selection's label as fallback
                                    return field.dropdownSelections[0]?.label || field.formattedValue || field.value || '-';
                                  }
                                  // For DateTime fields (dataTypeId === 8), parse and format with timezone handling
                                  if (field.dataTypeId === 8 && field.value) {
                                    try {
                                      const dateValue = new Date(field.value);
                                      // Check if date is valid
                                      if (!isNaN(dateValue.getTime())) {
                                        return formatLastModifiedDate(dateValue);
                                      }
                                    } catch (error) {
                                      console.error('Error parsing DateTime value:', error);
                                    }
                                    // Fallback to value if parsing fails
                                    return field.value || '-';
                                  }
                                  // For non-dropdown fields, use formattedValue if available, otherwise value
                                  return field.formattedValue !== null && field.formattedValue !== undefined ? field.formattedValue : field.value || '-';
                                })();
                                return (
                                  <React.Fragment key={field.fieldTemplateId || index}>
                                    <Stack p={1.5} sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
                                      <Typography variant='body2' color={'text.secondary'}>
                                        {field.displayName}
                                      </Typography>
                                    </Stack>
                                    <Stack
                                      p={1.5}
                                      direction='row'
                                      gap={1}
                                      alignItems={hasImageFiles ? 'flex-start' : 'center'}
                                      sx={{
                                        borderBottom: `1px solid ${theme.palette.divider}`,
                                        ...(isDescription && {
                                          gridColumn: isCompactView ? 'span 5' : 'span 3',
                                        }),
                                      }}
                                    >
                                      {hasImageFiles ? (
                                        <Stack direction='row' gap={1} flexWrap='wrap'>
                                          {field.mediaFiles
                                            .filter((file: any) => {
                                              if (file.mediaType && typeof file.mediaType === 'string' && file.mediaType.startsWith('image/')) {
                                                return true;
                                              }
                                              if (file.fileName) {
                                                const ext = file.fileName.split('.').pop()?.toLowerCase();
                                                return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg'].includes(ext || '');
                                              }
                                              return false;
                                            })
                                            .map((mediaFile, mediaIndex) => {
                                              const imageUrl = mediaFile.objectName
                                                ? getProxyImageUrlFromParts(`/api/v1/storage/${mediaFile.objectName}`)
                                                : mediaFile.fileUrl
                                                  ? getProxyImageUrlFromParts(mediaFile.fileUrl)
                                                  : '';
                                              return imageUrl ? (
                                                <Box
                                                  key={mediaFile.id || mediaIndex}
                                                  sx={{
                                                    width: '80px',
                                                    height: '80px',
                                                    borderRadius: '8px',
                                                    overflow: 'hidden',
                                                    flexShrink: 0,
                                                  }}
                                                >
                                                  <img
                                                    src={imageUrl}
                                                    alt={mediaFile.fileName || 'Image'}
                                                    style={{
                                                      width: '100%',
                                                      height: '100%',
                                                      objectFit: 'cover',
                                                    }}
                                                  />
                                                </Box>
                                              ) : null;
                                            })}
                                        </Stack>
                                      ) : (
                                        <EllipsisTooltip text={String(displayValue)}>
                                          <Typography
                                            variant='body2'
                                            sx={{
                                              fontWeight: 500,
                                              maxWidth: isDescription ? '100%' : '18ch',
                                              textOverflow: isDescription ? 'clip' : 'ellipsis',
                                              overflow: isDescription ? 'auto' : 'hidden',
                                              whiteSpace: isDescription ? 'wrap' : 'nowrap',
                                            }}
                                            color={'text.primary'}
                                          >
                                            {displayValue}
                                          </Typography>
                                        </EllipsisTooltip>
                                      )}
                                    </Stack>
                                  </React.Fragment>
                                );
                              })}
                            </Stack>
                          </Stack>
                        </AccordionDetails>
                      </Accordion>
                    </Card>
                  ))}
                </>
              )}

              {/* // --------------------------------------------- Maps View ------------------------------------------------ */}
              {/* Map View section hidden per AUG-317 */}
              {/* 
              <Card>
                <Accordion
                  expanded={isMapViewExpanded === true}
                  sx={{
                    borderRadius: '10px !important',
                  }}
                >
                  <AccordionSummary
                    aria-controls='panel1d-content'
                    id='panel1d-header'
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      height: '70px',
                      pr: 3,
                      cursor: 'default !important',
                    }}
                  >
                    <Stack direction='row' justifyContent='space-between' sx={{ width: '100%' }}>
                      <Stack direction='row' alignItems='center' gap={1}>
                        <IconButton
                          onClick={() => {
                            if (isMapViewExpanded === true) setIsMapViewExpanded(false);
                            else setIsMapViewExpanded(true);
                          }}
                        >
                          <SvgIcon fontSize='small' sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}>
                            <FontAwesomeIcon icon={isMapViewExpanded === true ? faChevronUp : faChevronDown} />
                          </SvgIcon>
                        </IconButton>
                        <Typography variant='h6'>Map</Typography>
                      </Stack>
                    </Stack>
                  </AccordionSummary>
                  <AccordionDetails sx={{ padding: '16px !important' }}>
                    <Box
                      sx={{
                        position: 'relative',
                        width: '100%',
                        height: '100%',
                        cursor: 'pointer',
                        overflow: 'hidden',
                      }}
                      onClick={handleClickMap}
                    >
                      {assetSummary?.location ? (
                        <iframe
                          src={
                            'https://www.google.com/maps/embed/v1/place?key=' +
                            googleMapConfig.apiKey +
                            '&zoom=13&q=' +
                            assetSummary?.location?.latitude +
                            ',' +
                            assetSummary?.location?.longitude
                          }
                          style={{
                            width: '100%',
                            height: '400px',
                            objectFit: 'cover',
                            display: 'block',
                          }}
                          loading='eager'
                          frameBorder='0'
                        />
                      ) : (
                        <Box
                          sx={{
                            width: '100%',
                            height: '400px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'grey.100',
                          }}
                        >
                          <Typography variant='body2' color='text.secondary'>
                            No location data available
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </AccordionDetails>
                </Accordion>
              </Card>
              */}

              {/* // --------------------------------------------- Linked Tickets ------------------------------------------------ */}
              {assetSummary?.allowTicketLinking && (
                <Card>
                  <Accordion
                    expanded={isLinkedTicketsExpanded === true}
                    sx={{
                      borderRadius: '10px !important',
                    }}
                  >
                    <AccordionSummary
                      aria-controls='panel1d-content'
                      id='panel1d-header'
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        height: '70px',
                        pr: 3,
                        cursor: 'default !important',
                      }}
                    >
                      <Stack direction='row' justifyContent='space-between' sx={{ width: '100%' }}>
                        <Stack direction='row' alignItems='center' gap={1}>
                          <IconButton
                            onClick={() => {
                              if (isLinkedTicketsExpanded === true) {
                                setIsLinkedTicketsExpanded(false);
                              } else {
                                setIsLinkedTicketsExpanded(true);
                              }
                            }}
                          >
                            <SvgIcon fontSize='small' sx={{ color: 'text.primary', cursor: 'pointer', width: '18px' }}>
                              <FontAwesomeIcon icon={isLinkedTicketsExpanded === true ? faChevronUp : faChevronDown} />
                            </SvgIcon>
                          </IconButton>
                          <Typography variant='h6'>Linked Tickets</Typography>
                          <Chip
                            label={
                              <Typography
                                variant='subtitle2'
                                sx={{
                                  color: theme.palette.mode === 'dark' ? 'inherit' : 'primary.main',
                                }}
                              >
                                {formatNumber(linkedTickets.length > 0 ? linkedTicketsTotalCount : assetSummary?.linkedTicketsCount || 0)}
                              </Typography>
                            }
                            size='small'
                            sx={{
                              backgroundColor: theme.palette.mode === 'dark' ? convertHexToRGBA('#6366F1', 0.3) : convertHexToRGBA('#6366F1', 0.2),
                            }}
                          />
                        </Stack>

                        <Stack direction='row' alignItems='center' gap={2}>
                          {isLinkedTicketsExpanded && (
                            <>
                              {rowTicketSelectionModel && assetSummary?.allowTicketLinking && (
                                <Button
                                  variant='text'
                                  color='inherit'
                                  disabled={isUnlinkingTickets}
                                  startIcon={
                                    <SvgIcon fontSize='small' sx={{ width: '16px' }}>
                                      <FontAwesomeIcon icon={faLinkSlash} />
                                    </SvgIcon>
                                  }
                                  onClick={async () => {
                                    const selectedLinkIds = selectedRows.filter(Boolean) as string[];
                                    if (selectedLinkIds.length > 0) {
                                      await handleUnlinkTickets(selectedLinkIds);
                                      setRowTicketSelectionModel(false);
                                      setSelectedRows([]);
                                    }
                                  }}
                                >
                                  {isUnlinkingTickets ? 'Unlinking...' : 'Unlink'}
                                </Button>
                              )}
                            </>
                          )}
                          {assetSummary?.allowTicketLinking && (
                            <Button
                              startIcon={
                                <SvgIcon fontSize='small' sx={{ width: '16px' }}>
                                  <FontAwesomeIcon icon={faPlus} />
                                </SvgIcon>
                              }
                              variant='outlined'
                              onClick={() => {
                                setOpenLink(true);
                                setLinkDrawerText('Link Tickets');
                                setDrawerColumn(ticketsDrawerColumns);
                                // Reset pagination when opening drawer
                                setTicketsDrawerPagination({ page: 0, pageSize: 100 });
                                setTicketsDrawerSortModel([{ field: 'createdAt', sort: 'desc' }]);
                                setTicketsDrawerSearchQuery('');
                              }}
                            >
                              Link Tickets
                            </Button>
                          )}
                        </Stack>
                      </Stack>
                    </AccordionSummary>
                    <AccordionDetails sx={{ padding: '0px !important' }}>
                      {isLoadingTickets ? (
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            minHeight: laptopSmallSize ? 'calc(100vh - 200px)' : 'calc(100vh - 380px)',
                            padding: 4,
                          }}
                        >
                          <CircularProgress />
                        </Box>
                      ) : (
                        <Box
                          sx={{
                            height: laptopSmallSize ? 'calc(100vh - 200px)' : 'calc(100vh - 380px)',
                            minHeight: laptopSmallSize ? 320 : 360,
                            overflowY: 'auto',
                            overflowX: 'hidden',
                          }}
                        >
                          <StyledDataGrid
                            rows={linkedTickets}
                            columns={linkedTicketsColumns}
                            sx={{
                              ...dataGridStylesListView,
                              height: '100%',
                              '& .MuiDataGrid-main': {
                                height: '100%',
                              },
                            }}
                            density={density}
                            onDensityChange={newDensity => setDensity(newDensity)}
                            pagination={true}
                            paginationMode='server'
                            rowCount={linkedTicketsPagination.totalCount}
                            pageSizeOptions={[25, 50, 100]}
                            paginationModel={{
                              page: linkedTicketsPagination.page - 1,
                              pageSize: linkedTicketsPagination.pageSize,
                            }}
                            onPaginationModelChange={model => {
                              fetchLinkedTickets(model.page + 1, model.pageSize);
                            }}
                            checkboxSelection
                            disableRowSelectionOnClick
                            disableAggregation
                            disableRowGrouping
                            disableVirtualization
                            getRowId={row => row.linkId}
                            onRowSelectionModelChange={(newRowSelectionModel: any) => {
                              if (newRowSelectionModel.length > 0) {
                                setRowTicketSelectionModel(true);
                                setSelectedRows(newRowSelectionModel);
                              } else {
                                setRowTicketSelectionModel(false);
                                setSelectedRows([]);
                              }
                            }}
                            rowSelectionModel={selectedRows}
                            slots={{
                              noRowsOverlay: () => (
                                <CustomNoRowsOverlay text='There are currently no linked tickets' description='Use Link Tickets to associate related tickets' />
                              ),
                            }}
                          />
                        </Box>
                      )}
                    </AccordionDetails>
                  </Accordion>
                </Card>
              )}
            </Stack>
          </Scrollbar>
        </Grid>
        <Grid
          sx={{
            transition: 'all 0.3s ease-in-out',
            padding: timelineOpen ? '0px' : '8px',
            overflow: timelineOpen ? 'hidden' : 'auto',
            overflowX: 'hidden',
          }}
          lg={timelineOpen ? 0 : !laptopSize ? 3 : isFeatureEnabled && laptopSmallSize ? 4 : 3.5}
          md={timelineOpen ? 0 : !laptopSize ? 3 : isFeatureEnabled && laptopSmallSize ? 4 : 3.5}
          xl={timelineOpen ? 0 : !laptopSize ? 3 : isFeatureEnabled && laptopSmallSize ? 4 : 3.5}
          sm={timelineOpen ? 0 : !laptopSize ? 3 : isFeatureEnabled && laptopSmallSize ? 4 : 3.5}
        >
          <Stack gap={2} sx={{ width: '100%' }}>
            {/* // --------------------------------------------- Timeline Card ------------------------------------------------ */}
            <Card sx={{ width: '100%', padding: '0px !important', height: isFeatureEnabled && laptopSize ? 'calc(100vh - 172px)' : 'calc(100vh - 138px)' }}>
              <Box
                mt={1}
                mx={1}
                px={1}
                sx={{
                  borderBottom: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Tabs
                  value={currentTab}
                  onChange={handleTabChange}
                  aria-label='tabs'
                  sx={{
                    '& .Mui-selected .MuiStack-root .MuiAvatar-root': {
                      backgroundColor: 'primary.main',
                      color: 'common.white',
                    },
                  }}
                >
                  <Tab
                    label='Timeline'
                    onClick={() => {
                      setCurrentTab(0);
                    }}
                  />
                </Tabs>
                <Tooltip title='Hide Timeline & Status'>
                  <IconButton onClick={() => setTimelineOpen(!timelineOpen)} sx={{ height: '32px' }}>
                    <SvgIcon sx={{ fontSize: '16px' }}>
                      <FontAwesomeIcon icon={faAngleRight} />
                    </SvgIcon>
                  </IconButton>
                </Tooltip>
              </Box>
              <CardContent sx={{ width: '100%', padding: '16px !important' }}>
                {currentTab === 0 && (
                  <>
                    <Stack
                      spacing={1}
                      sx={{ height: isFeatureEnabled && laptopSize ? 'calc(100vh - 240px)' : 'calc(100vh - 206px)', width: '100%' }}
                      justifyContent='flex-start'
                    >
                      {isLoadingSummary ? (
                        <>
                          {[1, 2, 3, 4].map(index => (
                            <Skeleton key={index} variant='rectangular' width='100%' height={60} sx={{ mb: 1 }} />
                          ))}
                        </>
                      ) : (
                        <>
                          {assetSummary?.timeline?.map((item, index) => (
                            <TimelineItem
                              item={item}
                              key={index}
                              timelineLength={assetSummary.timeline?.length || 0}
                              storedDateFormat={storedDateFormat}
                              storedTimeFormat={storedTimeFormat}
                            />
                          ))}
                        </>
                      )}
                    </Stack>
                  </>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
      <Stack className='floater-comments'>
        <IconButton
          aria-label='Comments'
          size='small'
          onClick={handleCommentsOpen}
          sx={{
            backgroundColor: theme => (theme.palette.mode === 'dark' ? 'primary.main' : 'primary.main'),
            color: 'common.white',
            '&:hover': {
              backgroundColor: theme => (theme.palette.mode === 'dark' ? 'primary.main' : 'primary.main'),
              color: 'common.white',
            },
          }}
        >
          <FontAwesomeIcon icon={faComment} />
        </IconButton>
      </Stack>

      <TimelineButton className={!timelineOpen ? 'hide' : ''} onClick={() => setTimelineOpen(!timelineOpen)}>
        <Typography variant='h6'>Timeline</Typography>
      </TimelineButton>

      <CustomDrawer
        isOpen={openComments}
        onClose={handleCommentsClose}
        title='Comments'
        subTitle='Comments'
        titleColor='text.primary'
        hideBackDrop={true}
        commentStyle={true}
        showSubTitle={false}
        selectableBackground={true}
        drawerWidth={'350px'}
        content={
          <Stack>
            <OutlinedInput
              sx={{
                width: '100%',
                maxWidth: '100%',
                minWidth: '285px',
              }}
              fullWidth
              inputProps={{ ref: queryRef, sx: { py: 1.375, ml: '4px' } }}
              placeholder='Search'
              startAdornment={
                <InputAdornment position='start'>
                  <FontAwesomeIcon icon={faMagnifyingGlass} color='palette.neutral[500]' />
                </InputAdornment>
              }
              endAdornment={
                <InputAdornment position='end'>
                  {searchTermComments && <FontAwesomeIcon icon={faXmark} style={{ cursor: 'pointer' }} onClick={clearSearchComments} />}
                </InputAdornment>
              }
              value={searchTermComments}
              onChange={handleSearchCommentsChange}
            />
            <Scrollbar
              sx={{
                maxHeight: 'calc(100vh - 256px)',
                overflowX: 'hidden',
                my: 2,
              }}
              autoHide={true}
            >
              <Stack spacing={2}>
                <Stack flexDirection='row' gap={1}>
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#FEE4E2',
                      }}
                    >
                      <Typography variant='caption'>MA</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack flexDirection='row' gap={1}>
                      <Typography variant='body2'>Matthew Anthony</Typography>
                      <Typography variant='caption' color='text.secondary'>
                        40 mins ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant='caption'>The fan unit is operational. All fans are running smoothly.</Typography>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack flexDirection='row' gap={1}>
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: 'rgba(75, 202, 160, 0.2)',
                      }}
                    >
                      <Typography variant='caption'>MC</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack flexDirection='row' gap={1}>
                      <Typography variant='body2'>Mark Cooper</Typography>
                      <Typography variant='caption' color='text.secondary'>
                        13 hours ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant='caption'>The fan unit is operational. All fans are running smoothly.</Typography>
                      <Link href='javascript:void(0);' variant='caption'>
                        1 reply
                      </Link>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack flexDirection='row' gap={1}>
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#CFF9FE',
                      }}
                    >
                      <Typography variant='caption'>SM</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack flexDirection='row' gap={1}>
                      <Typography variant='body2'>Simon Moore</Typography>
                      <Typography variant='caption' color='text.secondary'>
                        1 day ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant='caption'>
                        The fan unit is operational. All fans are running smoothly. Temperature and airflow are within normal operating parameters.
                      </Typography>
                      <Link href='javascript:void(0);' variant='caption'>
                        2 reply
                      </Link>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack flexDirection='row' gap={1}>
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#FEF0C7',
                      }}
                    >
                      <Typography variant='caption'>EW</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack flexDirection='row' gap={1}>
                      <Typography variant='body2'>Eva Wilson</Typography>
                      <Typography variant='caption' color='text.secondary'>
                        3 days ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant='caption'>The fan unit is operational. All fans are running smoothly.</Typography>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack flexDirection='row' gap={1}>
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#EBEEFE',
                      }}
                    >
                      <Typography variant='caption'>ZJ</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack flexDirection='row' gap={1}>
                      <Typography variant='body2'>Zoe Jackson</Typography>
                      <Typography variant='caption' color='text.secondary'>
                        3 days ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant='caption'>The fan unit is operational. All fans are running smoothly.</Typography>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack flexDirection='row' gap={1}>
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#FEE4E2',
                      }}
                    >
                      <Typography variant='caption'>DT</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack flexDirection='row' gap={1}>
                      <Typography variant='body2'>David Taylor</Typography>
                      <Typography variant='caption' color='text.secondary'>
                        5 days ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant='caption'>
                        The fan unit is operational. All fans are running smoothly. Temperature and airflow are within normal operating parameters.
                      </Typography>
                      <Link href='javascript:void(0);' variant='caption'>
                        2 reply
                      </Link>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack flexDirection='row' gap={1}>
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: 'rgba(75, 202, 160, 0.2)',
                      }}
                    >
                      <Typography variant='caption'>MC</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack flexDirection='row' gap={1}>
                      <Typography variant='body2'>Mark Cooper</Typography>
                      <Typography variant='caption' color='text.secondary'>
                        6 days ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant='caption'>The fan unit is operational. All fans are running smoothly.</Typography>
                    </Stack>
                  </Stack>
                </Stack>
                <Stack flexDirection='row' gap={1}>
                  <Stack>
                    <Avatar
                      sx={{
                        height: 28,
                        width: 28,
                        backgroundColor: '#CFF9FE',
                      }}
                    >
                      <Typography variant='caption'>SM</Typography>
                    </Avatar>
                  </Stack>
                  <Stack>
                    <Stack flexDirection='row' gap={1}>
                      <Typography variant='body2'>Simon Moore</Typography>
                      <Typography variant='caption' color='text.secondary'>
                        10 days ago
                      </Typography>
                    </Stack>
                    <Stack>
                      <Typography variant='caption'>
                        The fan unit is operational. All fans are running smoothly. Temperature and airflow are within normal operating parameters.
                      </Typography>
                      <Link href='javascript:void(0);' variant='caption'>
                        2 reply
                      </Link>
                    </Stack>
                  </Stack>
                </Stack>
              </Stack>
            </Scrollbar>
            <Stack flexDirection='row' gap={1} alignItems='center'>
              <Avatar
                sx={{
                  height: 28,
                  width: 28,
                  backgroundColor: '#CCFBEF',
                }}
              >
                <Typography variant='caption'>JB</Typography>
              </Avatar>
              <OutlinedInput
                value={searchCommentsInput}
                fullWidth
                inputProps={{ sx: { py: 1.375, ml: '4px' } }}
                placeholder='Reply'
                onChange={e => setSearchCommentsInput(e.target.value)}
                endAdornment={
                  <InputAdornment position='end'>
                    <Button
                      size='small'
                      variant='contained'
                      disabled={searchCommentsInput === ''}
                      sx={{
                        width: '32px',
                        height: '32px',
                        minWidth: '0',
                        borderRadius: '50%',
                      }}
                      color='primary'
                    >
                      <FontAwesomeIcon icon={faArrowUp} />
                    </Button>
                  </InputAdornment>
                }
              />
            </Stack>
          </Stack>
        }
      />

      <CustomDrawer
        isOpen={openLink}
        onClose={handleCloseDrawer}
        title={assetName}
        subTitle={linkDrawerText}
        contentPadding={0}
        drawerWidth={'50vw'}
        actionButton={
          <Stack direction='row' alignItems='center' gap={2}>
            <Button
              variant='text'
              color='inherit'
              onClick={() => {
                setOpenLink(false);
                clearSelectionClose();
              }}
            >
              Cancel
            </Button>
            <Button
              disabled={selectedDrawerRows?.length < 1 || isLinkingTickets}
              variant='contained'
              onClick={async () => {
                if (linkDrawerText === 'Link Tickets') {
                  // Get ticket IDs from selected rows (selectedDrawerRows contains ticket IDs from getRowId)
                  // The IDs are already strings, so we can use them directly
                  const ticketIds = selectedDrawerRows.filter(Boolean) as string[];

                  if (ticketIds.length > 0) {
                    await handleLinkTickets(ticketIds);
                    // Close drawer and clear selection after successful linking
                    clearSelectionClose();
                    setOpenLink(false);
                  } else {
                    showSnackbar('warning', 'Please select at least one ticket to link');
                  }
                } else {
                  clearSelectionClose();
                  setOpenLink(false);
                }
              }}
            >
              {isLinkingTickets ? 'Linking...' : 'Link'}
            </Button>
          </Stack>
        }
        content={
          <>
            {clearSelectionWarning && (
              <Stack
                direction='row'
                gap={2}
                justifyContent='space-between'
                alignItems='center'
                padding={2}
                margin={2}
                mb={0}
                sx={{
                  backgroundColor: theme => (theme.palette.mode === 'dark' ? 'error.dark' : 'error.light'),
                  borderRadius: 1.5,
                }}
              >
                <Stack>
                  <Typography variant='body1' color='text.primary'>
                    Are you sure you want to clear the selection?
                  </Typography>
                </Stack>
                <Stack direction='row' gap={2}>
                  <Button
                    onClick={() => {
                      setClearSelectionWarning(false);
                    }}
                    variant='text'
                    sx={{ color: 'inherit' }}
                    size='small'
                  >
                    No
                  </Button>
                  <Button
                    onClick={() => {
                      if (selectedRows.length > 1) {
                        showSnackbar('error', 'All link(s) have been cleared');
                      } else {
                        showSnackbar('error', 'Selected link has been cleared');
                      }
                      clearSelectionClose();
                    }}
                    variant='contained'
                    color='error'
                    size='small'
                  >
                    Clear
                  </Button>
                </Stack>
              </Stack>
            )}
            <div
              style={{
                height: clearSelectionWarning ? 'calc(100vh - 178px)' : 'calc(100vh - 94px)',
              }}
            >
              <StyledDataGrid
                columns={drawerColumn}
                rows={showAllRows ? ticketsDrawerData : ticketsDrawerData.filter(row => selectedDrawerRows.includes(String(row.id)))}
                sx={dataGridStylesListView}
                density={density}
                onDensityChange={newDensity => setDensity(newDensity)}
                pagination={true}
                paginationMode='server'
                rowCount={ticketsDrawerTotalCount}
                pageSizeOptions={[25, 50, 100]}
                paginationModel={ticketsDrawerPagination}
                onPaginationModelChange={(newModel: GridPaginationModel) => {
                  setTicketsDrawerPagination(newModel);
                }}
                sortingMode='server'
                sortModel={ticketsDrawerSortModel}
                onSortModelChange={(newSortModel: GridSortModel) => {
                  setTicketsDrawerSortModel(newSortModel);
                }}
                loading={isLoadingTicketsDrawer}
                checkboxSelection
                disableRowSelectionOnClick
                disableAggregation
                disableRowGrouping
                disableVirtualization
                getRowId={row => String(row.id)}
                slots={{
                  toolbar: CustomToolbar,
                  noRowsOverlay: CustomNoRowsOverlay,
                  noResultsOverlay: CustomNoResultOverlay,
                }}
                slotProps={{
                  panel: {
                    anchorEl: columnsButtonEl,
                    placement: 'bottom-end',
                  },
                  toolbar: {
                    setColumnsButtonEl,
                    loadingState: loading,
                    showCreateButton: false,
                    RowSelectionModel: rowDrawerSelectionModel,
                    onAllRowSelection: allRowDrawerSelection,
                    allRowSelectionText: (
                      <>
                        All <strong>{selectedDrawerRows?.length}</strong> tickets on this page are selected.
                      </>
                    ),
                    allRowSelectionButtonText: allRowSelectionButtonText,
                    allRowSelectionButtonVariant: 'text',
                    allRowSelectionButtonClick: () => {
                      if (clearAllRowSelection) {
                        clearAllRowSelectionButton();
                      } else {
                        // Select all tickets on current page
                        const allTicketIds = ticketsDrawerData.map(ticket => String(ticket.id));
                        setSelectedDrawerRows(allTicketIds);
                        setAllRowSelectionButtonText('Undo Selection');
                        setClearAllRowSelection(true);
                        setRowDrawerSelectionModel(true);
                        setAllRowDrawerSelection(true);
                      }
                    },
                    showTrashButton: false,
                    showEllipsisMenuButton: false,
                    showEllipsisButton: false,
                    showExportButton: false,
                    drawerViewToolbarPadding: false,
                    showColumnsButton: false,
                    showDensitySelector: false,
                    showCustomMenuButtonOnClick: rowDrawerSelectionModel, // Only show when rows are selected
                    showFilterButton: false, // Always show filter button
                    showSearchBar: true,
                    searchPlaceholder: 'Search',
                    enableRealTimeFiltering: false,
                    onSearchSubmit: handleSearchSubmitDebounced,
                    onClickCustomMenuButtonProps: {
                      buttonText: `${selectedDrawerRows?.length} Selected`,
                      endIcon: faAngleDown,
                      buttonColor: 'inherit',
                      buttonVariant: 'text',
                      menuItems: [
                        {
                          title: 'Show Selected',
                          onClick: handleShowSelected,
                        },
                        {
                          title: 'Show All',
                          onClick: handleShowAll,
                        },
                      ],
                    },
                    onSelectSingleButtonText: 'Clear Selection',
                    onSelectSingleButtonClick: clearSelectionOpen,
                    onSelectSingleButtonVariant: 'text',
                    onSelectSingleButtonColor: 'primary',
                  },
                  columnsPanel: {
                    sx: {
                      [`& .MuiDataGrid-columnsManagement > label:first-child`]: {
                        display: 'none',
                      },
                    },
                  },
                }}
                rowSelectionModel={selectedDrawerRows}
                onRowSelectionModelChange={(newRowSelectionModel: any) => {
                  // Convert all IDs to strings for consistency with getRowId
                  const stringIds = Array.isArray(newRowSelectionModel) ? newRowSelectionModel.map((id: any) => String(id)) : [];

                  // Update drawer-specific state immediately
                  setSelectedDrawerRows(stringIds);

                  if (stringIds.length === 0) {
                    setRowDrawerSelectionModel(false);
                    setAllRowDrawerSelection(false);
                  } else {
                    setRowDrawerSelectionModel(true);
                    // Check if all visible rows are selected
                    const visibleRowIds = ticketsDrawerData.map(row => String(row.id));
                    const allVisibleSelected = visibleRowIds.length > 0 && visibleRowIds.every(id => stringIds.includes(id));
                    setAllRowDrawerSelection(allVisibleSelected);
                  }
                }}
              />
            </div>
          </>
        }
      />

      <LinkedTicketsDetailsDrawer onClose={LinkedTicketsDetailsDialog.handleClose} open={LinkedTicketsDetailsDialog.open} />
    </Stack>
  );
};

export default Page;
