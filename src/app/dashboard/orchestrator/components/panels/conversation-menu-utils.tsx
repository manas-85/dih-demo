import React from 'react';
import { MenuItem, Stack, SvgIcon, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faCheck,
  faEllipsisVertical,
  faFolderPlus,
  faPenToSquare,
  faStar,
  faTrash,
} from '@fortawesome/pro-regular-svg-icons';
import type { IconProp } from '@fortawesome/fontawesome-svg-core';

const MENU_ICON_SIZES = {
  menuIconSizeXS: 12,
  menuIconSizeLG: 16,
};

const COMPACT_MENU = {
  ...MENU_ICON_SIZES,
  menuMinWidth: 160,
  menuPaddingY: 0,
};

export const ALL_CHATS_MENU_PROPS = {
  isIconButton: true as const,
  buttonIcon: faEllipsisVertical as IconProp,
  iconButtonColor: 'text.secondary' as const,
  buttonIconSizeXS: 14,
  buttonIconSizeLG: 14,
  ...COMPACT_MENU,
};

export function buildConversationMenuItems({
  onSelect,
  onStar,
  onRename,
  onAddToProject,
  onDelete,
  isStarred = false,
}: {
  onSelect?: () => void;
  onStar?: () => void;
  onRename?: () => void;
  onAddToProject?: () => void;
  onDelete?: () => void;
  isStarred?: boolean;
}) {
  return [
    ...(onSelect
      ? [{ title: 'Select', icon: faCheck as IconProp, onClick: () => onSelect() }]
      : []),
    { title: 'divider', onClick: () => { } },
    {
      title: isStarred ? 'Unstar' : 'Star',
      icon: faStar as IconProp,
      onClick: () => onStar?.(),
    },
    {
      title: 'Rename',
      icon: faPenToSquare as IconProp,
      onClick: () => onRename?.(),
    },
    ...(onAddToProject
      ? [{ title: 'Add to project', icon: faFolderPlus as IconProp, onClick: () => onAddToProject() }]
      : []),
    { title: 'divider', onClick: () => { } },
    {
      title: 'custom',
      onClick: () => { },
      content: (
        <MenuItem
          onClick={() => onDelete?.()}
          sx={{ color: 'error.main' }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <SvgIcon sx={{ fontSize: 16, color: 'error.main' }}>
              <FontAwesomeIcon icon={faTrash as IconProp} />
            </SvgIcon>
            <Typography sx={{ fontWeight: 500, fontSize: 14 }}>
              Delete
            </Typography>
          </Stack>
        </MenuItem>
      ),
    },
  ];
}
