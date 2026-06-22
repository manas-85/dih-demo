'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Avatar, Box, Card, IconButton, MenuItem, Select, SelectChangeEvent, Snackbar, Stack, Tooltip, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { GridColDef, GridDensity } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFloppyDisk } from '@fortawesome/pro-light-svg-icons';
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

function buildSeedContacts(): ReviewQueueContact[] {
  return BASE_CONTACTS.map((base, idx) => ({
    ...base,
    id: idx + 1,
    category: base.suggestedCategory,
  }));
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

const renderSuggestedPill = (category: string, confidence: number) => (
  <Box
    component='span'
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      height: 28,
      px: 1.5,
      borderRadius: '7px',
      bgcolor: 'background.paper',
      border: '1px solid',
      borderColor: 'warning.main',
      color: 'warning.dark',
      fontSize: '12px',
      fontWeight: 600,
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
    }}
  >
    {category} · {confidence.toFixed(2)}
  </Box>
);

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const [searchQuery, setSearchQuery] = useState('');
  const [contacts, setContacts] = useState<ReviewQueueContact[]>(() => buildSeedContacts());
  const [showSaveSnackbar, setShowSaveSnackbar] = useState(false);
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
              <Typography variant='h2'>Review queue</Typography>
            </Stack>
          }
          showProjectInfo
          subTitle='Uncategorised and low-confidence contacts — sampling the latest 200 contacts'
        />
      );
    }
  }, [isMounted, setComponent]);

  const handleCategoryChange = useCallback((id: number, value: string) => {
    setContacts(prev => prev.map(contact => (contact.id === id ? { ...contact, category: value } : contact)));
  }, []);

  const handleSaveCategory = useCallback((id: number) => {
    setContacts(prev => prev.filter(contact => contact.id !== id));
    setShowSaveSnackbar(true);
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
                <Typography variant='caption' color='text.secondary' sx={{ letterSpacing: 0.3, lineHeight: 1.2 }} noWrap>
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
        renderCell: params => renderSuggestedPill(params.row.suggestedCategory, params.row.suggestedConfidence),
      },
      { field: 'lastSeen', headerName: 'LAST SEEN', flex: 0.7, minWidth: 120, sortable: false },
      {
        field: 'category',
        headerName: 'SET CATEGORY',
        flex: 1,
        minWidth: 220,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Box sx={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
            <Select
              size='small'
              value={params.row.category}
              onChange={(event: SelectChangeEvent<string>) => handleCategoryChange(params.row.id, event.target.value)}
              variant='standard'
              disableUnderline
              sx={borderlessSelectSx}
              renderValue={selected => (
                <Typography variant='body2' noWrap sx={{ minWidth: 0 }}>
                  {selected as string}
                </Typography>
              )}
            >
              {CATEGORY_OPTIONS.map(option => (
                <MenuItem key={option} value={option}>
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
        //cellClassName: 'option-cell',
        display: 'flex',
        renderCell: params => (
          <Tooltip title='Save'>
            <IconButton
              size='small'
              aria-label='Save'
              onClick={() => handleSaveCategory(params.row.id)}
              sx={{
                opacity: 0.9,
                width: 34,
                height: 34,
                color: 'text.secondary',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                '& svg': { fontSize: '16px', display: 'block' },
              }}
            >
              <FontAwesomeIcon icon={faFloppyDisk} />
            </IconButton>
          </Tooltip>
        ),
      },
    ],
    [avatarBackgroundColors, handleCategoryChange, handleSaveCategory]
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
            title='Pending review'
            bannerText={`${pendingCount.toLocaleString()} contacts pending review. ${lowConfidenceCount.toLocaleString()} low confidence.`}
            bannerBorderColor='warning.main'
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
        <Box sx={{ height: isBannerClosed ? 'calc(100dvh - 148px)' : 'calc(100dvh - 252px)', width: '100%' }}>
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
        open={showSaveSnackbar}
        autoHideDuration={2200}
        onClose={() => setShowSaveSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert onClose={() => setShowSaveSnackbar(false)} severity='success' variant='filled' sx={{ width: '100%' }}>
          Category saved successfully.
        </Alert>
      </Snackbar>
    </Stack>
  );
}
