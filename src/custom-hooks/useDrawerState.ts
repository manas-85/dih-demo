'use client';

import { useState, useCallback } from 'react';

interface UseDrawerStateReturn {
  /** Whether the drawer is open */
  open: boolean;
  /** Open the drawer */
  handleOpen: () => void;
  /** Close the drawer */
  handleClose: () => void;
  /** Toggle the drawer */
  toggle: () => void;
}

/**
 * Reusable hook for MUI Drawer open/close state.
 *
 * Replaces the duplicated pattern:
 *   const [openDrawer, setOpenDrawer] = React.useState(false);
 *   const drawerOpen = () => setOpenDrawer(true);
 *   const drawerClose = () => setOpenDrawer(false);
 *
 * @param initialOpen - Optional initial open state (default: false)
 *
 * @example
 * ```tsx
 * const editDrawer = useDrawerState();
 * const columnDrawer = useDrawerState();
 *
 * <Button onClick={editDrawer.handleOpen}>Edit</Button>
 * <Drawer open={editDrawer.open} onClose={editDrawer.handleClose}>
 *   ...
 * </Drawer>
 * ```
 */
export function useDrawerState(initialOpen = false): UseDrawerStateReturn {
  const [open, setOpen] = useState(initialOpen);

  const handleOpen = useCallback(() => setOpen(true), []);
  const handleClose = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen(prev => !prev), []);

  return { open, handleOpen, handleClose, toggle };
}

export default useDrawerState;
