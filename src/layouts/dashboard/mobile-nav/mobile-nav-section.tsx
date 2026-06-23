import type { FC, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';

import { MobileNavItem } from './mobile-nav-item';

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
  fontSize: 12,
  fontWeight: 700,
  lineHeight: 1.66,
  letterSpacing: 0.6,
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
}: {
  depth?: number;
  items: Item[];
  pathname?: string | null;
}): JSX.Element[] =>
  items.reduce(
    (acc: JSX.Element[], item) =>
      reduceChildRoutes({
        acc,
        depth,
        item,
        items,
        pathname,
      }),
    []
  );

const reduceChildRoutes = ({
  acc,
  depth,
  item,
  items,
  pathname,
}: {
  acc: JSX.Element[];
  depth: number;
  item: Item;
  items: Item[];
  pathname?: string | null;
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
  const childPathMatch =
    item.items?.some(child => {
      if (child.isSectionTitle || !child.path || !pathname) return false;
      return pathname === child.path || pathname.startsWith(`${child.path}/`);
    }) ?? false;
  const parentActive = partialMatch || childPathMatch;

  if (item.items) {
    acc.push(
      <MobileNavItem
        active={parentActive}
        depth={depth}
        disabled={item.disabled}
        icon={item.icon}
        key={item.title}
        label={item.label}
        open={parentActive}
        title={item.title}
      >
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
          })}
        </Stack>
      </MobileNavItem>
    );
  } else {
    acc.push(
      <MobileNavItem
        active={depth > 0 ? childMatch : exactMatch}
        depth={depth}
        disabled={item.disabled}
        external={item.external}
        icon={item.icon}
        key={item.title}
        label={item.label}
        path={item.path}
        title={item.title}
      />
    );
  }

  return acc;
};

interface MobileNavSectionProps {
  items?: Item[];
  pathname?: string | null;
  subheader?: string | ReactNode;
}

export const MobileNavSection: FC<MobileNavSectionProps> = (props) => {
  const { items = [], pathname, subheader = '', ...other } = props;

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
            fontSize: 14,
            fontWeight: 700,
            lineHeight: 1.66,
            mb: 1,
            ml: 1,
            textTransform: 'uppercase',
          }}
        >
          {subheader}
        </Box>
      )}
      {renderItems({ items, pathname })}
    </Stack>
  );
};
