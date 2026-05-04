import { useState, useEffect, useRef, useMemo } from 'react';
import { augmentAiApi } from 'src/app/api/augment-ai';

export interface DashboardListItem {
  dashboard_id: string;
  dashboard_name: string;
  original_question: string;
  created_at: string;
  category?: string | null;
  category_description?: string | null;
  selected_icon?: string | null;
}

export function useDashboardState() {
  // --- Dashboard mode & selected dashboard ---
  const [isDashboardMode, setIsDashboardMode] = useState<boolean>(false);
  const [selectedDashboard, setSelectedDashboard] = useState<{
    dashboard_id: string;
    dashboard_name: string;
  } | null>(null);

  // --- Dashboard content state ---
  const [dashboardState, setDashboardState] = useState<Record<string, unknown> | null>(null);
  const [isLoadingDashboardState, setIsLoadingDashboardState] = useState<boolean>(false);
  const [dashboardUpdatedAt, setDashboardUpdatedAt] = useState<string | null>(null);

  // --- Dashboard listing state ---
  const [dashboards, setDashboards] = useState<Array<DashboardListItem>>([]);
  const [isLoadingDashboards, setIsLoadingDashboards] = useState<boolean>(false);

  // --- Category / filter state ---
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [categoryCarouselIndices, setCategoryCarouselIndices] = useState<Record<string, number>>({});
  const [categoryViewAllMode, setCategoryViewAllMode] = useState<Record<string, boolean>>({});
  const [categoryAnimationDirection, setCategoryAnimationDirection] = useState<
    Record<string, 'left' | 'right' | null>
  >({});

  // --- Dashboard search & sort ---
  const [dashboardSearchQuery, setDashboardSearchQuery] = useState<string>('');
  const [dashboardSortFilter, setDashboardSortFilter] = useState<'recent' | 'frequent' | 'recommended'>('recent');
  const [dashboardViewMode, setDashboardViewMode] = useState<'grid' | 'list'>('grid');

  // --- Refs ---
  const dashboardSearchInputRef = useRef<HTMLInputElement | null>(null);

  // --- Fetch dashboards when entering dashboard mode (no dashboard selected) ---
  useEffect(() => {
    const fetchDashboards = async () => {
      if (isDashboardMode && !selectedDashboard) {
        try {
          setIsLoadingDashboards(true);
          const response = await augmentAiApi.listDashboards();

          let dashboardArray: Array<DashboardListItem> = [];

          if (Array.isArray(response)) {
            dashboardArray = response;
          } else if (response && typeof response === 'object') {
            const resp = response as Record<string, unknown>;
            dashboardArray = (resp.dashboards as typeof dashboardArray) || (resp.data as typeof dashboardArray) || [];
          }

          // Assign categories to dashboards - only use API category, default to "General" if not provided or null
          dashboardArray = dashboardArray.map((dashboard) => {
            const apiCategory = dashboard.category;
            return {
              ...dashboard,
              category: apiCategory && apiCategory.trim() !== '' ? apiCategory : 'General',
            };
          });

          setDashboards(dashboardArray);
        } catch (error) {
          setDashboards([]);
        } finally {
          setIsLoadingDashboards(false);
        }
      }
    };

    fetchDashboards();
  }, [isDashboardMode, selectedDashboard]);

  // --- Derived: unique sorted category names from dashboards ---
  const categoryMenuItems = useMemo(() => {
    const categories = Array.from(
      new Set(
        dashboards.map((d) => {
          const apiCategory = d.category;
          return apiCategory && apiCategory.trim() !== '' ? apiCategory : 'General';
        })
      )
    ).sort((a, b) => {
      if (a === 'General') return -1;
      if (b === 'General') return 1;
      return a.localeCompare(b);
    });

    return categories;
  }, [dashboards]);

  return {
    // Dashboard mode
    isDashboardMode,
    setIsDashboardMode,
    selectedDashboard,
    setSelectedDashboard,

    // Dashboard content
    dashboardState,
    setDashboardState,
    isLoadingDashboardState,
    setIsLoadingDashboardState,
    dashboardUpdatedAt,
    setDashboardUpdatedAt,

    // Dashboard listing
    dashboards,
    setDashboards,
    isLoadingDashboards,

    // Category / filter
    selectedCategoryFilter,
    setSelectedCategoryFilter,
    expandedCategories,
    setExpandedCategories,
    categoryCarouselIndices,
    setCategoryCarouselIndices,
    categoryViewAllMode,
    setCategoryViewAllMode,
    categoryAnimationDirection,
    setCategoryAnimationDirection,

    // Dashboard search & sort
    dashboardSearchQuery,
    setDashboardSearchQuery,
    dashboardSortFilter,
    setDashboardSortFilter,
    dashboardViewMode,
    setDashboardViewMode,

    // Refs
    dashboardSearchInputRef,

    // Computed
    categoryMenuItems,
  };
}
