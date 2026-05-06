import { useState, useMemo, useCallback } from 'react';
import { augmentAiApi } from 'src/app/api/augment-ai';
import type { DashboardListItem } from './use-dashboard-state';
import { useAugmentAiStore } from 'src/lib/stores/augment-ai-store';
import type { VisualData, VisualsStructure, KpiItem, ChartItem, ColumnMappings, DashboardFilterDef } from '../types/augment-ai';

// ─── Types ──────────────────────────────────────────────────────────────────────

export interface UseDashboardEditingParams {
  /** Currently selected dashboard (from useDashboardState) */
  selectedDashboard: { dashboard_id: string; dashboard_name: string } | null;
  /** Dashboard visualisation state setter (from useDashboardState) */
  dashboardState: Record<string, unknown> | null;
  setDashboardState: React.Dispatch<React.SetStateAction<Record<string, unknown> | null>>;
  setIsLoadingDashboardState: React.Dispatch<React.SetStateAction<boolean>>;
  setDashboardUpdatedAt: React.Dispatch<React.SetStateAction<string | null>>;
  /** Dashboards list + setter (from useDashboardState) */
  dashboards: DashboardListItem[];
  setDashboards: React.Dispatch<React.SetStateAction<DashboardListItem[]>>;
  /** Filter-related setters (from useDashboardFilters) */
  setDashboardFilterDefs: React.Dispatch<React.SetStateAction<DashboardFilterDef[]>>;
  setDashboardFilterState: React.Dispatch<React.SetStateAction<Record<string, string[]>>>;
  /** UI helpers */
  showSnackbar: (severity: 'success' | 'info' | 'warning' | 'error', message: string, top?: string | null) => void;
  /** Conversation state needed for save */
  currentChatId: string | null;
  submittedQuery: string;
  /** Hub insight visual data needed for save */
  hubInsightVisualData: VisualData | null;
  /** Structure extractor from useHubInsight */
  extractVisualsStructure: (visualData: VisualData) => VisualsStructure;
  /** Dashboard mode flag (read-only, used inside confirmSaveDashboard) */
  isDashboardMode: boolean;
  /** Category menu items from useDashboardState (sorted category list) */
  categoryMenuItems: string[];
  /** Side-nav integration helpers */
  setIsDashboardMode: React.Dispatch<React.SetStateAction<boolean>>;
  setSelectedCategoryFilter: React.Dispatch<React.SetStateAction<string | null>>;
  setViewMode: React.Dispatch<React.SetStateAction<'prompt' | 'results' | 'chartChat'>>;
  setBannerVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

// ─── Hook ───────────────────────────────────────────────────────────────────────

export function useDashboardEditing({
  selectedDashboard,
  dashboardState,
  setDashboardState,
  setIsLoadingDashboardState,
  setDashboardUpdatedAt,
  dashboards,
  setDashboards,
  setDashboardFilterDefs,
  setDashboardFilterState,
  showSnackbar,
  currentChatId,
  submittedQuery,
  hubInsightVisualData,
  extractVisualsStructure,
  isDashboardMode,
  categoryMenuItems,
  setIsDashboardMode,
  setSelectedCategoryFilter,
  setViewMode,
  setBannerVisible,
}: UseDashboardEditingParams) {
  // ── New Dashboard Category Dialog ──────────────────────────────────────────
  const [showNewDashboardCategoryDialog, setShowNewDashboardCategoryDialog] = useState<boolean>(false);
  const [newDashboardCategoryName, setNewDashboardCategoryName] = useState<string>('');
  const [autoSaveCategory, setAutoSaveCategory] = useState<string | null>(null);

  // ── Edit Query Modal State ─────────────────────────────────────────────────
  const [showEditQueriesModal, setShowEditQueriesModal] = useState<boolean>(false);
  const [editQueriesText, setEditQueriesText] = useState<string>('');
  const [isLoadingQueries, setIsLoadingQueries] = useState<boolean>(false);
  const [isSavingQueries, setIsSavingQueries] = useState<boolean>(false);

  // ── Restore State ──────────────────────────────────────────────────────────
  const [showRestoreConfirmModal, setShowRestoreConfirmModal] = useState<boolean>(false);
  const [isRestoringDashboard, setIsRestoringDashboard] = useState<boolean>(false);

  // ── Edit Mappings Modal State ──────────────────────────────────────────────
  const [showEditMappingsModal, setShowEditMappingsModal] = useState<boolean>(false);
  const [editMappingsText, setEditMappingsText] = useState<string>('');
  const [editMappingsStructure, setEditMappingsStructure] = useState<VisualsStructure>({ kpis: [], charts: [] });
  const [originalMappingsStructure, setOriginalMappingsStructure] = useState<VisualsStructure>({ kpis: [], charts: [] });
  const [isLoadingMappings, setIsLoadingMappings] = useState<boolean>(false);
  const [isSavingMappings, setIsSavingMappings] = useState<boolean>(false);
  const [showViewJsonModal, setShowViewJsonModal] = useState<boolean>(false);
  const [jsonEditorExpanded, setJsonEditorExpanded] = useState<boolean>(false);
  const [columnMappingsExpanded, setColumnMappingsExpanded] = useState<boolean>(true);
  const [columnMappings, setColumnMappings] = useState<ColumnMappings>({});

  // ── Refresh Dashboard State ────────────────────────────────────────────────
  const [isRefreshingDashboard, setIsRefreshingDashboard] = useState<boolean>(false);

  // ── Save Dashboard State ───────────────────────────────────────────────────
  const [showSaveDashboardModal, setShowSaveDashboardModal] = useState<boolean>(false);
  const [dashboardName, setDashboardName] = useState<string>('');
  const [categoryName, setCategoryName] = useState<string>('');
  const [categoryDescription, setCategoryDescription] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>('General');
  const [selectedIcon, setSelectedIcon] = useState<string>('Logomark.svg');
  const [isNewCategoryMode, setIsNewCategoryMode] = useState<boolean>(false);
  const [isSavingDashboard, setIsSavingDashboard] = useState<boolean>(false);
  const [currentVisualsStructure, setCurrentVisualsStructure] = useState<VisualsStructure | null>(null);

  // ── Category Descriptions ──────────────────────────────────────────────────
  const [categoryDescriptions, setCategoryDescriptions] = useState<Record<string, string>>({
    'General': 'General insights and analytics for your business operations.',
    'Work Orders': 'Insights into work order volume, status, and execution performance.',
    'Assets': 'Asset performance, maintenance schedules, and utilization metrics.',
    'Financial': 'Financial performance, cost analysis, and budget tracking.',
    'Operations': 'Operational efficiency, productivity, and performance metrics.',
  });

  // ── Category menu items with onClick actions (for SaveDashboardDialog) ─────
  const categoryMenuItemsWithActions = useMemo(() => {
    return categoryMenuItems.map(category => ({
      title: category,
      onClick: () => {
        setIsNewCategoryMode(false);
        setSelectedCategory(category);
        setCategoryName('');
      },
    }));
  }, [categoryMenuItems]);

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: format "last refreshed" timestamp
  // ──────────────────────────────────────────────────────────────────────────
  const formatLastRefreshed = (timestamp: string | null): string => {
    if (!timestamp) return '';
    try {
      // Parse the timestamp as UTC (backend sends UTC time without Z suffix)
      const utcTimestamp = timestamp.endsWith('Z') ? timestamp : timestamp + 'Z';
      const date = new Date(utcTimestamp);

      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const year = date.getFullYear();
      let hours = date.getHours();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${month}/${day}/${year}, ${String(hours).padStart(2, '0')}:${minutes}:${seconds} ${ampm}`;
    } catch (e) {
      return '';
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: confirm new dashboard category (from side-nav dialog)
  // ──────────────────────────────────────────────────────────────────────────
  const handleConfirmNewDashboardCategory = () => {
    if (!newDashboardCategoryName.trim()) {
      showSnackbar('warning', 'Please enter a category name.');
      return;
    }

    const category = newDashboardCategoryName.trim();
    setAutoSaveCategory(category);
    setShowNewDashboardCategoryDialog(false);
    setNewDashboardCategoryName('');

    // Navigate to dashboard view with this category selected
    setIsDashboardMode(true);
    setViewMode('prompt');
    setBannerVisible(false);
    setSelectedCategoryFilter(category);

    // Filter by category in side nav via store
    useAugmentAiStore.getState().triggerFilterCategory(category);
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: open edit queries modal
  // ──────────────────────────────────────────────────────────────────────────
  const openEditQueriesModal = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setIsLoadingQueries(true);
    try {
      const response = await augmentAiApi.getDashboard(selectedDashboard.dashboard_id);

      if (response && response.dashboard) {
        const queries = response.dashboard.queries || [];
        const marker = '\n\n# ---- NEXT QUERY ----\n\n';
        const text = queries.join(marker);
        setEditQueriesText(text);
        setShowEditQueriesModal(true);
      }
    } catch (error) {
      // silently handled
    } finally {
      setIsLoadingQueries(false);
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: open edit mappings modal
  // ──────────────────────────────────────────────────────────────────────────
  const openEditMappingsModal = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setIsLoadingMappings(true);
    try {
      const response = await augmentAiApi.getDashboard(selectedDashboard.dashboard_id);

      if (response && response.dashboard) {
        const structure = response.dashboard.structure || { kpis: [], charts: [] };

        // Store the original structure to preserve all fields (including column_mappings)
        const originalStructure = {
          kpis: structure.kpis || [],
          charts: structure.charts || [],
          column_mappings: structure.column_mappings || {},
        };

        // Create a copy for editing (preserve all original fields)
        const editableStructure = {
          kpis: (structure.kpis || []).map((kpi: KpiItem) => ({ ...kpi })),
          charts: (structure.charts || []).map((chart: ChartItem) => ({ ...chart })),
          column_mappings: structure.column_mappings ? { ...structure.column_mappings } : {},
        };

        // Set column mappings separately for easier editing
        setColumnMappings(editableStructure.column_mappings || {});

        const text = JSON.stringify(editableStructure, null, 2);
        setEditMappingsText(text);
        setEditMappingsStructure(editableStructure);
        setOriginalMappingsStructure(originalStructure);
        setShowEditMappingsModal(true);
      }
    } catch (error) {
      // silently handled
    } finally {
      setIsLoadingMappings(false);
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Helper: update both mappings structure and JSON text when fields are edited
  // ──────────────────────────────────────────────────────────────────────────
  const updateMappingsStructure = (newStructure: VisualsStructure) => {
    const updatedStructure = {
      kpis: (newStructure.kpis || []).map((kpi: KpiItem, idx: number) => {
        const originalKpi = originalMappingsStructure.kpis[idx] || {};
        return {
          ...originalKpi,
          ...kpi,
        };
      }),
      charts: (newStructure.charts || []).map((chart: ChartItem, idx: number) => {
        const originalChart = originalMappingsStructure.charts[idx] || {};
        return {
          ...originalChart,
          ...chart,
        };
      }),
      column_mappings: newStructure.column_mappings || columnMappings || {},
    };
    setEditMappingsStructure(updatedStructure);
    setEditMappingsText(JSON.stringify(updatedStructure, null, 2));
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Swap functions for reordering KPIs and Charts
  // ──────────────────────────────────────────────────────────────────────────
  const swapKpiUp = (idx: number) => {
    if (idx === 0) return;
    const newStructure = { ...editMappingsStructure };
    const kpis = [...newStructure.kpis];
    [kpis[idx - 1], kpis[idx]] = [kpis[idx], kpis[idx - 1]];
    newStructure.kpis = kpis;
    updateMappingsStructure(newStructure);
  };

  const swapKpiDown = (idx: number) => {
    const newStructure = { ...editMappingsStructure };
    const kpis = [...editMappingsStructure.kpis];
    if (idx >= kpis.length - 1) return;
    [kpis[idx], kpis[idx + 1]] = [kpis[idx + 1], kpis[idx]];
    newStructure.kpis = kpis;
    updateMappingsStructure(newStructure);
  };

  const swapChartUp = (idx: number) => {
    if (idx === 0) return;
    const newStructure = { ...editMappingsStructure };
    const charts = [...newStructure.charts];
    [charts[idx - 1], charts[idx]] = [charts[idx], charts[idx - 1]];
    newStructure.charts = charts;
    updateMappingsStructure(newStructure);
  };

  const swapChartDown = (idx: number) => {
    const newStructure = { ...editMappingsStructure };
    const charts = [...editMappingsStructure.charts];
    if (idx >= charts.length - 1) return;
    [charts[idx], charts[idx + 1]] = [charts[idx + 1], charts[idx]];
    newStructure.charts = charts;
    updateMappingsStructure(newStructure);
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: save edited mappings
  // ──────────────────────────────────────────────────────────────────────────
  const saveEditedMappings = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setIsSavingMappings(true);
    try {
      // Use the structure object directly (from form edits) or parse JSON if user edited raw JSON
      let structure = editMappingsStructure;
      if (editMappingsText && editMappingsText.trim()) {
        try {
          const parsed = JSON.parse(editMappingsText);
          // Merge parsed structure with original to preserve all fields
          structure = {
            kpis: (parsed.kpis || []).map((kpi: KpiItem, idx: number) => {
              const originalKpi = originalMappingsStructure.kpis[idx] || {};
              return {
                ...originalKpi,
                ...kpi,
              };
            }),
            charts: (parsed.charts || []).map((chart: ChartItem, idx: number) => {
              const originalChart = originalMappingsStructure.charts[idx] || {};
              return {
                ...originalChart,
                ...chart,
              };
            }),
          };
        } catch (e) {
          // If JSON is invalid but structure object exists, use that
          if (!structure || !structure.kpis || !structure.charts) {
            showSnackbar('error', 'Invalid JSON format. Please check your mappings.');
            setIsSavingMappings(false);
            return;
          }
        }
      } else {
        // If using structure object, merge with original to ensure all fields are preserved
        structure = {
          kpis: (structure.kpis || []).map((kpi: KpiItem, idx: number) => {
            const originalKpi = originalMappingsStructure.kpis[idx] || {};
            return {
              ...originalKpi,
              ...kpi,
            };
          }),
          charts: (structure.charts || []).map((chart: ChartItem, idx: number) => {
            const originalChart = originalMappingsStructure.charts[idx] || {};
            return {
              ...originalChart,
              ...chart,
            };
          }),
        };
      }

      // Include column_mappings in the structure
      const finalStructure = {
        ...structure,
        column_mappings: columnMappings || structure.column_mappings || {},
      };

      const response = await augmentAiApi.updateDashboardMappings({
        dashboard_id: selectedDashboard.dashboard_id,
        structure: finalStructure,
      });

      // Close modal and clear data
      setShowEditMappingsModal(false);
      setEditMappingsText('');
      setEditMappingsStructure({ kpis: [], charts: [] });
      setOriginalMappingsStructure({ kpis: [], charts: [] });
      setColumnMappings({});
      setJsonEditorExpanded(false);
      setColumnMappingsExpanded(true);

      // Reload dashboard state to show updated mappings
      if (response && response.success) {
        setIsLoadingDashboardState(true);

        try {
          const state = await augmentAiApi.getDashboardState(selectedDashboard.dashboard_id);

          const visualsData = state?.state?.visuals_json || state?.dashboard?.structure || { kpis: [], charts: [] };
          setDashboardState(visualsData);
          setDashboardUpdatedAt(state?.state?.updated_at || null);
        } catch (error) {
          // silently handled
        } finally {
          setIsLoadingDashboardState(false);
        }
      } else {
        showSnackbar('error', response?.message || 'Failed to save mappings.');
      }
    } catch (error) {
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to save mappings. Please try again.');
    } finally {
      setIsSavingMappings(false);
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: refresh dashboard
  // ──────────────────────────────────────────────────────────────────────────
  const handleRefreshDashboard = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setIsRefreshingDashboard(true);
    try {
      const response = await augmentAiApi.executeDashboard(selectedDashboard.dashboard_id);

      if (response && response.success) {
        // Update dashboard state with the new visuals_json from response
        if (response.dashboard && response.dashboard.visuals_json) {
          setDashboardState(response.dashboard.visuals_json);
          // Update timestamp if available in response
          if (response.dashboard.updated_at) {
            setDashboardUpdatedAt(response.dashboard.updated_at);
          } else {
            // Fallback: reload to get updated_at
            try {
              const state = await augmentAiApi.getDashboardState(selectedDashboard.dashboard_id);
              setDashboardUpdatedAt(state?.state?.updated_at || null);
            } catch (error) {
              // silently handled
            }
          }
        } else {
          // Fallback: reload dashboard state
          try {
            const state = await augmentAiApi.getDashboardState(selectedDashboard.dashboard_id);
            const visualsData = state?.state?.visuals_json || state?.dashboard?.structure || { kpis: [], charts: [] };
            setDashboardState(visualsData);
            setDashboardUpdatedAt(state?.state?.updated_at || null);
          } catch (error) {
            // silently handled
          }
        }
      } else {
        showSnackbar('error', response?.message || 'Failed to refresh dashboard.');
      }
    } catch (error) {
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to refresh dashboard. Please try again.');
    } finally {
      setIsRefreshingDashboard(false);
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: save edited queries
  // ──────────────────────────────────────────────────────────────────────────
  const saveEditedQueries = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setIsSavingQueries(true);
    try {
      // Split by the marker regex pattern
      const markerRegex = /\n\s*# ---- NEXT QUERY ----\s*\n/g;
      const parts = editQueriesText
        .split(markerRegex)
        .map(p => p.trim())
        .filter(p => p.length > 0);

      const response = await augmentAiApi.updateDashboardQueries({
        dashboard_id: selectedDashboard.dashboard_id,
        queries: parts,
      });

      // Close modal and clear text
      setShowEditQueriesModal(false);
      setEditQueriesText('');

      // Reload dashboard state to show updated data
      if (response && response.success) {
        setIsLoadingDashboardState(true);

        try {
          const state = await augmentAiApi.getDashboardState(selectedDashboard.dashboard_id);

          const visualsData = state?.state?.visuals_json || state?.dashboard?.structure || { kpis: [], charts: [] };
          setDashboardState(visualsData);
          setDashboardUpdatedAt(state?.state?.updated_at || null);
        } catch (error) {
          // silently handled
        } finally {
          setIsLoadingDashboardState(false);
        }
      }
    } catch (error) {
      showSnackbar('error', error instanceof Error ? error.message : 'Failed to save queries. Please try again.');
    } finally {
      setIsSavingQueries(false);
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: restore click (opens confirmation modal)
  // ──────────────────────────────────────────────────────────────────────────
  const handleRestoreClick = () => {
    setShowRestoreConfirmModal(true);
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: restore dashboard to ground truth
  // ──────────────────────────────────────────────────────────────────────────
  const restoreDashboard = async () => {
    if (!selectedDashboard?.dashboard_id) return;

    setShowRestoreConfirmModal(false);
    setIsRestoringDashboard(true);

    try {
      const response = await augmentAiApi.restoreDashboardState(selectedDashboard.dashboard_id);

      if (response && response.success) {
        showSnackbar('success', response.message || 'Dashboard restored to ground truth state successfully!');

        // Reload dashboard to show restored state
        setIsLoadingDashboardState(true);
        try {
          const state = await augmentAiApi.getDashboardState(selectedDashboard.dashboard_id);
          const visualsData = state?.state?.visuals_json || state?.dashboard?.structure || { kpis: [], charts: [] };
          setDashboardState(visualsData);
          setDashboardUpdatedAt(state?.state?.updated_at || null);
        } catch (error) {
          // silently handled
        } finally {
          setIsLoadingDashboardState(false);
        }
      } else {
        showSnackbar('error', response?.message || 'Failed to restore dashboard. Please try again.');
      }
    } catch (error) {
      showSnackbar('error', error instanceof Error ? error.message : 'Error restoring dashboard. Please try again.');
    } finally {
      setIsRestoringDashboard(false);
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: prepare dashboard for saving (validates, extracts structure)
  // ──────────────────────────────────────────────────────────────────────────
  const handleSaveDashboard = async (category?: string) => {
    // Extract structure from current visuals
    if (!hubInsightVisualData) {
      showSnackbar('warning', 'No visualizations available to save.');
      return;
    }

    try {
      // 1) Always refresh dashboards from backend so we have up-to-date categories
      try {
        const response = await augmentAiApi.listDashboards();

        let dashboardArray: DashboardListItem[] = [];

        if (Array.isArray(response)) {
          dashboardArray = response;
        } else if (response && typeof response === 'object') {
          const resp = response as Record<string, unknown>;
          dashboardArray = (resp.dashboards as typeof dashboardArray) || (resp.data as typeof dashboardArray) || [];
        }

        // Normalize categories
        dashboardArray = dashboardArray.map(d => ({
          ...d,
          category: d.category && d.category.trim() !== '' ? d.category : 'General',
        }));

        setDashboards(dashboardArray);
      } catch (fetchError) {
        // Continue; we can still allow saving even if categories fail to load
      }

      // 2) Prepare current visuals structure for saving
      const structure = extractVisualsStructure(hubInsightVisualData);
      setCurrentVisualsStructure(structure);

      // 3) Decide initial category selection for the modal
      if (category) {
        setSelectedCategory(category);
        setCategoryName('');
        setIsNewCategoryMode(false);
      } else {
        const categories = Array.from(
          new Set(
            dashboards.map(d => {
              const apiCategory = d.category;
              return apiCategory && apiCategory.trim() !== '' ? apiCategory : 'General';
            })
          )
        );

        if (categories.includes('General')) {
          setSelectedCategory('General');
          setCategoryName('');
          setIsNewCategoryMode(false);
        } else if (categories.length > 0) {
          const sorted = [...categories].sort((a, b) => a.localeCompare(b));
          setSelectedCategory(sorted[0]);
          setCategoryName('');
          setIsNewCategoryMode(false);
        } else {
          setSelectedCategory(null);
          setCategoryName('');
          setIsNewCategoryMode(true);
        }
      }

      setDashboardName('');
      setShowSaveDashboardModal(true);
    } catch (error) {
      showSnackbar('error', 'Error preparing dashboard for save. Please try again.');
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: confirm save dashboard
  // ──────────────────────────────────────────────────────────────────────────
  const confirmSaveDashboard = async () => {
    if (!dashboardName.trim()) {
      showSnackbar('warning', 'Please enter a dashboard name.');
      return;
    }

    // Require either selected category or new category name
    if (!selectedCategory && !categoryName.trim()) {
      showSnackbar('warning', 'Please select or create a category.');
      return;
    }

    if (!currentChatId) {
      showSnackbar('warning', 'No active chat found. Please start a conversation first.');
      return;
    }

    if (!hubInsightVisualData) {
      showSnackbar('warning', 'No visualizations available to save.');
      return;
    }

    setIsSavingDashboard(true);

    try {
      const structure = currentVisualsStructure || extractVisualsStructure(hubInsightVisualData);

      // Determine the category to use
      const finalCategory = isNewCategoryMode ? categoryName.trim() : selectedCategory || categoryName.trim();

      // Save category description if it's a new category
      if (isNewCategoryMode && categoryDescription.trim() && finalCategory) {
        setCategoryDescriptions(prev => ({
          ...prev,
          [finalCategory]: categoryDescription.trim(),
        }));
      }

      const response = await augmentAiApi.saveDashboard({
        dashboard_name: dashboardName,
        category: finalCategory || null,
        category_description: categoryDescription?.trim() || null,
        selected_icon: selectedIcon || null,
        chat_id: currentChatId,
        original_question: submittedQuery || 'Dashboard',
        structure: structure as unknown as Parameters<typeof augmentAiApi.saveDashboard>[0]['structure'],
        visuals_json: hubInsightVisualData as unknown as Parameters<typeof augmentAiApi.saveDashboard>[0]['visuals_json'],
        queries: null,
      });

      if (response && response.success) {
        showSnackbar('success', 'Dashboard saved successfully!');
        setShowSaveDashboardModal(false);
        // Reset form back to default state
        setDashboardName('');
        setCategoryName('');
        setCategoryDescription('');
        setSelectedCategory(null);
        setSelectedIcon('Logomark.svg');
        setIsNewCategoryMode(false);
        setCurrentVisualsStructure(null);

        // Refresh dashboards if in dashboard mode
        if (isDashboardMode) {
          const fetchDashboards = async () => {
            try {
              const dashResponse = await augmentAiApi.listDashboards();
              let dashboardArray: DashboardListItem[] = [];

              if (Array.isArray(dashResponse)) {
                dashboardArray = dashResponse;
              } else if (dashResponse && typeof dashResponse === 'object') {
                const resp = dashResponse as Record<string, unknown>;
                dashboardArray = (resp.dashboards as typeof dashboardArray) || (resp.data as typeof dashboardArray) || [];
              }

              dashboardArray = dashboardArray.map(dashboard => ({
                ...dashboard,
                category: dashboard.category && dashboard.category.trim() !== '' ? dashboard.category : 'General',
              }));

              setDashboards(dashboardArray);
            } catch (error) {
              // silently handled
            }
          };
          fetchDashboards();
        }
      } else {
        showSnackbar('error', response?.message || 'Failed to save dashboard.');
      }
    } catch (error) {
      showSnackbar('error', error instanceof Error ? error.message : 'Error saving dashboard. Please try again.');
    } finally {
      setIsSavingDashboard(false);
    }
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: save dashboard triggered from side nav event
  // ──────────────────────────────────────────────────────────────────────────
  const handleSaveDashboardFromSideNav = useCallback((category: string | null) => {
    // If category is null, it means "New Dashboard" was clicked - show category dialog
    if (category === null) {
      setShowNewDashboardCategoryDialog(true);
      setNewDashboardCategoryName('');
    } else {
      // Existing category selected - use the save dashboard flow
      handleSaveDashboard(category || undefined);
    }
  }, [handleSaveDashboard]);

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: close save dashboard modal (reset form state)
  // ──────────────────────────────────────────────────────────────────────────
  const closeSaveDashboardModal = () => {
    setShowSaveDashboardModal(false);
    setDashboardName('');
    setCategoryName('');
    setCategoryDescription('');
    setSelectedCategory(null);
    setSelectedIcon('Logomark.svg');
    setIsNewCategoryMode(false);
    setCurrentVisualsStructure(null);
  };

  // ──────────────────────────────────────────────────────────────────────────
  //  Handler: close new dashboard category dialog
  // ──────────────────────────────────────────────────────────────────────────
  const closeNewDashboardCategoryDialog = () => {
    setShowNewDashboardCategoryDialog(false);
    setNewDashboardCategoryName('');
  };

  // ── Return ─────────────────────────────────────────────────────────────────
  return {
    // New Dashboard Category Dialog
    showNewDashboardCategoryDialog, setShowNewDashboardCategoryDialog,
    newDashboardCategoryName, setNewDashboardCategoryName,
    autoSaveCategory, setAutoSaveCategory,

    // Edit Queries Modal
    showEditQueriesModal, setShowEditQueriesModal,
    editQueriesText, setEditQueriesText,
    isLoadingQueries, setIsLoadingQueries,
    isSavingQueries, setIsSavingQueries,

    // Restore
    showRestoreConfirmModal, setShowRestoreConfirmModal,
    isRestoringDashboard, setIsRestoringDashboard,

    // Edit Mappings Modal
    showEditMappingsModal, setShowEditMappingsModal,
    editMappingsText, setEditMappingsText,
    editMappingsStructure, setEditMappingsStructure,
    originalMappingsStructure, setOriginalMappingsStructure,
    isLoadingMappings, setIsLoadingMappings,
    isSavingMappings, setIsSavingMappings,
    showViewJsonModal, setShowViewJsonModal,
    jsonEditorExpanded, setJsonEditorExpanded,
    columnMappingsExpanded, setColumnMappingsExpanded,
    columnMappings, setColumnMappings,

    // Refresh Dashboard
    isRefreshingDashboard, setIsRefreshingDashboard,

    // Save Dashboard
    showSaveDashboardModal, setShowSaveDashboardModal,
    dashboardName, setDashboardName,
    categoryName, setCategoryName,
    categoryDescription, setCategoryDescription,
    selectedCategory, setSelectedCategory,
    selectedIcon, setSelectedIcon,
    isNewCategoryMode, setIsNewCategoryMode,
    isSavingDashboard, setIsSavingDashboard,
    currentVisualsStructure, setCurrentVisualsStructure,

    // Category Descriptions
    categoryDescriptions, setCategoryDescriptions,

    // Computed
    categoryMenuItemsWithActions,

    // Handlers
    formatLastRefreshed,
    handleConfirmNewDashboardCategory,
    openEditQueriesModal,
    openEditMappingsModal,
    updateMappingsStructure,
    swapKpiUp,
    swapKpiDown,
    swapChartUp,
    swapChartDown,
    saveEditedMappings,
    handleRefreshDashboard,
    saveEditedQueries,
    handleRestoreClick,
    restoreDashboard,
    handleSaveDashboard,
    confirmSaveDashboard,
    handleSaveDashboardFromSideNav,
    closeSaveDashboardModal,
    closeNewDashboardCategoryDialog,
  };
}
