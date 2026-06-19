import type { FC, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';

import { SideNavItem } from './side-nav-item';

interface Item {
  disabled?: boolean;
  external?: boolean;
  icon?: ReactNode;
  items?: Item[];
  label?: ReactNode;
  path?: string;
  title: string;
}

function isChildNavItemActive(pathname: string | null | undefined, item: Item, siblings: Item[]): boolean {
  if (!item.path || !pathname) return false;

  const matches = pathname === item.path || pathname.startsWith(`${item.path}/`);
  if (!matches) return false;

  return !siblings.some(sibling => {
    if (!sibling.path || sibling.path === item.path || sibling.path.length <= item.path!.length) {
      return false;
    }

    return pathname === sibling.path || pathname.startsWith(`${sibling.path}/`);
  });
}

const renderItems = ({
  depth = 0,
  items,
  pathname,
  drawerOpen,
  hovered,
  handleHoverToggle,
}: {
  depth?: number;
  items: Item[];
  pathname?: string | null;
  drawerOpen: boolean;
  hovered: boolean;
  handleHoverToggle: () => void;
}): JSX.Element[] => {
  return items.reduce(
    (acc: JSX.Element[], item) =>
      reduceChildRoutes({
        acc,
        depth,
        item,
        items,
        pathname,
        drawerOpen,
        hovered,
        handleHoverToggle,
      }),
    []
  );
};

const reduceChildRoutes = ({
  acc,
  depth,
  item,
  items,
  pathname,
  drawerOpen,
  hovered,
  handleHoverToggle,
}: {
  acc: JSX.Element[];
  depth: number;
  item: Item;
  items: Item[];
  pathname?: string | null;
  drawerOpen: boolean;
  hovered: boolean;
  handleHoverToggle: () => void;
}): Array<JSX.Element> => {
  const checkPath = !!(item.path && pathname);
  const partialMatch = checkPath ? pathname.includes(item.path!) : false;
  const exactMatch = checkPath ? pathname === item.path : false;
  const childMatch = depth > 0 && isChildNavItemActive(pathname, item, items);
  let parentMatch = false;

  switch (true) {
    case pathname?.split('/')[2] === undefined && item.title === 'Dashboard': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'my-tasks' && item.title === 'Tasks': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'my-projects' && item.title === 'Projects': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === '' && item.title === 'Locations': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'ecommerce' && item.title === 'Work Orders': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'projects' && item.title === 'Projects': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'user-group' && item.title === 'Users & Groups': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'audit-log' && item.title === 'Audit Log': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'role-permission' && item.title === 'Roles and Permissions': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'licenses' && item.title === 'Licenses': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'batches' && item.title === 'Batches': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'orchestrator' && item.title === 'Orchestrator': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'augment-ai' && item.title === 'AI Suite': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'analyzer' && item.title === 'Analyzer': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'locations' && item.title === 'Locations': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'event-logs' && item.title === 'Events': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'mail' && item.title === 'Messages': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'templates' && item.title === 'Templates': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'tickets' && item.title === 'Tickets': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'atlas' && item.title === 'Atlas': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'hub' && item.title === 'Hub': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'triage' && item.title === 'Triage': {
      parentMatch = true;
      break;
    }

    case pathname?.split('/')[2] === 'assets' && item.title === 'Assets': {
      parentMatch = true;
      break;
    }

    case pathname?.split('/')[2] === 'preferences' && item.title === 'Preferences': {
      parentMatch = true;
      break;
    }
    default:
      parentMatch = false;
  }

  if (item.items) {
    acc.push(
      <SideNavItem
        //active={partialMatch}
        active={parentMatch}
        depth={depth}
        disabled={item.disabled}
        icon={item.icon}
        key={item.title}
        label={item.label}
        //open={partialMatch}
        open={parentMatch}
        title={item.title}
        drawerOpen={drawerOpen}
        hovered={hovered}
        handleHoverToggle={handleHoverToggle}
      >
        {(drawerOpen || hovered) && (
          <Stack
            component="ul"
            spacing={0.5}
            sx={{
              listStyle: 'none',
              m: 0,
              p: 0,
            }}
          >
            {renderItems({
              depth: depth + 1,
              items: item.items,
              pathname,
              drawerOpen,
              hovered,
              handleHoverToggle,
            })}
          </Stack>
        )}
      </SideNavItem>
    );
  } else {
    acc.push(
      <SideNavItem
        active={depth ? childMatch : parentMatch}
        depth={depth}
        disabled={item.disabled}
        external={item.external}
        icon={item.icon}
        key={item.title}
        label={item.label}
        path={item.path}
        title={item.title}
        drawerOpen={drawerOpen}
        hovered={hovered}
        handleHoverToggle={handleHoverToggle}
      />
    );
  }
  return acc;
};

interface SideNavSectionProps {
  items?: Item[];
  pathname?: string | null;
  subheader?: string | ReactNode;
  drawerOpen: boolean;
  hovered: boolean;
  handleHoverToggle: () => void;
}

export const SideNavSection: FC<SideNavSectionProps> = (props) => {
  const { items = [], pathname, subheader = '', drawerOpen, hovered, handleHoverToggle, ...other } = props;

  return (
    <Stack
      component="ul"
      spacing={0.5}
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
      }}
      {...other}
    >
      {subheader && (
        <Box
          component="li"
          sx={{
            color: 'var(--nav-section-title-color)',
            fontSize: 12,
            fontWeight: 700,
            lineHeight: 1.66,
            mb: 1,
            ml: 1,
            textTransform: 'uppercase',
            opacity: drawerOpen ? 1 : 0,
          }}
        >
          {subheader}
        </Box>
      )}
      {renderItems({ items, pathname, drawerOpen, hovered, handleHoverToggle })}
    </Stack>
  );
};
