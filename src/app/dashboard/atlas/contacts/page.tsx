'use client';

import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Alert, Avatar, Box, Button, Card, IconButton, MenuItem, Select, Snackbar, Stack, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { GridColDef, GridDensity, GridRenderCellParams, GridRowSelectionModel, GRID_CHECKBOX_SELECTION_COL_DEF } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faPhone, faTrashCan, faUserPlus } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay, convertHexToRGBA, stringAvatar } from 'src/custom-components/reusable-functions/functions';
import { AvatarBackgroundColor, getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import { dataGridStylesListView } from 'src/custom-components/custom-datagridpro/dataGridStyles';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import CustomDrawer from 'src/custom-components/custom-drawer/custom-drawer';
import { Scrollbar } from 'src/components/scrollbar';
import { useFilterPanel, useGridDensity } from '@/custom-hooks';
import AdvancedFiltersPanel, { FilterCategoryMapping, filterHeaderType } from 'src/custom-components/custom-filter-view/custom-filter-view';

type ContactRow = {
  id: number;
  name: string;
  category: string;
  lastSeen: string;
  owner: string;
  source: string;
  activeWithin: string;
  project: string;
  interactions: number;
};

type AppliedFilters = {
  category: string[];
  source: string[];
  owner: string[];
  activeWithin: string[];
  project: string[];
};

type ContactInteractionType = 'SENT' | 'RECEIVED' | "CC'D";

type ContactInteraction = {
  type: ContactInteractionType;
  subject: string;
  participants: string;
  date: string;
};

const TOTAL_CONTACTS = 3959;
const TAG_ACCENT_COLORS = ['#0B7EA4', '#D97706', '#B28900', '#8E44AD', '#B34E68', '#C0567A', '#0F766E', '#2563EB'];

const renderTagPill = (label: string, bg: string, color: string) => (
  <Box
    component='span'
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: 24,
      px: 1.5,
      borderRadius: '7px',
      bgcolor: bg,
      color,
      fontSize: '12px',
      fontWeight: 700,
      lineHeight: 1.2,
      whiteSpace: 'nowrap',
    }}
  >
    {label}
  </Box>
);

const renderProjectPill = (label: string, color: string) => (
  <Box
    component='span'
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: 24,
      px: 1.5,
      borderRadius: '7px',
      bgcolor: 'background.paper',
      border: `1px solid ${convertHexToRGBA(color, 32)}`,
      color,
      fontSize: '12px',
      fontWeight: 600,
      lineHeight: 1.2,
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
    }}
  >
    {label}
  </Box>
);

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

const formatDateTime = (d: Date) => {
  return d.toLocaleString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const formatShortDate = (value: string) => value.split(',')[0]?.trim() || value;

const drawerSectionLabelSx = {
  variant: 'subtitle2' as const,
  color: 'primary.main',
  fontWeight: 700,
  fontSize: '16px',
  textTransform: 'capitalize',
  display: 'block',
  mb: 1,
};

const drawerPanelSx = {
  bgcolor: 'background.paper',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 2,
  p: 2,
};

function DrawerSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Box>
      <Typography {...drawerSectionLabelSx}>{title}</Typography>
      <Box sx={drawerPanelSx}>{children}</Box>
    </Box>
  );
}

function getContactEmail(contact: ContactRow) {
  if (contact.name === 'Dan Ryan') return 'dan@digitalinfra.com';

  const slug = contact.name
    .toLowerCase()
    .replace(/[^a-z\s]/g, '')
    .trim()
    .split(/\s+/)[0];

  return `${slug}@${contact.project.toLowerCase().replace(/\s+/g, '')}.com`;
}

function getProfileCategory(contact: ContactRow) {
  if (contact.name === 'Dan Ryan') return 'DihInternalTeam';
  return contact.category.replace(/\s+/g, '');
}

function getCompanyFromContact(contact: ContactRow) {
  if (contact.name === 'Dan Ryan') return 'Digital Infra';
  return contact.project;
}

function getContactInteractions(contact: ContactRow): ContactInteraction[] {
  if (contact.name === 'Dan Ryan') {
    return [
      {
        type: 'SENT',
        subject: 'Lazard Transaction Announcement | Motivair Acquired by Schneider Electric',
        participants: 'Received: ghalia, iyad',
        date: 'Oct 18, 2024',
      },
      {
        type: 'SENT',
        subject: 'Re: France Offsite Meeting',
        participants: 'Received: iyad, tareq',
        date: 'Nov 18, 2022',
      },
      {
        type: "CC'D",
        subject: 'Re: Invicta LOI',
        participants: 'CC: omar, iyad',
        date: 'Oct 05, 2022',
      },
      {
        type: 'RECEIVED',
        subject: 'Re: NDA',
        participants: 'Received: omar',
        date: 'Aug 19, 2022',
      },
      {
        type: "CC'D",
        subject: 'RE: NDA',
        participants: 'CC: omar',
        date: 'Aug 19, 2022',
      },
    ];
  }

  const ownerSlug = contact.owner.split(' ')[0]?.toLowerCase() || 'team';
  return [
    {
      type: 'RECEIVED',
      subject: `Re: ${contact.project} update`,
      participants: `Received: ${ownerSlug}`,
      date: formatShortDate(contact.lastSeen),
    },
    {
      type: 'SENT',
      subject: `${contact.project} follow-up`,
      participants: `Received: ${ownerSlug}, ops`,
      date: formatShortDate(contact.lastSeen),
    },
    {
      type: "CC'D",
      subject: `Fwd: ${contact.category} thread`,
      participants: `CC: ${ownerSlug}`,
      date: formatShortDate(contact.lastSeen),
    },
  ];
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <Box>
      <Typography variant='caption' color='text.secondary' display='block' sx={{ fontSize: '12px', mb: 0.25 }}>
        {label}
      </Typography>
      <Typography variant='body2' fontWeight={700} sx={{ color: 'text.primary', lineHeight: 1.4 }}>
        {value}
      </Typography>
    </Box>
  );
}

function InteractionTypePill({ type }: { type: ContactInteractionType }) {
  return (
    <Box
      component='span'
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        height: 20,
        px: 0.75,
        borderRadius: 1,
        fontSize: '10px',
        fontWeight: 700,
        letterSpacing: 0.4,
        color: 'text.secondary',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        flexShrink: 0,
      }}
    >
      {type}
    </Box>
  );
}

function InteractionRow({ interaction }: { interaction: ContactInteraction }) {
  return (
    <Box
      sx={{
        py: 1.25,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 'none', pb: 0 },
      }}
    >
      <Stack direction='row' justifyContent='space-between' alignItems='flex-start' gap={1.5}>
        <Stack direction='row' spacing={1} alignItems='flex-start' sx={{ minWidth: 0, flex: 1 }}>
          <InteractionTypePill type={interaction.type} />
          <Box sx={{ minWidth: 0 }}>
            <Typography variant='body2' fontWeight={700} sx={{ lineHeight: 1.4 }}>
              {interaction.subject}
            </Typography>
            <Typography variant='caption' color='text.secondary' display='block' sx={{ mt: 0.25 }}>
              {interaction.participants}
            </Typography>
          </Box>
        </Stack>
        <Typography variant='caption' color='text.secondary' sx={{ whiteSpace: 'nowrap', flexShrink: 0, pt: 0.25 }}>
          {interaction.date}
        </Typography>
      </Stack>
    </Box>
  );
}

function buildFilterItems(values: string[]): filterHeaderType[] {
  const counts = values.reduce<Record<string, number>>((acc, val) => {
    acc[val] = (acc[val] ?? 0) + 1;
    return acc;
  }, {});

  return Object.entries(counts)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([label, count], idx) => ({
      id: idx + 1,
      label,
      count,
      checked: false,
    }));
}

export default function Page() {
  const theme = useTheme();
  const isMounted = useMounted();
  const { setComponent } = useUI<UiContextType>();
  const [density, setDensity] = useGridDensity();
  const {
    filterButtonEl,
    setFilterButtonEl,
    columnsButtonEl,
    setColumnsButtonEl,
    isFilterActive,
    setFilterActive,
    openAdvanceFilters,
    advancedFiltersPanelRef,
    onCustomFilterButtonClick,
    handleCloseAdvanceFilters,
    handleDockChange,
  } = useFilterPanel();
  const [rowSelectionModel, setRowSelectionModel] = useState(false);
  const [selectedRowIds, setSelectedRowIds] = useState<GridRowSelectionModel>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [showDeleteSnackbar, setShowDeleteSnackbar] = useState(false);
  const [deletedCount, setDeletedCount] = useState(0);
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [drawerContactId, setDrawerContactId] = useState<number | null>(null);

  const [categoryFilters, setCategoryFilters] = useState<filterHeaderType[]>([]);
  const [sourceFilters, setSourceFilters] = useState<filterHeaderType[]>([]);
  const [ownerFilters, setOwnerFilters] = useState<filterHeaderType[]>([]);
  const [activeWithinFilters, setActiveWithinFilters] = useState<filterHeaderType[]>([]);
  const [projectFilters, setProjectFilters] = useState<filterHeaderType[]>([]);

  const [initialCategoryFilters, setInitialCategoryFilters] = useState<filterHeaderType[]>([]);
  const [initialSourceFilters, setInitialSourceFilters] = useState<filterHeaderType[]>([]);
  const [initialOwnerFilters, setInitialOwnerFilters] = useState<filterHeaderType[]>([]);
  const [initialActiveWithinFilters, setInitialActiveWithinFilters] = useState<filterHeaderType[]>([]);
  const [initialProjectFilters, setInitialProjectFilters] = useState<filterHeaderType[]>([]);

  const [appliedFilters, setAppliedFilters] = useState<AppliedFilters>({
    category: [],
    source: [],
    owner: [],
    activeWithin: [],
    project: [],
  });

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <Stack>
              <Typography variant='h2'>Contacts</Typography>
            </Stack>
          }
        />
      );
    }
  }, [isMounted, setComponent]);

  const generatedContacts = useMemo<ContactRow[]>(() => {
    const baseContacts: Omit<ContactRow, 'id' | 'lastSeen' | 'interactions'>[] = [
      { name: 'Dan Ryan', category: 'Deal Counterparties', owner: 'Ghalia Homsi', source: 'Rule', activeWithin: 'Last 24h', project: 'MESEC' },
      { name: 'Dergacheva, Anastasia', category: 'Legal Counsel', owner: 'Tareq Mazhar', source: 'Exclusive', activeWithin: 'Last 7 days', project: 'TPL' },
      { name: 'Philippe Berard', category: 'Financial Advisors', owner: 'Iyad Mazhar', source: 'Note', activeWithin: 'Last 30 days', project: 'COPPER' },
      { name: 'Aya Khirfan', category: 'DIH Internal', owner: 'Omar (Admin)', source: 'VDR', activeWithin: 'Last 7 days', project: 'IKIGAI' },
      { name: 'Nick Withers', category: 'Technology & Platforms', owner: 'Basit Malik', source: 'Term Sheet', activeWithin: 'Any time', project: 'INORSA' },
      { name: 'Gus Atiyah', category: 'Banks & Lenders', owner: 'Philippe Berard', source: 'Payment', activeWithin: 'Last 24h', project: 'HEIRLOOM' },
      { name: 'Omar Said', category: 'Audit, Tax & Accounting', owner: 'Will Stocker', source: 'Rule', activeWithin: 'Any time', project: 'SUNFLOWER' },
      { name: 'Kinah Khoury', category: 'Legal Counsel', owner: 'Raja Gedeon', source: 'Exclusive', activeWithin: 'Last 30 days', project: 'GCC TELECOM' },
    ];

    return Array.from({ length: TOTAL_CONTACTS }, (_, idx) => {
      const base = baseContacts[idx % baseContacts.length];
      const daysAgo = idx % 64;
      const hoursAgo = idx % 19;
      const lastSeenDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000 - hoursAgo * 60 * 60 * 1000);
      const interactions = 40 + ((idx * 7) % 9000);
      return {
        id: idx + 1,
        name: base.name,
        category: base.category,
        lastSeen: formatDateTime(lastSeenDate),
        owner: base.owner,
        source: base.source,
        activeWithin: base.activeWithin,
        project: base.project,
        interactions,
      };
    });
  }, []);
  const [allContacts, setAllContacts] = useState<ContactRow[]>([]);

  useEffect(() => {
    setAllContacts(generatedContacts);
  }, [generatedContacts]);

  useEffect(() => {
    setAvatarBackgroundColors(
      allContacts.map((row, index) => ({
        id: row.id,
        color: getColorByIndex(index),
        lighterColor: getLighterColorByIndex(index),
      }))
    );
  }, [allContacts]);

  const ownerAvatarColors = useMemo(() => {
    const uniqueOwners = Array.from(new Set(allContacts.map(row => row.owner))).sort();
    return Object.fromEntries(uniqueOwners.map((owner, index) => [owner, getColorByIndex(index)]));
  }, [allContacts]);

  const sourceTagColors = useMemo(() => {
    const uniqueSources = Array.from(new Set(allContacts.map(row => row.source))).sort();
    return Object.fromEntries(
      uniqueSources.map((source, index) => {
        const accent = TAG_ACCENT_COLORS[index % TAG_ACCENT_COLORS.length];
        return [source, { bg: convertHexToRGBA(accent, 14), color: accent }];
      })
    ) as Record<string, { bg: string; color: string }>;
  }, [allContacts]);

  const projectTagColors = useMemo(() => {
    const uniqueProjects = Array.from(new Set(allContacts.map(row => row.project))).sort();
    return Object.fromEntries(uniqueProjects.map((project, index) => [project, TAG_ACCENT_COLORS[index % TAG_ACCENT_COLORS.length]])) as Record<string, string>;
  }, [allContacts]);

  useEffect(() => {
    const category = buildFilterItems(allContacts.map(row => row.category));
    const source = buildFilterItems(allContacts.map(row => row.source));
    const owner = buildFilterItems(allContacts.map(row => row.owner));
    const activeWithin = buildFilterItems(allContacts.map(row => row.activeWithin));
    const project = buildFilterItems(allContacts.map(row => row.project));

    setCategoryFilters(category);
    setSourceFilters(source);
    setOwnerFilters(owner);
    setActiveWithinFilters(activeWithin);
    setProjectFilters(project);

    setInitialCategoryFilters(category);
    setInitialSourceFilters(source);
    setInitialOwnerFilters(owner);
    setInitialActiveWithinFilters(activeWithin);
    setInitialProjectFilters(project);
  }, [allContacts]);

  const filteredContacts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return allContacts.filter(row => {
      const bySearch =
        query.length === 0 ||
        row.name.toLowerCase().includes(query) ||
        row.category.toLowerCase().includes(query) ||
        row.owner.toLowerCase().includes(query) ||
        row.source.toLowerCase().includes(query) ||
        row.project.toLowerCase().includes(query);

      const byCategory = appliedFilters.category.length === 0 || appliedFilters.category.includes(row.category);
      const bySource = appliedFilters.source.length === 0 || appliedFilters.source.includes(row.source);
      const byOwner = appliedFilters.owner.length === 0 || appliedFilters.owner.includes(row.owner);
      const byActive = appliedFilters.activeWithin.length === 0 || appliedFilters.activeWithin.includes(row.activeWithin);
      const byProject = appliedFilters.project.length === 0 || appliedFilters.project.includes(row.project);

      return bySearch && byCategory && bySource && byOwner && byActive && byProject;
    });
  }, [allContacts, appliedFilters, searchQuery]);

  const appliedFilterCount = useMemo(() => {
    return Object.values(appliedFilters).reduce((total, arr) => total + arr.length, 0);
  }, [appliedFilters]);

  const resetFilters = () => {
    setAppliedFilters({
      category: [],
      source: [],
      owner: [],
      activeWithin: [],
      project: [],
    });
    setCategoryFilters(initialCategoryFilters);
    setSourceFilters(initialSourceFilters);
    setOwnerFilters(initialOwnerFilters);
    setActiveWithinFilters(initialActiveWithinFilters);
    setProjectFilters(initialProjectFilters);
    if (advancedFiltersPanelRef.current) {
      advancedFiltersPanelRef.current.handleClearAll();
    }
  };

  const handleApplyFilters = (filters: Partial<AppliedFilters>) => {
    setAppliedFilters({
      category: filters.category ?? [],
      source: filters.source ?? [],
      owner: filters.owner ?? [],
      activeWithin: filters.activeWithin ?? [],
      project: filters.project ?? [],
    });
  };

  const categoryOptions = useMemo(() => ['Unassigned', ...Array.from(new Set(allContacts.map(row => row.category)))], [allContacts]);
  const ownerOptions = useMemo(() => ['Unassigned', ...Array.from(new Set(allContacts.map(row => row.owner)))], [allContacts]);

  const handleCategoryCellChange = useCallback((id: number, value: string) => {
    setAllContacts(prev => prev.map(row => (row.id === id ? { ...row, category: value } : row)));
  }, []);

  const handleOwnerCellChange = useCallback((id: number, value: string) => {
    setAllContacts(prev => prev.map(row => (row.id === id ? { ...row, owner: value } : row)));
  }, []);

  const handleOpenContactDrawer = useCallback((contactId: number) => {
    setDrawerContactId(contactId);
  }, []);

  const handleCloseContactDrawer = useCallback(() => {
    setDrawerContactId(null);
  }, []);

  const drawerContact = useMemo(() => allContacts.find(contact => contact.id === drawerContactId) ?? null, [allContacts, drawerContactId]);

  const drawerContactInteractions = useMemo(() => (drawerContact ? getContactInteractions(drawerContact) : []), [drawerContact]);

  const handleOpenDeleteDialog = useCallback(() => {
    setDeleteDialogOpen(true);
  }, []);

  const handleCloseDeleteDialog = useCallback(() => {
    setDeleteDialogOpen(false);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    const deletedIds = new Set(selectedRowIds as Array<string | number>);
    setDeletedCount(deletedIds.size);
    setAllContacts(prev => prev.filter(row => !deletedIds.has(row.id)));
    setSelectedRowIds([]);
    setRowSelectionModel(false);
    setDeleteDialogOpen(false);
    setShowDeleteSnackbar(true);
  }, [selectedRowIds]);

  const columns = useMemo<GridColDef<ContactRow>[]>(
    () => [
      {
        field: 'name',
        headerName: 'Contacts',
        flex: 1.3,
        minWidth: 220,
        sortable: false,
        display: 'flex',
        renderCell: params => {
          const row = params.row;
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
                <Typography
                  variant='body2'
                  noWrap
                  onClick={event => {
                    event.stopPropagation();
                    handleOpenContactDrawer(row.id);
                  }}
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  {row.name}
                </Typography>
                <Typography variant='caption' color='text.secondary' sx={{ textTransform: 'uppercase', letterSpacing: 0.3, lineHeight: 1.2 }} noWrap>
                  {row.project}
                </Typography>
              </Stack>
            </Stack>
          );
        },
      },
      {
        field: 'category',
        headerName: 'CATEGORY',
        flex: 1,
        minWidth: 170,
        sortable: false,
        display: 'flex',
        renderCell: params => (
          <Box sx={{ width: '100%', minWidth: 0, overflow: 'hidden' }}>
            <Select
              size='small'
              value={params.row.category}
              onChange={e => handleCategoryCellChange(params.row.id, e.target.value)}
              variant='standard'
              disableUnderline
              sx={borderlessSelectSx}
              renderValue={selected => (
                <Typography variant='body2' noWrap sx={{ minWidth: 0 }}>
                  {selected as string}
                </Typography>
              )}
            >
              {categoryOptions.map(option => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </Select>
          </Box>
        ),
      },
      { field: 'lastSeen', headerName: 'LAST SEEN', flex: 1, minWidth: 170, sortable: false },
      {
        field: 'owner',
        headerName: 'OWNER',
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
                onChange={e => handleOwnerCellChange(params.row.id, e.target.value)}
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
                {ownerOptions.map(option => (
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
      {
        field: 'project',
        headerName: 'PROJECTS',
        flex: 0.8,
        minWidth: 130,
        sortable: false,
        display: 'flex',
        renderCell: params => {
          const value = params.row.project;
          const color = projectTagColors[value] || '#005B71';
          return renderProjectPill(value, color);
        },
      },
      {
        field: 'source',
        headerName: 'TAGS',
        flex: 1,
        minWidth: 140,
        sortable: false,
        display: 'flex',
        renderCell: params => {
          const value = params.row.source;
          const colors = sourceTagColors[value] || { bg: '#F3F4F6', color: '#374151' };
          return renderTagPill(value, colors.bg, colors.color);
        },
      },
      { field: 'interactions', headerName: 'INTERACTIONS', type: 'number', flex: 0.55, minWidth: 130, sortable: false },
      {
        field: 'actions',
        headerName: 'QUICK ACTIONS',
        flex: 0.45,
        minWidth: 130,
        sortable: false,
        filterable: false,
        renderCell: (_params: GridRenderCellParams<ContactRow>) => {
          return (
            <Stack direction='row' alignItems='center' justifyContent='center' spacing={0.5} sx={{ width: '100%', height: '100%', minHeight: '100%' }}>
              <IconButton
                size='small'
                aria-label='email'
                sx={{
                  opacity: 0.9,
                  width: 24,
                  height: 24,
                  color: 'text.secondary',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  '& svg': { fontSize: '14px', display: 'block' },
                }}
              >
                <FontAwesomeIcon icon={faEnvelope} />
              </IconButton>
              <IconButton
                size='small'
                aria-label='call'
                sx={{
                  opacity: 0.9,
                  width: 24,
                  height: 24,
                  color: 'text.secondary',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  '& svg': { fontSize: '14px', display: 'block' },
                }}
              >
                <FontAwesomeIcon icon={faPhone} />
              </IconButton>
              <IconButton
                size='small'
                aria-label='add-contact'
                sx={{
                  opacity: 0.9,
                  width: 24,
                  height: 24,
                  color: 'text.secondary',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  '& svg': { fontSize: '14px', display: 'block' },
                }}
              >
                <FontAwesomeIcon icon={faUserPlus} />
              </IconButton>
            </Stack>
          );
        },
      },
    ],
    [
      avatarBackgroundColors,
      categoryOptions,
      handleCategoryCellChange,
      handleOpenContactDrawer,
      handleOwnerCellChange,
      ownerAvatarColors,
      ownerOptions,
      sourceTagColors,
      projectTagColors,
    ]
  );

  const filterCategories: FilterCategoryMapping[] = [
    { name: 'Category', items: categoryFilters, onChange: setCategoryFilters, isExpanded: true, fieldType: 'text' },
    { name: 'Tags', items: sourceFilters, onChange: setSourceFilters, isExpanded: true, fieldType: 'text' },
    { name: 'Owner', items: ownerFilters, onChange: setOwnerFilters, isExpanded: true, fieldType: 'text' },
    { name: 'Active Within', items: activeWithinFilters, onChange: setActiveWithinFilters, isExpanded: true, fieldType: 'text' },
    { name: 'Project', items: projectFilters, onChange: setProjectFilters, isExpanded: true, fieldType: 'text' },
  ];

  return (
    <>
      <Stack spacing={2.5} sx={{ px: { xs: 1.5, md: 2.5 }, py: 2 }}>
        <Box
          sx={{
            borderBottom: '1px solid',
            borderBottomColor: theme.palette.mode === 'dark' ? '#2D3748' : '#EFF0F2',
            mt: -2,
            mx: { xs: -1.5, md: -2.5 },
          }}
        />

        <Card sx={{ mt: 0.5 }}>
          <Box sx={{ height: 'calc(100dvh - 122px)', width: '100%' }}>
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
                  left: [GRID_CHECKBOX_SELECTION_COL_DEF.field, 'name'],
                },
              }}
              getRowClassName={() => 'super-app-theme--active'}
              pageSizeOptions={[25, 50, 100]}
              pagination
              checkboxSelection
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
                  anchorEl: isFilterActive ? filterButtonEl : columnsButtonEl,
                  ...(isFilterActive === false && {
                    placement: 'bottom-end',
                  }),
                },
                toolbar: {
                  setColumnsButtonEl,
                  setFilterButtonEl,
                  setFilterActive,
                  loadingState: false,
                  RowSelectionModel: rowSelectionModel,
                  onTrashButtonClick: handleOpenDeleteDialog,
                  showEllipsisButton: false,
                  showEllipsisMenuButton: false,
                  showCreateButton: false,
                  showFilterButton: false,
                  onCustomFilterButtonClick,
                  showCustomFilterButton: true,
                  appliedFilterCount,
                  resetFilters,
                  showSearchBar: true,
                  searchPlaceholder: 'Search',
                  searchValue: searchQuery,
                  enableRealTimeFiltering: true,
                  onSearchSubmit: setSearchQuery,
                  showExportButton: true,
                } as CustomToolbarProps,
              }}
              onRowSelectionModelChange={(selection: GridRowSelectionModel) => {
                setSelectedRowIds(selection);
                setRowSelectionModel(selection.length > 0);
              }}
            />
          </Box>
        </Card>
      </Stack>
      <CustomDialog
        isOpen={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        icon={faTrashCan}
        iconBackgroundColor='warning.main'
        title={`Delete Contact${selectedRowIds.length > 1 ? 's' : ''}`}
        content={`Are you sure you want to delete the selected contact${selectedRowIds.length > 1 ? 's' : ''}?`}
        button1Text='Cancel'
        Button1={() => {}}
        button3Text='Delete'
        Button3={handleConfirmDelete}
      />
      <Snackbar
        open={showDeleteSnackbar}
        autoHideDuration={2500}
        onClose={() => setShowDeleteSnackbar(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      >
        <Alert onClose={() => setShowDeleteSnackbar(false)} severity='success' variant='filled' sx={{ width: '100%' }}>
          {deletedCount} contact{deletedCount === 1 ? '' : 's'} deleted successfully.
        </Alert>
      </Snackbar>
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        appliedFilters={appliedFilters}
      />

      <CustomDrawer
        isOpen={Boolean(drawerContact)}
        onClose={handleCloseContactDrawer}
        title='Contacts'
        subTitle={drawerContact?.name ?? ''}
        drawerWidth={1000}
        contentPadding={0}
        actionButton={
          <Button onClick={handleCloseContactDrawer} variant='text' sx={{ color: 'inherit' }}>
            Cancel
          </Button>
        }
        content={
          drawerContact ? (
            <Scrollbar sx={{ maxHeight: 'calc(100dvh - 80px)' }}>
              <Stack spacing={3} sx={{ px: 3, py: 2.5 }}>
                <Box
                  sx={{
                    gap: 2,
                    alignItems: 'start',
                  }}
                >
                  <Stack spacing={2}>
                    <DrawerSection title='Profile'>
                      <Stack spacing={2}>
                        <DetailField label='Name' value={drawerContact.name} />
                        <DetailField label='Email' value={getContactEmail(drawerContact)} />
                        <DetailField label='Category' value={getProfileCategory(drawerContact)} />
                        <DetailField label='Owner' value={drawerContact.owner === 'Unassigned' ? 'No owner' : drawerContact.owner} />
                      </Stack>
                    </DrawerSection>

                    <DrawerSection title='Recent Interactions'>
                      {drawerContactInteractions.slice(0, 3).map(interaction => (
                        <InteractionRow key={`${interaction.type}-${interaction.subject}`} interaction={interaction} />
                      ))}
                    </DrawerSection>
                    <DrawerSection title='Identity'>
                      <Stack spacing={2}>
                        <DetailField label='Domain' value={getContactEmail(drawerContact).split('@')[1] ?? '—'} />
                        <DetailField label='Company' value={getCompanyFromContact(drawerContact)} />
                        <DetailField label='Role' value='—' />
                        <DetailField label='Shared inbox' value='Yes' />
                        <DetailField label='Freemail' value='No' />
                      </Stack>
                    </DrawerSection>

                    <DrawerSection title='Categorisation'>
                      <Stack spacing={2}>
                        <DetailField label='Source' value={drawerContact.source} />
                        <DetailField label='Confidence' value={drawerContact.source === 'Rule' ? '1.00' : '0.85'} />
                        <DetailField label='Classified at' value={formatShortDate(drawerContact.lastSeen)} />
                      </Stack>
                    </DrawerSection>

                    <DrawerSection title='Ownership'>
                      <DetailField label='Source' value={drawerContact.owner === 'Unassigned' ? 'Unassigned' : drawerContact.owner} />
                    </DrawerSection>

                    <DrawerSection title='Activity'>
                      <Stack spacing={2}>
                        <DetailField
                          label='First seen'
                          value={new Date(Date.now() - drawerContact.id * 86400000).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        />
                        <DetailField label='Last seen' value={formatShortDate(drawerContact.lastSeen)} />
                        <DetailField label='Interactions' value={drawerContact.interactions.toLocaleString()} />
                      </Stack>
                    </DrawerSection>
                  </Stack>
                </Box>

                {drawerContactInteractions.length > 3 && (
                  <DrawerSection title='More Interactions'>
                    {drawerContactInteractions.slice(3).map(interaction => (
                      <InteractionRow key={`${interaction.type}-${interaction.subject}-more`} interaction={interaction} />
                    ))}
                  </DrawerSection>
                )}
              </Stack>
            </Scrollbar>
          ) : null
        }
      />
    </>
  );
}
