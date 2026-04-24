import type { FC } from 'react';
import { formatDistanceToNow } from 'date-fns';
import User01Icon from '@untitled-ui/icons-react/build/esm/User01';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import CheckIcon from '@untitled-ui/icons-react/build/esm/Check';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import Mail04Icon from '@untitled-ui/icons-react/build/esm/Mail04';

import { useShallow } from 'zustand/shallow';
import { Scrollbar } from 'src/components/scrollbar';
import { useNotificationStore } from '@/lib/stores/notification-store';
import type { NotificationItem, NotificationCategory } from '@/types/notifications';

// Category icons mapping
const categoryIcons: Record<NotificationCategory, string> = {
  Ticket: '🎫',
  Asset: '📦',
  Location: '📍',
  User: '👤',
  System: '⚙️',
  Report: '📊',
};

// Category colors mapping
const categoryColors: Record<NotificationCategory, string> = {
  Ticket: '#FFDDC1',
  Asset: '#C9E4E7',
  Location: '#D4A5A5',
  User: '#F9EBB2',
  System: '#E8E8E8',
  Report: '#FFD1DC',
};

interface NotificationsPopoverProps {
  anchorEl: null | Element;
  notifications: NotificationItem[];
  onClose?: () => void;
  onMarkAsRead?: (id: string) => void;
  onMarkAllAsRead?: () => void;
  onRemoveOne?: (id: string) => void;
  onLoadMore?: () => void;
  open?: boolean;
  isConnected?: boolean;
}

export const NotificationsPopover: FC<NotificationsPopoverProps> = (props) => {
  const {
    anchorEl,
    notifications,
    onClose,
    onMarkAsRead,
    onMarkAllAsRead,
    onRemoveOne,
    onLoadMore,
    open = false,
    isConnected = false,
    ...other
  } = props;

  const { isLoading, hasMore, unreadCount } = useNotificationStore(
    useShallow((state) => ({
      isLoading: state.isLoading,
      hasMore: state.hasMore,
      unreadCount: state.unreadCount,
    }))
  );

  const isEmpty = notifications.length === 0;

  const handleNotificationClick = (notification: NotificationItem) => {
    // Mark as read on click
    if (!notification.isRead && onMarkAsRead) {
      onMarkAsRead(notification.id);
    }

    // Navigate to action URL if present
    if (notification.actionUrl) {
      onClose?.();
      window.location.href = notification.actionUrl;
    }
  };

  return (
    <Popover
      anchorEl={anchorEl}
      anchorOrigin={{
        horizontal: 'left',
        vertical: 'bottom',
      }}
      disableScrollLock
      onClose={onClose}
      open={open}
      PaperProps={{ sx: { width: 380 } }}
      {...other}
    >
      {/* Header */}
      <Stack
        alignItems="center"
        direction="row"
        justifyContent="space-between"
        spacing={2}
        sx={{
          px: 3,
          py: 2,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography color="inherit" variant="h6">
            Notifications
          </Typography>
          {/* Connection status indicator */}
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: isConnected ? 'success.main' : 'grey.400',
            }}
            title={isConnected ? 'Connected' : 'Disconnected'}
          />
        </Stack>
        {unreadCount > 0 && (
          <Tooltip title="Mark all as read">
            <IconButton onClick={onMarkAllAsRead} size="small" color="inherit">
              <SvgIcon>
                <Mail04Icon />
              </SvgIcon>
            </IconButton>
          </Tooltip>
        )}
      </Stack>

      {/* Notification list */}
      {isEmpty && !isLoading ? (
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography variant="subtitle2" color="text.secondary">
            There are no notifications
          </Typography>
        </Box>
      ) : (
        <Scrollbar sx={{ maxHeight: 400 }}>
          <List disablePadding>
            {notifications.map((notification) => (
              <NotificationListItem
                key={notification.id}
                notification={notification}
                onClick={() => handleNotificationClick(notification)}
                onMarkAsRead={() => onMarkAsRead?.(notification.id)}
                onRemove={() => onRemoveOne?.(notification.id)}
              />
            ))}
          </List>

          {/* Load more button */}
          {hasMore && (
            <Box sx={{ p: 2, textAlign: 'center' }}>
              <Button
                variant="text"
                onClick={onLoadMore}
                disabled={isLoading}
                startIcon={isLoading ? <CircularProgress size={16} /> : null}
              >
                {isLoading ? 'Loading...' : 'Load more'}
              </Button>
            </Box>
          )}

          {/* Loading indicator */}
          {isLoading && notifications.length === 0 && (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress size={24} />
            </Box>
          )}
        </Scrollbar>
      )}
    </Popover>
  );
};

// ============================================================================
// Notification List Item Component
// ============================================================================

interface NotificationListItemProps {
  notification: NotificationItem;
  onClick: () => void;
  onMarkAsRead: () => void;
  onRemove: () => void;
}

const NotificationListItem: FC<NotificationListItemProps> = ({
  notification,
  onClick,
  onMarkAsRead,
  onRemove,
}) => {
  const createdAt = formatDistanceToNow(new Date(notification.createdAt), {
    addSuffix: true,
  });

  return (
    <ListItem
      divider
      sx={{
        alignItems: 'flex-start',
        cursor: notification.actionUrl ? 'pointer' : 'default',
        backgroundColor: notification.isRead
          ? 'transparent'
          : (theme) => alpha(theme.palette.primary.main, 0.04),
        '&:hover': {
          backgroundColor: 'action.hover',
        },
        '& .MuiListItemSecondaryAction-root': {
          top: '24%',
        },
      }}
      onClick={onClick}
      secondaryAction={
        <Stack direction="row" spacing={0.5}>
          {!notification.isRead && (
            <Tooltip title="Mark as read">
              <IconButton
                edge="end"
                onClick={(e) => {
                  e.stopPropagation();
                  onMarkAsRead();
                }}
                size="small"
              >
                <SvgIcon fontSize="small">
                  <CheckIcon />
                </SvgIcon>
              </IconButton>
            </Tooltip>
          )}
          <Tooltip title="Remove">
            <IconButton
              edge="end"
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              size="small"
            >
              <SvgIcon fontSize="small">
                <XIcon />
              </SvgIcon>
            </IconButton>
          </Tooltip>
        </Stack>
      }
    >
      <ListItemAvatar sx={{ mt: 0.5 }}>
        <Avatar
          sx={{
            backgroundColor: categoryColors[notification.category] || '#E5E7EB',
            fontSize: '1.25rem',
          }}
        >
          {categoryIcons[notification.category] || '🔔'}
        </Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={
          <Box
            sx={{
              alignItems: 'center',
              display: 'flex',
              flexWrap: 'wrap',
            }}
          >
            <Typography
              sx={{ mr: 0.5, fontWeight: notification.isRead ? 400 : 600 }}
              variant="subtitle2"
            >
              {notification.title}
            </Typography>
          </Box>
        }
        secondary={
          <Stack spacing={0.5}>
            <Typography
              color="text.secondary"
              variant="body2"
              sx={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {notification.message}
            </Typography>
            <Typography color="text.secondary" variant="caption">
              {createdAt}
            </Typography>
          </Stack>
        }
        sx={{ my: 0, pr: 6 }}
      />
    </ListItem>
  );
};
