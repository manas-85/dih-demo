import type { FC } from 'react';
import { useCallback } from 'react';
import Badge from '@mui/material/Badge';
import IconButton from '@mui/material/IconButton';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/pro-light-svg-icons';
import { useShallow } from 'zustand/shallow';

import { usePopover } from 'src/lib/hooks/use-popover';
import { useNotificationStore } from '@/lib/stores/notification-store';
import { useNotifications } from '@/providers/notifications';
import { notificationApi } from '@/lib/api/notifications';

import { NotificationsPopover } from './notifications-popover';

export const NotificationsButton: FC = () => {
  const popover = usePopover<HTMLButtonElement>();

  // Get state from Zustand store - use useShallow to prevent infinite loops
  const { notifications, unreadCount, isConnected } = useNotificationStore(
    useShallow((state) => ({
      notifications: state.notifications,
      unreadCount: state.unreadCount,
      isConnected: state.isConnected,
    }))
  );

  // Get actions from store - use useShallow for consistency
  const { markAsRead, markAllAsRead, removeNotification } = useNotificationStore(
    useShallow((state) => ({
      markAsRead: state.markAsRead,
      markAllAsRead: state.markAllAsRead,
      removeNotification: state.removeNotification,
    }))
  );

  // Get provider actions
  const { loadMore } = useNotifications();

  // Handle mark as read with API call
  const handleMarkAsRead = useCallback(
    async (id: string) => {
      try {
        await notificationApi.markAsRead(id);
        markAsRead(id);
      } catch (error) {
        console.error('Failed to mark notification as read:', error);
      }
    },
    [markAsRead]
  );

  // Handle mark all as read with API call
  const handleMarkAllAsRead = useCallback(async () => {
    try {
      await notificationApi.markAllAsRead();
      markAllAsRead();
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  }, [markAllAsRead]);

  // Handle remove notification with API call
  const handleRemoveOne = useCallback(
    async (id: string) => {
      try {
        await notificationApi.deleteNotification(id);
        removeNotification(id);
      } catch (error) {
        console.error('Failed to delete notification:', error);
      }
    },
    [removeNotification]
  );

  return (
    <>
      <Tooltip title="Notifications">
        <IconButton
          ref={popover.anchorRef}
          onClick={popover.handleOpen}
        >
          <Badge
            color="error"
            badgeContent={unreadCount}
            max={99}
          >
            <SvgIcon sx={{ fontSize: { xs: 20, lg: 24 } }}>
              <FontAwesomeIcon icon={faBell} />
            </SvgIcon>
          </Badge>
        </IconButton>
      </Tooltip>
      <NotificationsPopover
        anchorEl={popover.anchorRef.current}
        notifications={notifications}
        onClose={popover.handleClose}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        onRemoveOne={handleRemoveOne}
        onLoadMore={loadMore}
        open={popover.open}
        isConnected={isConnected}
      />
    </>
  );
};
