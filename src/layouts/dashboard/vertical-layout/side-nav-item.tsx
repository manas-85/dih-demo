import type { FC, ReactNode } from 'react';
import { useCallback, useState } from 'react';
import ChevronDownIcon from '@untitled-ui/icons-react/build/esm/ChevronDown';
import ChevronRightIcon from '@untitled-ui/icons-react/build/esm/ChevronRight';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Collapse from '@mui/material/Collapse';
import SvgIcon from '@mui/material/SvgIcon';

import { RouterLink } from 'src/components/router-link';
import { Tooltip } from '@mui/material';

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

export const SideNavItem: FC<SideNavItemProps> = (props) => {
  const {
    active,
    children,
    depth = 0,
    disabled,
    external,
    icon,
    label,
    open: openProp,
    path,
    title,
    hovered,
    handleHoverToggle,
    drawerOpen,
  } = props;
  const [open, setOpen] = useState<boolean>(!!openProp);
  const handleToggle = useCallback((): void => {
    setOpen((prevOpen) => !prevOpen);
  }, []);

  let startIcon: ReactNode;

  if (icon) {
    startIcon = icon;
  } else if (depth > 0) {
    startIcon = (
      <Box
        sx={{
          alignItems: 'center',
          display: 'center',
          height: 20,
          justifyContent: 'center',
          width: 20,
        }}
      >
        <Box
          sx={{
            backgroundColor: 'var(--nav-item-icon-color)',
            borderRadius: '50%',
            height: 4,
            opacity: 0, // remove this if you want it to be visible
            width: 4,
            ...(active && {
              backgroundColor: 'var(--nav-item-icon-active-color)',
              height: 6,
              opacity: 1,
              width: 6,
            }),
          }}
        />
      </Box>
    );
  } else {
    startIcon = null;
  }

  const NAV_ITEM_PADDING_LEFT = 16;
  const NAV_MAIN_ICON_SIZE = 20;
  const NAV_ICON_GAP = 16;
  const NAV_SUBMENU_GROUP_INDENT = NAV_MAIN_ICON_SIZE + NAV_ICON_GAP;
  const paddingLeft = NAV_ITEM_PADDING_LEFT;

  const isSubMenu = depth > 0;

  const iconWrapperSx = {
    alignItems: 'center',
    color: 'var(--nav-item-icon-color)',
    display: 'inline-flex',
    justifyContent: 'center',
    flexShrink: 0,
    width: isSubMenu ? 'auto' : NAV_MAIN_ICON_SIZE,
    minWidth: isSubMenu ? undefined : NAV_MAIN_ICON_SIZE,
    mr: isSubMenu ? 1.5 : 2,
    ...(isSubMenu && {
      '& .MuiSvgIcon-root': {
        fontSize: 14,
      },
      '& svg': {
        height: 14,
        width: 14,
      },
    }),
    ...(active && {
      color: 'var(--nav-item-icon-active-color)',
    }),
  };

  // Branch

  if (children) {
    return (
      <li>
        <ButtonBase
          disabled={disabled}
          onClick={() => {
            handleToggle();
          }}
          sx={{
            alignItems: 'center',
            borderRadius: 1,
            display: 'flex',
            justifyContent: 'flex-start',
            pl: `${paddingLeft}px`,
            pr: '16px',
            py: '6px',
            textAlign: 'left',
            width: '100%',
            ...(active && {
              ...(depth === 0 && {
                backgroundColor: 'var(--nav-item-active-bg)',
              }),
            }),
            '&:hover': {
              backgroundColor: 'var(--nav-item-hover-bg)',
            },
          }}
        >
          {startIcon && (
            <Box
              component="span"
              sx={iconWrapperSx}
            >
              {startIcon}
            </Box>
          )}
          <Tooltip title={title}>
            <Box
              component="span"
              sx={{
                color: 'var(--nav-item-color)',
                flexGrow: 1,
                fontFamily: (theme) => theme.typography.fontFamily,
                fontSize: isSubMenu ? 14 : 16,
                fontWeight: isSubMenu ? 500 : 700,
                lineHeight: '24px',
                whiteSpace: 'nowrap',
                ...(active && {
                  color: 'var(--nav-item-active-color)',
                }),
                ...(disabled && {
                  color: 'var(--nav-item-disabled-color)',
                }),
              }}
            >
              {title}
            </Box>
          </Tooltip>
          <SvgIcon
            sx={{
              color: 'var(--nav-item-chevron-color)',
              fontSize: 16,
              ml: 2,
            }}
          >
            {open ? <ChevronDownIcon /> : <ChevronRightIcon />}
          </SvgIcon>
        </ButtonBase>
        <Collapse
          in={open}
          sx={{ mt: 0.5 }}
        >
          <Box sx={{ pl: `${NAV_SUBMENU_GROUP_INDENT}px` }}>{children}</Box>
        </Collapse>
      </li>
    );
  }

  // Leaf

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
        sx={{
          alignItems: 'center',
          borderRadius: 1,
          display: 'flex',
          justifyContent: 'flex-start',
          pl: `${paddingLeft}px`,
          pr: '16px',
          py: '6px',
          textAlign: 'left',
          width: '100%',
          ...(active && {
            ...(depth === 0 && {
              backgroundColor: 'var(--nav-item-active-bg)',
            }),
          }),
          '&:hover': {
            backgroundColor: 'var(--nav-item-hover-bg)',
          },
        }}
        {...linkProps}
      >
        {startIcon && (
          <Box
            component="span"
            sx={iconWrapperSx}
          >
            {startIcon}
          </Box>
        )}
        <Tooltip title={title}>
          <Box
            component="span"
            sx={{
              color: 'var(--nav-item-color)',
              flexGrow: 1,
              fontFamily: (theme) => theme.typography.fontFamily,
              fontSize: isSubMenu ? 14 : 16,
              fontWeight: isSubMenu ? 500 : 700,
              lineHeight: '24px',
              whiteSpace: 'nowrap',
              ...(active && {
                color: 'var(--nav-item-active-color)',
              }),
              ...(disabled && {
                color: 'var(--nav-item-disabled-color)',
              }),
            }}
          >
            {title}
          </Box>
        </Tooltip>
        {label && (
          <Box
            component="span"
            sx={{ ml: 2 }}
          >
            {label}
          </Box>
        )}
      </ButtonBase>
    </li>
  );
};
