import type { FC, ReactNode } from 'react';
import { useCallback, useEffect, useState } from 'react';
import ChevronDownIcon from '@untitled-ui/icons-react/build/esm/ChevronDown';
import ChevronRightIcon from '@untitled-ui/icons-react/build/esm/ChevronRight';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Collapse from '@mui/material/Collapse';
import SvgIcon from '@mui/material/SvgIcon';

import { RouterLink } from 'src/components/router-link';
import { Tooltip } from '@mui/material';

const NAV_FONT = 'Arial, Helvetica, sans-serif';
const NAV_ITEM_PADDING_LEFT = 12;
const NAV_MAIN_ICON_SIZE = 18;
const NAV_ICON_GAP = 12;
const NAV_SUBMENU_GROUP_INDENT = NAV_MAIN_ICON_SIZE + NAV_ICON_GAP + 4;

interface SideNavItemProps {
  active?: boolean;
  children?: ReactNode;
  depth?: number;
  disabled?: boolean;
  external?: boolean;
  icon?: ReactNode;
  label?: ReactNode;
  open?: boolean;
  path?: string;
  title: string;
  drawerOpen: boolean;
  hovered: boolean;
  handleHoverToggle: () => void;
}

const activeBarSx = {
  '&::before': {
    backgroundColor: 'var(--nav-accent-bar)',
    borderRadius: '0 2px 2px 0',
    bottom: 6,
    content: '""',
    left: 0,
    position: 'absolute',
    top: 6,
    width: 3,
  },
};

function getItemLabelColor(active: boolean, isBranch: boolean, disabled?: boolean): string {
  if (disabled) return 'var(--nav-item-disabled-color)';
  if (!active) return 'var(--nav-item-color)';
  return isBranch ? 'var(--nav-item-branch-active-color)' : 'var(--nav-item-active-color)';
}

export const SideNavItem: FC<SideNavItemProps> = (props) => {
  const {
    active = false,
    children,
    depth = 0,
    disabled,
    external,
    icon,
    label,
    open: openProp,
    path,
    title,
    handleHoverToggle,
    drawerOpen,
  } = props;
  const [open, setOpen] = useState<boolean>(!!openProp);

  useEffect(() => {
    setOpen(!!openProp);
  }, [openProp]);

  const handleToggle = useCallback((): void => {
    setOpen((prevOpen) => !prevOpen);
  }, []);

  const isSubMenu = depth > 0;
  const isBranch = Boolean(children);
  const isTopLevelActive = active && depth === 0;

  let startIcon: ReactNode;

  if (icon) {
    startIcon = icon;
  } else if (isSubMenu) {
    startIcon = (
      <Box
        sx={{
          alignItems: 'center',
          display: 'flex',
          height: 16,
          justifyContent: 'center',
          width: 16,
        }}
      >
        <Box
          sx={{
            backgroundColor: active ? 'var(--nav-item-icon-active-color)' : 'var(--nav-item-icon-color)',
            borderRadius: '50%',
            height: 4,
            opacity: active ? 1 : 0.55,
            width: 4,
          }}
        />
      </Box>
    );
  } else {
    startIcon = null;
  }

  const iconWrapperSx = {
    alignItems: 'center',
    color: 'var(--nav-item-icon-color)',
    display: 'inline-flex',
    justifyContent: 'center',
    flexShrink: 0,
    width: isSubMenu ? 'auto' : NAV_MAIN_ICON_SIZE,
    minWidth: isSubMenu ? undefined : NAV_MAIN_ICON_SIZE,
    mr: isSubMenu ? 1.25 : `${NAV_ICON_GAP}px`,
    '& .MuiSvgIcon-root': {
      fontSize: isSubMenu ? 14 : NAV_MAIN_ICON_SIZE,
    },
    '& svg': {
      height: isSubMenu ? 14 : NAV_MAIN_ICON_SIZE,
      width: isSubMenu ? 14 : NAV_MAIN_ICON_SIZE,
    },
    ...(active && {
      color: 'var(--nav-item-icon-active-color)',
    }),
    ...(disabled && {
      color: 'var(--nav-item-icon-disabled-color)',
    }),
  };

  const labelSx = {
    color: getItemLabelColor(active, isBranch, disabled),
    flexGrow: 1,
    fontFamily: NAV_FONT,
    fontSize: isSubMenu ? 13 : 14,
    fontWeight: active ? 700 : 500,
    lineHeight: 1.4,
    whiteSpace: 'nowrap',
  };

  const buttonSx = {
    alignItems: 'center',
    borderRadius: 0,
    display: 'flex',
    justifyContent: 'flex-start',
    minHeight: 40,
    pl: `${NAV_ITEM_PADDING_LEFT}px`,
    pr: '12px',
    py: '10px',
    position: 'relative',
    textAlign: 'left',
    width: '100%',
    ...(isTopLevelActive && {
      backgroundColor: 'var(--nav-item-active-bg)',
      ...activeBarSx,
    }),
    '&:hover': {
      backgroundColor: 'var(--nav-item-hover-bg)',
    },
  };

  if (children) {
    return (
      <li>
        <ButtonBase
          disabled={disabled}
          onClick={handleToggle}
          sx={buttonSx}
        >
          {startIcon && (
            <Box component="span" sx={iconWrapperSx}>
              {startIcon}
            </Box>
          )}
          <Tooltip title={title}>
            <Box component="span" sx={labelSx}>
              {title}
            </Box>
          </Tooltip>
          {label && (
            <Box component="span" sx={{ ml: 1, mr: 0.5 }}>
              {label}
            </Box>
          )}
          <SvgIcon
            sx={{
              color: 'var(--nav-item-chevron-color)',
              fontSize: 14,
              ml: label ? 0.5 : 'auto',
            }}
          >
            {open ? <ChevronDownIcon /> : <ChevronRightIcon />}
          </SvgIcon>
        </ButtonBase>
        <Collapse in={open} sx={{ mt: 0.25 }}>
          <Box sx={{ pl: `${NAV_SUBMENU_GROUP_INDENT}px` }}>{children}</Box>
        </Collapse>
      </li>
    );
  }

  const linkProps = path
    ? external
      ? {
          component: 'a',
          href: path,
          target: '_blank',
        }
      : {
          component: RouterLink,
          href: path,
        }
    : {};

  return (
    <li>
      <ButtonBase
        disabled={disabled}
        onClick={() => {
          localStorage.removeItem('Edit');
          localStorage.removeItem('Input');
          localStorage.removeItem('Path');
        }}
        sx={buttonSx}
        {...linkProps}
      >
        {startIcon && (
          <Box component="span" sx={iconWrapperSx}>
            {startIcon}
          </Box>
        )}
        <Tooltip title={title}>
          <Box component="span" sx={labelSx}>
            {title}
          </Box>
        </Tooltip>
        {label && (
          <Box component="span" sx={{ ml: 'auto', pl: 1 }}>
            {label}
          </Box>
        )}
      </ButtonBase>
    </li>
  );
};
