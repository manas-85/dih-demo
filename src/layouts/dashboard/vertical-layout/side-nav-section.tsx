import type { FC, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';

import { paths as pathSchema } from 'src/paths';
import { SideNavItem } from './side-nav-item';

interface Item {
  disabled?: boolean;
  external?: boolean;
  icon?: ReactNode;
  items?: Item[];
  isSectionTitle?: boolean;
  label?: ReactNode;
  path?: string;
  title: string;
}

const navSubmenuTitleSx = {
  color: 'var(--nav-section-title-color)',
  fontFamily: 'Arial, Helvetica, sans-serif',
  fontSize: 11,
  fontWeight: 700,
  lineHeight: 1.4,
  letterSpacing: 1.2,
  textTransform: 'uppercase',
  listStyle: 'none',
  mb: 0.5,
} as const;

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
  if (item.isSectionTitle) {
    acc.push(
      <Box
        component="li"
        key={`section-${item.title}`}
        sx={{
          ...navSubmenuTitleSx,
          mt: acc.length > 0 ? 1.5 : 0,
        }}
      >
        {item.title}
      </Box>
    );
    return acc;
  }

  const checkPath = !!(item.path && pathname);
  const partialMatch = checkPath ? pathname.includes(item.path!) : false;
  const exactMatch = checkPath ? pathname === item.path : false;
  const childMatch = depth > 0 && isChildNavItemActive(pathname, item, items);
  let parentMatch = false;

  switch (true) {
    case pathname?.split('/')[2] === 'home' && item.title === 'Home': {
      parentMatch = true;
      break;
    }
    case pathname === pathSchema.dashboard.index && item.title === 'Home': {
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
    case pathname?.split('/')[2] === 'mail' && (item.title === 'Messages' || item.title === 'Inbox'): {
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
    case pathname?.split('/')[2] === 'user-group' && item.title === 'Team': {
      parentMatch = true;
      break;
    }
    case pathname?.split('/')[2] === 'profile-settings' && item.title === 'Settings': {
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
            spacing={0.25}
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
  count?: number;
  dividerBefore?: boolean;
  items?: Item[];
  pathname?: string | null;
  subheader?: string | ReactNode;
  drawerOpen: boolean;
  hovered: boolean;
  handleHoverToggle: () => void;
}

export const SideNavSection: FC<SideNavSectionProps> = (props) => {
  const {
    count,
    dividerBefore = false,
    items = [],
    pathname,
    subheader = '',
    drawerOpen,
    hovered,
    handleHoverToggle,
    ...other
  } = props;

  const sectionCount = count ?? items.length;

  return (
    <Stack
      component="ul"
      spacing={0.25}
      sx={{
        listStyle: 'none',
        m: 0,
        p: 0,
        ...(dividerBefore && {
          borderTop: '1px solid',
          borderTopColor: 'var(--nav-border-color)',
          pt: 2,
          mt: 0.5,
        }),
      }}
      {...other}
    >
      {subheader && (
        <Box
          component="li"
          sx={{
            alignItems: 'center',
            color: 'var(--nav-section-title-color)',
            display: 'flex',
            fontFamily: 'Arial, Helvetica, sans-serif',
            fontSize: 11,
            fontWeight: 700,
            justifyContent: 'space-between',
            letterSpacing: 1.2,
            lineHeight: 1.4,
            mb: 1,
            ml: 0.5,
            mr: 0.5,
            mt: dividerBefore ? 0 : 0.5,
            opacity: drawerOpen || hovered ? 1 : 0,
            textTransform: 'uppercase',
          }}
        >
          <Box component="span">{subheader}</Box>
          <Box
            component="span"
            sx={{
              color: 'var(--nav-section-title-color)',
              fontSize: 11,
              fontWeight: 600,
              opacity: 0.65,
            }}
          >
            {sectionCount}
          </Box>
        </Box>
      )}
      {renderItems({ items, pathname, drawerOpen, hovered, handleHoverToggle })}
    </Stack>
  );
};
