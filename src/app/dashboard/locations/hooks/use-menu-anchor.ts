import { useState, useCallback } from 'react';

interface UseMenuAnchorReturn {
  /** The anchor element for the menu */
  anchorEl: HTMLElement | null;
  /** Whether the menu is open */
  open: boolean;
  /** Click handler to set anchor from event target */
  handleClick: (event: React.MouseEvent<HTMLElement>) => void;
  /** Close handler to clear anchor */
  handleClose: () => void;
}

/**
 * Reusable hook for MUI Menu anchor state.
 * Replaces the repeated pattern of anchorEl + open boolean + handlers.
 *
 * @example
 * ```tsx
 * const menu = useMenuAnchor();
 *
 * <Button onClick={menu.handleClick}>Open</Button>
 * <Menu anchorEl={menu.anchorEl} open={menu.open} onClose={menu.handleClose}>
 *   <MenuItem>Option</MenuItem>
 * </Menu>
 * ```
 */
export function useMenuAnchor(): UseMenuAnchorReturn {
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);

  const handleClick = useCallback((event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  }, []);

  const handleClose = useCallback(() => {
    setAnchorEl(null);
  }, []);

  return {
    anchorEl,
    open: Boolean(anchorEl),
    handleClick,
    handleClose,
  };
}

export default useMenuAnchor;
