'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Avatar, Box, Card, CardContent, IconButton, MenuItem, Select, SelectChangeEvent, Stack, Tooltip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { GridColDef, GridDensity } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFloppyDisk, faXmark } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { SeverityPill } from 'src/components/severity-pill';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay, stringAvatar } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { useGridDensity } from '@/custom-hooks';
import { AvatarBackgroundColor, getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';

import {
  atlasContactsBorderlessSelectSx,
  atlasContactsCaptionSx,
  atlasContactsGridFillSx,
  atlasContactsPageGridStackSx,
  atlasContactsSelectMenuItemSx,
  atlasContactsTableCellSx,
  getAtlasContactsGridSx,
  getAtlasContactsOutlinePillSx,
  mergeExecutiveDataGridSlotProps,
  mergeExecutiveDataGridClasses,
} from '../contacts/atlas-contacts-theme';

type ReviewQueueContact = {
  id: number;
  name: string;
  email: string;
  company: string;
  lastSeen: string;
  suggestedCategory: string;
  suggestedConfidence: number;
  category: string;
};

const CATEGORY_OPTIONS = [
  'Deal Counterparties',
  'Technology & Platforms',
  'Legal Counsel',
  'Audit, Tax & Accounting',
  'Investors & Funds',
  'Banks & Lenders',
  'Financial Advisors',
  'DIH Internal',
];

const BASE_CONTACTS: Omit<ReviewQueueContact, 'id' | 'category'>[] = [
  {
    name: 'Khaled Rifai',
    email: 'krifai@yahoo.com',
    company: 'TASC Towers',
    lastSeen: '1d ago',
    suggestedCategory: 'Deal Counterparties',
    suggestedConfidence: 0.6,
  },
  {
    name: 'Tamemi House',
    email: 'tamemi@tamtemi.com',
    company: 'Atlassian',
    lastSeen: '2d ago',
    suggestedCategory: 'Technology & Platforms',
    suggestedConfidence: 0.4,
  },
  {
    name: 'Iré',
    email: 'ire@ire.com',
    company: '',
    lastSeen: '2d ago',
    suggestedCategory: 'Deal Counterparties',
    suggestedConfidence: 0.4,
  },
  {
    name: 'Nazanin Azimi',
    email: 'nazanin.azimi@bnpparibas.com',
    company: 'BNP Paribas',
    lastSeen: '2d ago',
    suggestedCategory: 'Investors & Funds',
    suggestedConfidence: 0.2,
  },
  {
    name: "Jim O'Dell",
    email: 'jim.odell@example.com',
    company: '',
    lastSeen: '2d ago',
    suggestedCategory: 'Technology & Platforms',
    suggestedConfidence: 0.2,
  },
  {
    name: 'Marjan Jozesh',
    email: 'marjan.jozesh@redis.com',
    company: 'Redis',
    lastSeen: '2d ago',
    suggestedCategory: 'Technology & Platforms',
    suggestedConfidence: 0.2,
  },
  {
    name: 'Haseeb Ali',
    email: 'haseeb.ali@dcbyte.com',
    company: 'DC Byte',
    lastSeen: '5d ago',
    suggestedCategory: 'Technology & Platforms',
    suggestedConfidence: 0.2,
  },
  {
    name: 'Faces',
    email: 'faces@foresightgroup.eu',
    company: 'Foresight Group',
    lastSeen: '5d ago',
    suggestedCategory: 'Technology & Platforms',
    suggestedConfidence: 0.4,
  },
  {
    name: 'Anusha Rao',
    email: 'anusha.rao@freshworks.com',
    company: 'Freshworks',
    lastSeen: '5d ago',
    suggestedCategory: 'Technology & Platforms',
    suggestedConfidence: 0.4,
  },
  {
    name: 'Moran',
    email: 'moran@alsf.org',
    company: 'African Legal Support Facility',
    lastSeen: '5d ago',
    suggestedCategory: 'Deal Counterparties',
    suggestedConfidence: 0.2,
  },
];

const REVIEW_QUEUE_TABLE_MIN_WIDTH = 960;

function buildSeedContacts(): ReviewQueueContact[] {
  return BASE_CONTACTS.map((base, idx) => ({
    ...base,
    id: idx + 1,
    category: base.suggestedCategory,
  }));
}

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [searchQuery, setSearchQuery] = useState('');
  const [contacts, setContacts] = useState<ReviewQueueContact[]>(() => buildSeedContacts());
  const [isBannerClosed, setIsBannerClosed] = useState<boolean | null>(null);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [, setFilterActive] = useState(false);

  const gridSx = useMemo(
    () =>
      getAtlasContactsGridSx(theme, {
        minWidth: REVIEW_QUEUE_TABLE_MIN_WIDTH,
      }),
    [theme]
  );

  useEffect(() => {
    setIsBannerClosed(localStorage.getItem('Banner') === 'true');
  }, []);

  const handleCloseBanner = useCallback(() => {
    setIsBannerClosed(true);
    localStorage.setItem('Banner', 'true');
  }, []);

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <Stack spacing={0.35} sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              ...dashboardSectionTitleSx,
              color: 'text.secondary',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.sectionLabel,
              letterSpacing: '0.08em',
              lineHeight: 1.3,
              textTransform: 'uppercase',
            }}
          >
            DIH Atlas
          </Typography>
          <Typography
            sx={{
              color: 'primary.main',
              fontFamily: DIH_FONT_FAMILY,
              fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.pageTitle,
              fontWeight: 700,
              letterSpacing: '-0.01em',
              lineHeight: 1.2,
            }}
          >
            Review Queue
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 720, mt: 0.35 }}>
            Uncategorised and low-confidence contacts — sampling the latest 200 contacts.
          </Typography>
        </Stack>
      );
    }
  }, [isMounted, setComponent]);

  const handleCategoryChange = useCallback((id: number, value: string) => {
    setContacts(prev => prev.map(contact => (contact.id === id ? { ...contact, category: value } : contact)));
  }, []);

  const handleSaveCategory = useCallback(
    (id: number) => {
      setContacts(prev => prev.filter(contact => contact.id !== id));
      showSnackbar('success', 'Category saved successfully.');
    },
    [showSnackbar]
  );

  useEffect(() => {
    setAvatarBackgroundColors(
      contacts.map((row, index) => ({
        id: row.id,
        color: getColorByIndex(index),
        lighterColor: getLighterColorByIndex(index),
      }))
    );
  }, [contacts]);

  const filteredContacts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return contacts;

    return contacts.filter(contact =>
      [contact.name, contact.email, contact.company, contact.suggestedCategory, contact.category].join(' ').toLowerCase().includes(query)
    );
  }, [contacts, searchQuery]);

  const pendingCount = contacts.length;
  const lowConfidenceCount = useMemo(() => contacts.filter(contact => contact.suggestedConfidence < 0.5).length, [contacts]);

  const columns = useMemo<GridColDef<ReviewQueueContact>[]>(
    () => [
      {
        field: 'name',
        headerName: 'CONTACT',
        flex: 1.3,
        minWidth: 220,
        sortable: false,
        display: 'flex',
        renderCell: params => {
          const row = params.row;
          const subtitle = [row.email, row.company].filter(Boolean).join(' | ');
          return (
            <Stack alignItems='center' direction='row' gap={1} sx={{ minWidth: 0 }}>
              <Avatar
                sx={{
                  width: 24,
                  height: 24,
                  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                  backgroundColor: avatarBackgroundColors.find(color => color.id === row.id)?.color || theme.palette.background.paper,
                }}
                {...stringAvatar(row.name)}
              />
              <Stack spacing={0} sx={{ minWidth: 0 }}>
                <Typography noWrap sx={{ ...atlasContactsTableCellSx, color: 'text.primary', fontWeight: 600 }}>
                  {row.name}
                </Typography>
                <Typography noWrap sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', letterSpacing: '0.02em', lineHeight: 1.2 }}>
                  {subtitle}
                </Typography>
              </Stack>
            </Stack>
          );
        },
      },
      {
        field: 'suggestedCategory',
        headerName: 'SUGGESTED',
        flex: 1,
        minWidth: 200,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <SeverityPill sx={getAtlasContactsOutlinePillSx(theme, theme.palette.warning.dark)}>
            {params.row.suggestedCategory} · {params.row.suggestedConfidence.toFixed(2)}
          </SeverityPill>
        ),
      },
      {
        field: 'lastSeen',
        headerName: 'LAST SEEN',
        flex: 0.7,
        minWidth: 120,
        sortable: false,
      },
      {
        field: 'category',
        headerName: 'SET CATEGORY',
        flex: 1,
        minWidth: 220,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Box sx={{ minWidth: 0, overflow: 'hidden', width: '100%' }}>
            <Select
              disableUnderline
              onChange={(event: SelectChangeEvent<string>) => handleCategoryChange(params.row.id, event.target.value)}
              renderValue={selected => (
                <Typography component='span' noWrap sx={{ ...atlasContactsTableCellSx, minWidth: 0 }}>
                  {selected as string}
                </Typography>
              )}
              size='small'
              sx={atlasContactsBorderlessSelectSx}
              value={params.row.category}
              variant='standard'
            >
              {CATEGORY_OPTIONS.map(option => (
                <MenuItem key={option} sx={{ ...atlasContactsSelectMenuItemSx }} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
          </Box>
        ),
      },
      {
        field: 'save',
        headerName: '',
        maxWidth: 60,
        flex: 0.02,
        sortable: false,
        filterable: false,
        hideable: false,
        disableColumnMenu: true,
        align: 'center',
        display: 'flex',
        renderCell: params => (
          <Tooltip title='Save'>
            <IconButton
              aria-label='Save'
              onClick={() => handleSaveCategory(params.row.id)}
              size='small'
              sx={{
                alignItems: 'center',
                color: 'text.secondary',
                display: 'flex',
                height: 32,
                justifyContent: 'center',
                width: 32,
                '& svg': { display: 'block', fontSize: 14 },
              }}
            >
              <FontAwesomeIcon icon={faFloppyDisk} />
            </IconButton>
          </Tooltip>
        ),
      },
    ],
    [avatarBackgroundColors, handleCategoryChange, handleSaveCategory, theme]
  );

  return (
    <DashboardPageShell search={false}>
      <Stack sx={atlasContactsPageGridStackSx}>
        {isBannerClosed === false ? (
          <Card sx={{ ...dashboardElevatedCardSx, borderLeft: '4px solid', borderLeftColor: 'warning.main', flexShrink: 0 }}>
            <CardContent
              sx={{
                alignItems: 'center',
                display: 'flex',
                justifyContent: 'space-between',
                gap: 1,
                px: 1.75,
                py: 1.25,
                '&:last-child': { pb: 1.25 },
              }}
            >
              <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary' }}>
                <Box component='span' sx={{ color: 'warning.dark', fontWeight: 700 }}>
                  Pending review:
                </Box>{' '}
                {pendingCount.toLocaleString()} contacts pending review. {lowConfidenceCount.toLocaleString()} low confidence.
              </Typography>
              <IconButton aria-label='Dismiss banner' onClick={handleCloseBanner} size='small' sx={{ color: 'text.secondary', flexShrink: 0 }}>
                <FontAwesomeIcon icon={faXmark} style={{ fontSize: 14 }} />
              </IconButton>
            </CardContent>
          </Card>
        ) : null}

        <Card
          sx={{
            ...dashboardElevatedCardSx,
            ...atlasContactsGridFillSx,
            overflow: 'hidden',
          }}
        >
          <Box sx={atlasContactsGridFillSx}>
            <StyledDataGrid
              columnHeaderHeight={36}
              columns={columns}
              density={density}
              disableAggregation
              disableRowGrouping
              disableRowSelectionOnClick
              getRowClassName={() => 'super-app-theme--active'}
              initialState={{
                pagination: {
                  paginationModel: {
                    pageSize: 25,
                  },
                },
                pinnedColumns: {
                  left: ['name'],
                },
              }}
              onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
              pageSizeOptions={[25, 50, 100]}
              pagination
              rowHeight={44}
              rows={filteredContacts}
              classes={mergeExecutiveDataGridClasses()}
              slotProps={mergeExecutiveDataGridSlotProps({
                panel: {
                  anchorEl: columnsButtonEl,
                  placement: 'bottom-end',
                },
                toolbar: {
                  setColumnsButtonEl,
                  setFilterActive,
                  loadingState: false,
                  showEllipsisButton: false,
                  showEllipsisMenuButton: false,
                  showCreateButton: false,
                  showFilterButton: false,
                  showCustomFilterButton: false,
                  showSearchBar: true,
                  searchPlaceholder: 'Search contacts...',
                  searchValue: searchQuery,
                  enableRealTimeFiltering: true,
                  onSearchSubmit: setSearchQuery,
                  showExportButton: true,
                  compactTypography: true,
                } as CustomToolbarProps,
              })}
              slots={{
                toolbar: CustomToolbar,
                noRowsOverlay: CustomNoRowsOverlay,
                noResultsOverlay: CustomNoResultOverlay,
              }}
              sx={gridSx}
            />
          </Box>
        </Card>
      </Stack>
    </DashboardPageShell>
  );
}
