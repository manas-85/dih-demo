'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Avatar, Box, Card, IconButton, ListItemText, Menu, MenuItem, Select, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';
import { GridColDef, GridDensity, GridRenderCellParams, GridRowClassNameParams, GridRowSelectionModel, GRID_CHECKBOX_SELECTION_COL_DEF } from '@mui/x-data-grid-premium';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisStrokeVertical, faTrashCan } from '@fortawesome/pro-light-svg-icons';
import { useMounted } from 'src/lib/hooks/use-mounted';
import { useUI } from 'src/lib/hooks/use-ui';
import { UiContextType } from 'src/providers/ui';
import {
  DashboardPageShell,
  EXECUTIVE_DASHBOARD_TYPOGRAPHY,
  dashboardElevatedCardSx,
  dashboardSectionTitleSx,
} from 'src/components/dashboard/page-layout';
import { StyledDataGrid, CustomNoResultOverlay, CustomNoRowsOverlay, convertHexToRGBA, stringAvatar } from 'src/custom-components/reusable-functions/functions';
import { AvatarBackgroundColor, getColorByIndex, getLighterColorByIndex } from 'src/custom-components/avatar-background-color/avatarBgColor';
import { CustomToolbar } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import type { CustomToolbarProps } from 'src/custom-components/custom-datagridpro/custom-toolbar/custom-toolbar';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { SeverityPill } from 'src/components/severity-pill';
import { useFilterPanel, useGridDensity } from '@/custom-hooks';
import { useChartColors } from '@/lib/hooks/use-chart-colors';
import AdvancedFiltersPanel, { FilterCategoryMapping, filterHeaderType } from 'src/custom-components/custom-filter-view/custom-filter-view';
import { DIH_FONT_FAMILY } from '@/theme/dih/tokens';
import { paths } from '@/paths';
import {
  atlasContactsBorderlessSelectSx,
  atlasContactsCaptionSx,
  atlasContactsSelectMenuItemSx,
  atlasContactsTableCellSx,
  getAtlasContactsAccentPillSx,
  getAtlasContactsGridSx,
  getAtlasContactsOutlinePillSx,
  atlasContactsGridContainerSx,
  mergeExecutiveDataGridSlotProps,
  mergeExecutiveDataGridClasses,
} from './atlas-contacts-theme';
import {
  buildGeneratedContacts,
  type ContactRow,
} from './contact-data';

type AppliedFilters = {
  category: string[];
  source: string[];
  owner: string[];
  activeWithin: string[];
  project: string[];
};

const renderAccentPill = (label: string, accentColor: string) => (
  <SeverityPill sx={theme => getAtlasContactsAccentPillSx(theme, accentColor)}>{label}</SeverityPill>
);

const renderOutlinePill = (label: string, accentColor: string) => (
  <SeverityPill sx={theme => getAtlasContactsOutlinePillSx(theme, accentColor)}>{label}</SeverityPill>
);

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
  const tagAccentColors = useChartColors(8);
  const router = useRouter();
  const isMounted = useMounted();
  const { setComponent, showSnackbar } = useUI<UiContextType>();
  const gridSx = useMemo(
    () =>
      getAtlasContactsGridSx(theme, {
        '& .MuiDataGrid-row.option-menu-open .option-cell .MuiIconButton-root': {
          opacity: 1,
        },
        '& .MuiDataGrid-row.option-menu-open': {
          bgcolor: (muiTheme: Theme) => alpha(muiTheme.palette.primary.main, muiTheme.palette.mode === 'dark' ? 0.12 : 0.06),
        },
      }),
    [theme]
  );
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
  const [avatarBackgroundColors, setAvatarBackgroundColors] = useState<AvatarBackgroundColor[]>([]);
  const [rowActionsAnchor, setRowActionsAnchor] = useState<null | HTMLElement>(null);
  const [rowActionRowId, setRowActionRowId] = useState<number | null>(null);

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

  const generatedContacts = useMemo(() => buildGeneratedContacts(), []);
  const [allContacts, setAllContacts] = useState<ContactRow[]>([]);

  useEffect(() => {
    setAllContacts(generatedContacts);
  }, [generatedContacts]);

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
            Contacts
          </Typography>
          <Typography sx={{ ...atlasContactsCaptionSx, color: 'text.secondary', lineHeight: 1.5, maxWidth: 640, mt: 0.35 }}>
            Search, filter, and manage contacts across projects, categories, and owners.
          </Typography>
        </Stack>
      );
    }
  }, [isMounted, setComponent]);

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
        const accent = tagAccentColors[index % tagAccentColors.length];
        return [source, { bg: convertHexToRGBA(accent, 14), color: accent }];
      })
    ) as Record<string, { bg: string; color: string }>;
  }, [allContacts, tagAccentColors]);

  const projectTagColors = useMemo(() => {
    const uniqueProjects = Array.from(new Set(allContacts.map(row => row.project))).sort();
    return Object.fromEntries(
      uniqueProjects.map((project, index) => [project, tagAccentColors[index % tagAccentColors.length]])
    ) as Record<string, string>;
  }, [allContacts, tagAccentColors]);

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

  const handleOpenContactDetails = useCallback(
    (contactId: number) => {
      router.push(paths.dashboard.atlasContactDetails(contactId));
    },
    [router]
  );

  const handleOpenRowActions = useCallback((event: React.MouseEvent<HTMLButtonElement>, rowId: number) => {
    event.stopPropagation();
    setRowActionsAnchor(event.currentTarget);
    setRowActionRowId(rowId);
  }, []);

  const handleCloseRowActions = useCallback(() => {
    setRowActionsAnchor(null);
    setRowActionRowId(null);
  }, []);

  const handleOpenDeleteDialog = useCallback(() => {
    setDeleteDialogOpen(true);
  }, []);

  const handleCloseDeleteDialog = useCallback(() => {
    setDeleteDialogOpen(false);
  }, []);

  const handleConfirmDelete = useCallback(() => {
    const deletedIds = new Set(selectedRowIds as Array<string | number>);
    setAllContacts(prev => prev.filter(row => !deletedIds.has(row.id)));
    setSelectedRowIds([]);
    setRowSelectionModel(false);
    setDeleteDialogOpen(false);
    showSnackbar('success', `${deletedIds.size} contact${deletedIds.size === 1 ? '' : 's'} deleted successfully.`);
  }, [selectedRowIds, showSnackbar]);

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
                  width: 24,
                  height: 24,
                  fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                  backgroundColor: avatarBackgroundColors.find(color => color.id === row.id)?.color || theme.palette.background.paper,
                }}
                {...stringAvatar(row.name)}
              />
              <Stack spacing={0} sx={{ minWidth: 0 }}>
                <Typography
                  noWrap
                  onClick={event => {
                    event.stopPropagation();
                    handleOpenContactDetails(row.id);
                  }}
                  sx={{
                    ...atlasContactsTableCellSx,
                    color: 'text.primary',
                    cursor: 'pointer',
                    fontWeight: 600,
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  {row.name}
                </Typography>
                <Typography
                  noWrap
                  sx={{
                    ...atlasContactsCaptionSx,
                    color: 'text.secondary',
                    letterSpacing: '0.04em',
                    lineHeight: 1.2,
                    textTransform: 'uppercase',
                  }}
                >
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
              sx={atlasContactsBorderlessSelectSx}
              renderValue={selected => (
                <Typography noWrap sx={{ ...atlasContactsTableCellSx, minWidth: 0 }}>
                  {selected as string}
                </Typography>
              )}
            >
              {categoryOptions.map(option => (
                <MenuItem key={option} sx={{ ...atlasContactsSelectMenuItemSx }} value={option}>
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
                        width: 24,
                        height: 24,
                        fontSize: EXECUTIVE_DASHBOARD_TYPOGRAPHY.widgetMeta,
                        flexShrink: 0,
                        backgroundColor: ownerAvatarColors[selected as string] || theme.palette.background.paper,
                      }}
                      {...stringAvatar(selected as string)}
                    />
                    <Typography component='span' noWrap sx={{ ...atlasContactsTableCellSx, minWidth: 0 }}>
                      {selected}
                    </Typography>
                  </Stack>
                )}
                sx={atlasContactsBorderlessSelectSx}
              >
                {ownerOptions.map(option => (
                  <MenuItem key={option} sx={{ ...atlasContactsSelectMenuItemSx }} value={option}>
                    <Stack direction='row' gap={1} alignItems='center'>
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
      {
        field: 'project',
        headerName: 'PROJECTS',
        flex: 0.8,
        minWidth: 130,
        sortable: false,
        display: 'flex',
        renderCell: params => {
          const value = params.row.project;
          const color = projectTagColors[value] || theme.palette.primary.main;
          return renderAccentPill(value, color);
        },
      },
      {
        field: 'source',
        headerName: 'TAGS',
        flex: 0.5,
        minWidth: 140,
        sortable: false,
        display: 'flex',
        renderCell: params => {
          const value = params.row.source;
          const colors = sourceTagColors[value] || {
            bg: theme.palette.action.hover,
            color: theme.palette.text.secondary,
          };
          return renderOutlinePill(value, colors.color);
        },
      },
      {
        field: 'interactions',
        headerName: 'INTERACTIONS',
        type: 'number',
        flex: 1,
        minWidth: 130,
        sortable: false,
        align: 'left',
        headerAlign: 'left',
      },
      {
        field: 'actions',
        headerName: '',
        maxWidth: 60,
        flex: 0.02,
        sortable: false,
        filterable: false,
        hideable: false,
        disableColumnMenu: true,
        align: 'center',
        cellClassName: 'option-cell',
        display: 'flex',
        renderCell: (params: GridRenderCellParams<ContactRow>) => {
          const isMenuOpen = rowActionRowId === params.row.id;

          return (
            <IconButton
              aria-label='contact-actions'
              aria-haspopup='true'
              aria-expanded={isMenuOpen}
              size='small'
              sx={{ width: 30, opacity: isMenuOpen ? 1 : undefined }}
              onClick={event => handleOpenRowActions(event, params.row.id)}
            >
              <FontAwesomeIcon icon={faEllipsisStrokeVertical} style={{ fontSize: 14 }} />
            </IconButton>
          );
        },
      },
    ],
    [
      avatarBackgroundColors,
      categoryOptions,
      handleCategoryCellChange,
      handleOpenContactDetails,
      handleOpenRowActions,
      handleOwnerCellChange,
      ownerAvatarColors,
      ownerOptions,
      rowActionRowId,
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
      <DashboardPageShell search={false}>
        <Card
          sx={{
            ...dashboardElevatedCardSx,
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            minWidth: 0,
            overflow: 'hidden',
            width: '100%',
          }}
        >
          <Box sx={atlasContactsGridContainerSx}>
                <StyledDataGrid
                  rows={filteredContacts}
                  columns={columns}
                  density={density}
                  onDensityChange={(newDensity: GridDensity) => setDensity(newDensity)}
                  sx={gridSx}
                  rowHeight={44}
                  columnHeaderHeight={36}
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
                  getRowClassName={(params: GridRowClassNameParams) =>
                    rowActionRowId === params.id ? 'super-app-theme--active option-menu-open' : 'super-app-theme--active'
                  }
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
                  classes={mergeExecutiveDataGridClasses()}
                  slotProps={mergeExecutiveDataGridSlotProps({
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
                      searchPlaceholder: 'Search contacts...',
                      searchValue: searchQuery,
                      enableRealTimeFiltering: true,
                      onSearchSubmit: setSearchQuery,
                      showExportButton: true,
                      compactTypography: true,
                    } as CustomToolbarProps,
                  })}
                  onRowSelectionModelChange={(selection: GridRowSelectionModel) => {
                    setSelectedRowIds(selection);
                    setRowSelectionModel(selection.length > 0);
                  }}
                />
          </Box>
        </Card>
      </DashboardPageShell>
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
      <Menu
        anchorEl={rowActionsAnchor}
        open={Boolean(rowActionsAnchor)}
        onClose={handleCloseRowActions}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: { mt: 0.5 },
          },
        }}
      >
        <MenuItem onClick={handleCloseRowActions}>
          <ListItemText primary='Email' primaryTypographyProps={{ sx: atlasContactsTableCellSx }} />
        </MenuItem>
        <MenuItem onClick={handleCloseRowActions}>
          <ListItemText primary='Call' primaryTypographyProps={{ sx: atlasContactsTableCellSx }} />
        </MenuItem>
        <MenuItem onClick={handleCloseRowActions}>
          <ListItemText primary='Add contact' primaryTypographyProps={{ sx: atlasContactsTableCellSx }} />
        </MenuItem>
      </Menu>
      <AdvancedFiltersPanel
        ref={advancedFiltersPanelRef}
        open={openAdvanceFilters}
        onClose={handleCloseAdvanceFilters}
        onApplyFilters={handleApplyFilters}
        filterCategories={filterCategories}
        onDockChange={handleDockChange}
        appliedFilters={appliedFilters}
        compactTypography
      />

    </>
  );
}
