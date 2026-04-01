'use client';

import { useState, useRef, useCallback } from 'react';
import type { AdvancedFiltersPanelRef } from 'src/custom-components/custom-filter-view/custom-filter-view';

interface UseFilterPanelReturn {
  /** Whether the advanced filters panel is open */
  openAdvanceFilters: boolean;
  /** Whether the panel is docked to the left */
  isDocktToLeft: boolean;
  /** Ref for the AdvancedFiltersPanel component */
  advancedFiltersPanelRef: React.RefObject<AdvancedFiltersPanelRef | null>;
  /** Anchor element for the DataGrid filter button */
  filterButtonEl: HTMLButtonElement | null;
  setFilterButtonEl: React.Dispatch<React.SetStateAction<HTMLButtonElement | null>>;
  /** Anchor element for the DataGrid columns button */
  columnsButtonEl: HTMLElement | null;
  setColumnsButtonEl: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
  /** Whether the filter panel (vs columns panel) is active */
  isFilterActive: boolean;
  setFilterActive: React.Dispatch<React.SetStateAction<boolean>>;
  /** Open the advanced filters panel */
  onCustomFilterButtonClick: () => void;
  /** Close the advanced filters panel */
  handleCloseAdvanceFilters: () => void;
  /** Handle dock position change */
  handleDockChange: (isDockedToLeft: boolean) => void;
}

/**
 * Reusable hook for advanced filter panel state and handlers.
 *
 * Replaces the duplicated pattern:
 *   const [filterButtonEl, setFilterButtonEl] = React.useState<HTMLButtonElement | null>(null);
 *   const [columnsButtonEl, setColumnsButtonEl] = React.useState<HTMLElement | null>(null);
 *   const [isFilterActive, setFilterActive] = React.useState(true);
 *   const [openAdvanceFilters, setOpenAdvanceFilters] = React.useState(false);
 *   const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef | null>(null);
 *
 * @example
 * ```tsx
 * const {
 *   openAdvanceFilters, advancedFiltersPanelRef,
 *   filterButtonEl, setFilterButtonEl,
 *   columnsButtonEl, setColumnsButtonEl,
 *   isFilterActive, setFilterActive,
 *   onCustomFilterButtonClick, handleCloseAdvanceFilters,
 *   handleDockChange,
 * } = useFilterPanel();
 * ```
 */
export function useFilterPanel(): UseFilterPanelReturn {
  const [openAdvanceFilters, setOpenAdvanceFilters] = useState(false);
  const [isDocktToLeft, setIsDocktToLeft] = useState(false);
  const advancedFiltersPanelRef = useRef<AdvancedFiltersPanelRef | null>(null);
  const [filterButtonEl, setFilterButtonEl] = useState<HTMLButtonElement | null>(null);
  const [columnsButtonEl, setColumnsButtonEl] = useState<HTMLElement | null>(null);
  const [isFilterActive, setFilterActive] = useState(true);

  const onCustomFilterButtonClick = useCallback(() => {
    setOpenAdvanceFilters(true);
  }, []);

  const handleCloseAdvanceFilters = useCallback(() => {
    setOpenAdvanceFilters(false);
    advancedFiltersPanelRef.current?.resetTabValue();
  }, []);

  const handleDockChange = useCallback((isDockedToLeft: boolean) => {
    setIsDocktToLeft(isDockedToLeft);
  }, []);

  return {
    openAdvanceFilters,
    isDocktToLeft,
    advancedFiltersPanelRef,
    filterButtonEl,
    setFilterButtonEl,
    columnsButtonEl,
    setColumnsButtonEl,
    isFilterActive,
    setFilterActive,
    onCustomFilterButtonClick,
    handleCloseAdvanceFilters,
    handleDockChange,
  };
}

export default useFilterPanel;
