'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Avatar, Box, Card, CardContent, IconButton, MenuItem, Select, SelectChangeEvent, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { GridColDef, GridDensity } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
} from 'src/components/dashboard/page-layout';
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
  mergeExecutiveDataGridSlotProps,
  mergeExecutiveDataGridClasses,
} from '../contacts/atlas-contacts-theme';

type UnassignedContact = {
  id: number;
  name: string;
  email: string;
  company: string;
  initials: string;
  lastSeen: string;
  owner: string;
};

const OWNER_OPTIONS = [
  'Unassigned',
  'Basit Malik',
  'Ghalia Homsi',
  'Iyad Mazhar',
  'Omar (Admin)',
  'Philippe Berard',
  'Raja Gedeon',
  'Tareq Mazhar',
  'Will Stocker',
];

const BASE_CONTACTS: Omit<UnassignedContact, 'id' | 'owner'>[] = [
  { name: 'Starcevic, Ivan', email: 'ivan.starcevic@iciti.com', company: 'Citigroup', initials: 'SI', lastSeen: '3mo ago' },
  { name: 'Afzahed@gmail.com', email: 'afzahed@gmail.com', company: '', initials: 'AF', lastSeen: '3mo ago' },
  { name: 'zuma.abu.dhabi', email: 'r-1qepkspvqb-k-c@message.severrooms.com', company: '', initials: 'ZA', lastSeen: '3mo ago' },
  { name: 'MWC Planning Team', email: 'response@calendar-response.jifmenow.com', company: '', initials: 'MP', lastSeen: '3mo ago' },
  { name: '2Checkout (now Verifone) / TeamImprover.Com', email: 'pay@2checkout.com', company: '', initials: '2I', lastSeen: '3mo ago' },
  { name: '2Checkout (now Verifone) Support', email: 'support@2checkout.com', company: '', initials: '2C', lastSeen: '3mo ago' },
  { name: "'ksolh@gulfcapital.com'", email: 'ksolh@gulfcapital.com', company: '', initials: 'K*', lastSeen: '3mo ago' },
  { name: 'Suntours - Zeyad Ghanem', email: 'holidays2@suntours.jo', company: 'Suntours', initials: 'S-', lastSeen: '3mo ago' },
  { name: 'tahir@getfieldforce.com', email: 'tahir@getfieldforce.com', company: 'GetFieldForce', initials: 'TA', lastSeen: '3mo ago' },
  { name: 'Baghded BOUALLEG', email: 'baghdad.boualleg@25hours-hotels.com', company: '25hours Hotels', initials: 'BB', lastSeen: '3mo ago' },
  { name: 'Sarfaraz ALI', email: 'sarfaraz.ali@25hours-hotels.com', company: '25hours Hotels', initials: 'SA', lastSeen: '3mo ago' },
  { name: 'Mohamed FARAMAWY', email: 'mohamed.faramawy@25hours-hotels.com', company: '25hours Hotels', initials: 'MF', lastSeen: '3mo ago' },
];

const UNASSIGNED_TABLE_MIN_WIDTH = 760;

function buildSeedContacts(totalRows: number): UnassignedContact[] {
  return Array.from({ length: totalRows }, (_, idx) => {
    const base = BASE_CONTACTS[idx % BASE_CONTACTS.length];
    return {
      ...base,
      id: idx + 1,
      owner: 'Unassigned',
    };
  });
}

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [searchQuery, setSearchQuery] = useState('');
  const [contacts, setContacts] = useState<UnassignedContact[]>(() => buildSeedContacts(72));
  const [isBannerClosed, setIsBannerClosed] = useState<boolean | null>(null);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [, setFilterActive] = useState(false);

  const gridSx = useMemo(
    () =>
      getAtlasContactsGridSx(theme, {
        minWidth: UNASSIGNED_TABLE_MIN_WIDTH,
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
            Unassigned
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 640, mt: 0.35 }}>
            Contacts without an assigned owner.
          </Typography>
        </Stack>
      );
    }
  }, [isMounted, setComponent]);

  const handleOwnerChange = useCallback(
    (id: number, value: string) => {
      setContacts(prev => prev.map(contact => (contact.id === id ? { ...contact, owner: value } : contact)));
      if (value !== 'Unassigned') {
        showSnackbar('success', 'Owner assigned successfully.');
      }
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

  const ownerAvatarColors = useMemo(() => Object.fromEntries(OWNER_OPTIONS.map((owner, index) => [owner, getColorByIndex(index)])), []);

  const filteredContacts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return contacts;

    return contacts.filter(contact => [contact.name, contact.email, contact.company, contact.owner].join(' ').toLowerCase().includes(query));
  }, [contacts, searchQuery]);

  const unassignedCount = useMemo(() => contacts.filter(contact => contact.owner === 'Unassigned').length, [contacts]);

  const columns = useMemo<GridColDef<UnassignedContact>[]>(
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
          const subtitle = row.company || row.email;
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
                <Typography
                  noWrap
                  sx={{
                    ...atlasContactsCaptionSx,
                    color: 'text.secondary',
                    letterSpacing: '0.02em',
                    lineHeight: 1.2,
                    textTransform: 'lowercase',
                  }}
                >
                  {subtitle}
                </Typography>
              </Stack>
            </Stack>
          );
        },
      },
      {
        field: 'lastSeen',
        headerName: 'LAST SEEN',
        flex: 1,
        minWidth: 170,
        sortable: false,
      },
      {
        field: 'owner',
        headerName: 'ASSIGN OWNER',
        flex: 1,
        minWidth: 160,
        sortable: false,
        display: 'flex',
        renderCell: params => {
          const owner = params.row.owner;
          return (
            <Box sx={{ minWidth: 0, overflow: 'hidden', width: '100%' }}>
              <Select
                disableUnderline
                onChange={(event: SelectChangeEvent<string>) => handleOwnerChange(params.row.id, event.target.value)}
                renderValue={selected => (
                  <Stack alignItems='center' direction='row' gap={1} sx={{ minWidth: 0, overflow: 'hidden', width: '100%' }}>
                    <Avatar
                      sx={{
                        width: 24,
                        height: 24,
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                        backgroundColor: ownerAvatarColors[selected as string] || theme.palette.background.paper,
                        flexShrink: 0,
                      }}
                      {...stringAvatar(selected as string)}
                    />
                    <Typography component='span' noWrap sx={{ ...atlasContactsTableCellSx, minWidth: 0 }}>
                      {selected}
                    </Typography>
                  </Stack>
                )}
                size='small'
                sx={atlasContactsBorderlessSelectSx}
                value={owner}
                variant='standard'
              >
                {OWNER_OPTIONS.map(option => (
                  <MenuItem key={option} sx={{ ...atlasContactsSelectMenuItemSx }} value={option}>
                    <Stack alignItems='center' direction='row' gap={1}>
                      <Avatar
                        sx={{
                          width: 24,
                          height: 24,
                          fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                          backgroundColor: ownerAvatarColors[option] || theme.palette.background.paper,
                        }}
                        {...stringAvatar(option)}
                      />
                      {option}
                    </Stack>
                  </MenuItem>
                ))}
              </Select>
            </Box>
          );
        },
      },
    ],
    [avatarBackgroundColors, handleOwnerChange, ownerAvatarColors, theme.palette.background.paper]
  );

  return (
    <DashboardPageShell search={false}>
      <Stack sx={atlasContactsPageGridStackSx}>
        {isBannerClosed === false ? (
          <Card sx={{ ...dashboardElevatedCardSx, borderLeft: '4px solid', borderLeftColor: 'info.main', flexShrink: 0 }}>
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
                <Box component='span' sx={{ color: 'primary.main', fontWeight: 700 }}>
                  Unassigned:
                </Box>{' '}
                {unassignedCount.toLocaleString()} contacts need owner assignment.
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
