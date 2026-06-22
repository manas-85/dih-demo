'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Avatar, Box, Card, MenuItem, Select, SelectChangeEvent, Snackbar, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { GridColDef, GridDensity } from '@mui/x-data-grid-premium';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay, stringAvatar } from 'src/custom-components/reusable-functions/functions';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import { useGridDensity } from '@/custom-hooks';
import BannerComponent from 'src/components/bannercomponent/banner-component';
import { AvatarBackgroundColor, getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';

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

const borderlessSelectSx = {
  width: '100%',
  minWidth: 0,
  maxWidth: '100%',
  '& .MuiSelect-select': {
    display: 'block',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    py: 0.5,
    pl: 0,
    pr: '28px !important',
    minWidth: 0,
  },
  '& .MuiSelect-icon': {
    right: 0,
    color: 'text.secondary',
  },
  '&:before, &:after': {
    display: 'none',
  },
};

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [searchQuery, setSearchQuery] = useState('');
  const [contacts, setContacts] = useState<UnassignedContact[]>(() => buildSeedContacts(72));
  const [showAssignSnackbar, setShowAssignSnackbar] = useState(false);
  const [isBannerClosed, setIsBannerClosed] = useState<boolean | null>(null);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [, setFilterActive] = useState(false);

  useEffect(() => {
    setIsBannerClosed(localStorage.getItem('Banner') === 'true');
  }, []);

  const handleBannerStateChange = (closed: boolean) => {
    setIsBannerClosed(closed);
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <Stack>
              <Typography variant='overline' color='text.secondary'>
                DIH ATLAS Dashboard
              </Typography>
              <Typography variant='h2'>Unassigned</Typography>
            </Stack>
          }
          showProjectInfo
          subTitle='Contacts without an assigned owner.'
        />
      );
    }
  }, [isMounted, setComponent]);

  const handleOwnerChange = useCallback((id: number, value: string) => {
    setContacts(prev => prev.map(contact => (contact.id === id ? { ...contact, owner: value } : contact)));
    if (value !== 'Unassigned') {
      setShowAssignSnackbar(true);
    }
  }, []);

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
            <Stack direction='row' gap={1} alignItems='center' sx={{ minWidth: 0 }}>
              <Avatar
                sx={{
                  width: '25px',
                  height: '25px',
                  fontSize: '12px',
                  backgroundColor: avatarBackgroundColors.find(color => color.id === row.id)?.color || '#FFFFFF',
                }}
                {...stringAvatar(row.name)}
              />
              <Stack spacing={0} sx={{ minWidth: 0 }}>
                <Typography variant='body2' noWrap>
                  {row.name}
                </Typography>
                <Typography variant='caption' color='text.secondary' sx={{ textTransform: 'lowercase', letterSpacing: 0.3, lineHeight: 1.2 }} noWrap>
                  {subtitle}
                </Typography>
              </Stack>
            </Stack>
          );
        },
      },
      { field: 'lastSeen', headerName: 'LAST SEEN', flex: 1, minWidth: 170, sortable: false },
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
            <Box sx={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
              <Select
                size='small'
                value={owner}
                onChange={(event: SelectChangeEvent<string>) => handleOwnerChange(params.row.id, event.target.value)}
                variant='standard'
                disableUnderline
                renderValue={selected => (
                  <Stack direction='row' gap={1} alignItems='center' sx={{ minWidth: 0, width: '100%', overflow: 'hidden' }}>
                    <Avatar
                      sx={{
                        width: '25px',
                        height: '25px',
                        fontSize: '12px',
                        flexShrink: 0,
                        backgroundColor: ownerAvatarColors[selected as string] || '#FFFFFF',
                      }}
                      {...stringAvatar(selected as string)}
                    />
                    <Typography variant='body2' component='span' noWrap sx={{ minWidth: 0 }}>
                      {selected}
                    </Typography>
                  </Stack>
                )}
                sx={borderlessSelectSx}
              >
                {OWNER_OPTIONS.map(option => (
                  <MenuItem key={option} value={option}>
                    <Stack direction='row' gap={1} alignItems='center'>
                      <Avatar
                        sx={{
                          width: '25px',
                          height: '25px',
                          fontSize: '12px',
                          backgroundColor: ownerAvatarColors[option] || '#FFFFFF',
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
    [avatarBackgroundColors, handleOwnerChange, ownerAvatarColors]
  );

  return (
    <Stack spacing={2.5} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
      <Box
        sx={{
          borderBottom: '1px solid',
          borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
          mt: -2,
          mx: { xs: -1.5, md: -2.5 },
        }}
      />

      {isBannerClosed === false && (
        <Box
          sx={{
            flexShrink: 0,
            my: 2,
            '& .MuiStack-root': {
              marginBottom: '0 !important',
            },
          }}
        >
          <BannerComponent
            isButtonsVisible={false}
            title='Unassigned'
            bannerText={`${unassignedCount.toLocaleString()} contacts need owner assignment.`}
            bannerBorderColor='info.main'
            onBannerStateChange={handleBannerStateChange}
          />
        </Box>
      )}

      <Card
        sx={{
          flex: 1,
          minHeight: 0,
          mt: isBannerClosed ? 0.5 : 0,
          borderRadius: 2,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <Box sx={{ height: isBannerClosed ? 'calc(100dvh - 142px)' : 'calc(100dvh - 246px)', width: '100%' }}>
          <StyledDataGrid
            rows={filteredContacts}
            columns={columns}
            density={density}
            onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
            sx={{
              ...dataGridStylesListView,
            }}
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
            getRowClassName={() => 'super-app-theme--active'}
            pageSizeOptions={[25, 50, 100]}
            pagination
            disableRowSelectionOnClick
            disableAggregation
            disableRowGrouping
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
                setFilterActive,
                loadingState: false,
                showEllipsisButton: false,
                showEllipsisMenuButton: false,
                showCreateButton: false,
                showFilterButton: false,
                showCustomFilterButton: false,
                showSearchBar: true,
                searchPlaceholder: 'Search',
                searchValue: searchQuery,
                enableRealTimeFiltering: true,
                onSearchSubmit: setSearchQuery,
                showExportButton: true,
              } as CustomToolbarProps,
            }}
          />
        </Box>
      </Card>

      <Snackbar
        open={showAssignSnackbar}
        autoHideDuration={2200}
        onClose={() => setShowAssignSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert onClose={() => setShowAssignSnackbar(false)} severity='success' variant='filled' sx={{ width: '100%' }}>
          Owner assigned successfully.
        </Alert>
      </Snackbar>
    </Stack>
  );
}
