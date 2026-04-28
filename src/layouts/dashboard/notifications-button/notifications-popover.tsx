import { memo, useState, useMemo, type FC } from 'react';
import { formatDistanceToNow } from 'date-fns';
import XIcon from '@untitled-ui/icons-react/build/esm/X';
import CheckIcon from '@untitled-ui/icons-react/build/esm/Check';
import Settings04Icon from '@untitled-ui/icons-react/build/esm/Settings04';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';

import { useShallow } from 'zustand/shallow';
import { Scrollbar } from 'src/components/scrollbar';
import { useNotificationStore } from '@/lib/stores/notification-store';
import type { NotificationItem, NotificationCategory } from '@/types/notifications';

type NotificationTab = 'all' | 'unread' | 'assigned';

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

  const [activeTab, setActiveTab] = useState<NotificationTab>('all');

  const { isLoading, hasMore, unreadCount } = useNotificationStore(
    useShallow((state) => ({
      isLoading: state.isLoading,
      hasMore: state.hasMore,
      unreadCount: state.unreadCount,
    }))
  );

  // Compute counts and filtered notifications
  const { allCount, assignedCount, filteredNotifications } = useMemo(() => {
    const unread = notifications.filter((n) => !n.isRead);
    // "Assigned" = Ticket category notifications containing "assigned" in title/message
    const assigned = notifications.filter(
      (n) =>
        n.category === 'Ticket' &&
        (n.title.toLowerCase().includes('assigned') ||
          n.message.toLowerCase().includes('assigned'))
    );

    let filtered: NotificationItem[];
    switch (activeTab) {
      case 'unread':
        filtered = unread;
        break;
      case 'assigned':
        filtered = assigned;
        break;
      default:
        filtered = notifications;
    }

    return {
      allCount: notifications.length,
      assignedCount: assigned.length,
      filteredNotifications: filtered,
    };
  }, [notifications, activeTab]);

  const isEmpty = filteredNotifications.length === 0;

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
      PaperProps={{ sx: { width: 420 } }}
      {...other}
    >
      {/* Header */}
      <Stack
        alignItems="center"
        direction="row"
        justifyContent="space-between"
        sx={{
          px: 2,
          py: 1.5,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          <Typography color="inherit" variant="h6" fontWeight={600}>
            Notifications
          </Typography>
          {unreadCount > 0 && (
            <Box
              sx={{
                px: 1,
                py: 0.25,
                borderRadius: 1,
                backgroundColor: 'primary.lighter',
                color: 'primary.main',
              }}
            >
              <Typography variant="caption" fontWeight={600}>
                {unreadCount} new
              </Typography>
            </Box>
          )}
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
        <Stack direction="row" alignItems="center" spacing={0.5}>
          {unreadCount > 0 && (
            <Link
              component="button"
              variant="body2"
              onClick={onMarkAllAsRead}
              sx={{ textDecoration: 'none', cursor: 'pointer' }}
            >
              Mark all read
            </Link>
          )}
          <Tooltip title="Notification settings">
            <IconButton size="small" color="inherit">
              <SvgIcon fontSize="small">
                <Settings04Icon />
              </SvgIcon>
            </IconButton>
          </Tooltip>
          <IconButton size="small" onClick={onClose} color="inherit">
            <SvgIcon fontSize="small">
              <XIcon />
            </SvgIcon>
          </IconButton>
        </Stack>
      </Stack>

      {/* Tabs */}
      <Box sx={{ px: 2 }}>
        <Tabs
          value={activeTab}
          onChange={(_, value) => setActiveTab(value)}
          sx={{
            minHeight: 40,
            '& .MuiTabs-indicator': {
              display: 'none',
            },
            '& .MuiTab-root': {
              minHeight: 36,
              minWidth: 'auto',
              px: 1.5,
              py: 0.5,
              mr: 1,
              borderRadius: 1,
              textTransform: 'none',
              fontWeight: 500,
              color: 'text.secondary',
              '&.Mui-selected': {
                color: 'primary.main',
                backgroundColor: 'primary.lighter',
              },
            },
          }}
        >
          <Tab
            value="all"
            label={
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <span>All</span>
                <Box
                  component="span"
                  sx={{
                    px: 0.75,
                    py: 0.125,
                    borderRadius: 0.5,
                    backgroundColor:
                      activeTab === 'all' ? 'primary.main' : 'grey.200',
                    color: activeTab === 'all' ? 'white' : 'text.secondary',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                >
                  {allCount}
                </Box>
              </Stack>
            }
          />
          <Tab
            value="unread"
            label={
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <span>Unread</span>
                <Box
                  component="span"
                  sx={{
                    px: 0.75,
                    py: 0.125,
                    borderRadius: 0.5,
                    backgroundColor:
                      activeTab === 'unread' ? 'primary.main' : 'grey.200',
                    color: activeTab === 'unread' ? 'white' : 'text.secondary',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                >
                  {unreadCount}
                </Box>
              </Stack>
            }
          />
          <Tab
            value="assigned"
            label={
              <Stack direction="row" alignItems="center" spacing={0.5}>
                <span>Assigned</span>
                <Box
                  component="span"
                  sx={{
                    px: 0.75,
                    py: 0.125,
                    borderRadius: 0.5,
                    backgroundColor:
                      activeTab === 'assigned' ? 'primary.main' : 'grey.200',
                    color: activeTab === 'assigned' ? 'white' : 'text.secondary',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                >
                  {assignedCount}
                </Box>
              </Stack>
            }
          />
        </Tabs>
      </Box>

      <Divider />

      {/* Notification list */}
      {isEmpty && !isLoading ? (
        <Box sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="subtitle2" color="text.secondary">
            No notifications
          </Typography>
        </Box>
      ) : (
        <Scrollbar sx={{ maxHeight: 320 }}>
          <List disablePadding>
            {filteredNotifications.map((notification) => (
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
          {hasMore && activeTab === 'all' && (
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
          {isLoading && filteredNotifications.length === 0 && (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress size={24} />
            </Box>
          )}
        </Scrollbar>
      )}

      {/* Footer */}
      <Divider />
      <Stack
        direction="row"
        justifyContent="space-between"
        sx={{ px: 2, py: 1.5 }}
      >
        <Link
          href="/dashboard/notifications"
          variant="body2"
          color="primary"
          sx={{ textDecoration: 'none' }}
        >
          View all notifications
        </Link>
        <Link
          href="/dashboard/preferences"
          variant="body2"
          color="text.secondary"
          sx={{ textDecoration: 'none' }}
        >
          Notification settings
        </Link>
      </Stack>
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

const NotificationListItem: FC<NotificationListItemProps> = memo(function NotificationListItem({
  notification,
  onClick,
  onMarkAsRead,
  onRemove,
}) {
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
        disableTypography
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
});
