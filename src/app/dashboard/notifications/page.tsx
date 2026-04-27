'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { formatDistanceToNow, format } from 'date-fns';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import TablePagination from '@mui/material/TablePagination';
import { alpha } from '@mui/material/styles';

import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import CheckIcon from '@untitled-ui/icons-react/build/esm/Check';
import Trash02Icon from '@untitled-ui/icons-react/build/esm/Trash02';
import DotsVerticalIcon from '@untitled-ui/icons-react/build/esm/DotsVertical';
import Mail01Icon from '@untitled-ui/icons-react/build/esm/Mail01';
import Mail04Icon from '@untitled-ui/icons-react/build/esm/Mail04';

import { notificationApi } from '@/lib/api/notifications';
import { useUI } from '@/lib/hooks/use-ui';
import type { NotificationItem, NotificationCategory } from '@/types/notifications';

// Category configuration
const categoryConfig: Record<NotificationCategory, { icon: string; color: string; label: string }> = {
  Ticket: { icon: '🎫', color: '#FFDDC1', label: 'Tickets' },
  Asset: { icon: '📦', color: '#C9E4E7', label: 'Assets' },
  Location: { icon: '📍', color: '#D4A5A5', label: 'Locations' },
  User: { icon: '👤', color: '#F9EBB2', label: 'Users' },
  System: { icon: '⚙️', color: '#E8E8E8', label: 'System' },
  Report: { icon: '📊', color: '#FFD1DC', label: 'Reports' },
};

const allCategories: Array<NotificationCategory | 'all'> = [
  'all',
  'Ticket',
  'Asset',
  'Location',
  'User',
  'System',
  'Report',
];

const Page = () => {
  const { showSnackbar } = useUI();

  // State
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<NotificationCategory | 'all'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [activeNotificationId, setActiveNotificationId] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [unreadCount, setUnreadCount] = useState(0);

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await notificationApi.getNotifications({
        skip: page * rowsPerPage,
        take: rowsPerPage,
      });
      setNotifications(response.items);
      setTotalCount(response.totalCount);
      setUnreadCount(response.unreadCount);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      showSnackbar('error', 'Failed to load notifications');
    } finally {
      setIsLoading(false);
    }
  }, [showSnackbar, page, rowsPerPage]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Pagination handlers
  const handlePageChange = (_: unknown, newPage: number) => {
    setPage(newPage);
    setSelectedIds(new Set()); // Clear selection on page change
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0); // Reset to first page
    setSelectedIds(new Set());
  };

  // Filtered notifications
  const filteredNotifications = useMemo(() => {
    let filtered = notifications;

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((n) => n.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.title.toLowerCase().includes(query) ||
          n.message.toLowerCase().includes(query)
      );
    }

    return filtered;
  }, [notifications, selectedCategory, searchQuery]);

  // Category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: notifications.length };
    for (const category of Object.keys(categoryConfig)) {
      counts[category] = notifications.filter((n) => n.category === category).length;
    }
    return counts;
  }, [notifications]);

  // Handlers
  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      showSnackbar('error', 'Failed to mark as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, isRead: true, readAt: n.readAt ?? new Date().toISOString() }))
      );
      setUnreadCount(0);
      showSnackbar('success', 'All notifications marked as read');
    } catch (error) {
      showSnackbar('error', 'Failed to mark all as read');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await notificationApi.deleteNotification(id);
      const notification = notifications.find((n) => n.id === id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setTotalCount((prev) => prev - 1);
      if (notification && !notification.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
      showSnackbar('success', 'Notification deleted');
    } catch (error) {
      showSnackbar('error', 'Failed to delete notification');
    }
    handleCloseMenu();
  };

  const handleBulkMarkAsRead = async () => {
    if (selectedIds.size === 0) return;
    try {
      await Promise.all(
        Array.from(selectedIds).map((id) => notificationApi.markAsRead(id))
      );
      setNotifications((prev) =>
        prev.map((n) =>
          selectedIds.has(n.id) ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
        )
      );
      const unreadSelected = notifications.filter(
        (n) => selectedIds.has(n.id) && !n.isRead
      ).length;
      setUnreadCount((prev) => Math.max(0, prev - unreadSelected));
      setSelectedIds(new Set());
      showSnackbar('success', `${selectedIds.size} notifications marked as read`);
    } catch (error) {
      showSnackbar('error', 'Failed to mark selected as read');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    try {
      await Promise.all(
        Array.from(selectedIds).map((id) => notificationApi.deleteNotification(id))
      );
      const unreadSelected = notifications.filter(
        (n) => selectedIds.has(n.id) && !n.isRead
      ).length;
      setNotifications((prev) => prev.filter((n) => !selectedIds.has(n.id)));
      setTotalCount((prev) => prev - selectedIds.size);
      setUnreadCount((prev) => Math.max(0, prev - unreadSelected));
      showSnackbar('success', `${selectedIds.size} notifications deleted`);
      setSelectedIds(new Set());
    } catch (error) {
      showSnackbar('error', 'Failed to delete selected notifications');
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredNotifications.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredNotifications.map((n) => n.id)));
    }
  };

  const handleOpenMenu = (event: React.MouseEvent<HTMLElement>, id: string) => {
    event.stopPropagation();
    setMenuAnchor(event.currentTarget);
    setActiveNotificationId(id);
  };

  const handleCloseMenu = () => {
    setMenuAnchor(null);
    setActiveNotificationId(null);
  };

  const handleNotificationClick = (notification: NotificationItem) => {
    if (!notification.isRead) {
      handleMarkAsRead(notification.id);
    }
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
        <Stack>
          <Typography variant="h4">Notifications</Typography>
          <Typography variant="body2" color="text.secondary">
            {unreadCount} unread of {totalCount} total notifications
          </Typography>
        </Stack>
        <Stack direction="row" spacing={1}>
          {selectedIds.size > 0 ? (
            <>
              <Button
                variant="outlined"
                size="small"
                startIcon={<SvgIcon fontSize="small"><Mail04Icon /></SvgIcon>}
                onClick={handleBulkMarkAsRead}
              >
                Mark as Read ({selectedIds.size})
              </Button>
              <Button
                variant="outlined"
                color="error"
                size="small"
                startIcon={<SvgIcon fontSize="small"><Trash02Icon /></SvgIcon>}
                onClick={handleBulkDelete}
              >
                Delete ({selectedIds.size})
              </Button>
            </>
          ) : (
            <Button
              variant="outlined"
              size="small"
              startIcon={<SvgIcon fontSize="small"><Mail04Icon /></SvgIcon>}
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0}
            >
              Mark All as Read
            </Button>
          )}
        </Stack>
      </Stack>

      <Card>
        {/* Search and Filters */}
        <CardContent sx={{ pb: 0 }}>
          <Stack direction="row" spacing={2} alignItems="center" mb={2}>
            <TextField
              placeholder="Search notifications..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              size="small"
              sx={{ width: 300 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SvgIcon fontSize="small" color="action">
                      <SearchMdIcon />
                    </SvgIcon>
                  </InputAdornment>
                ),
              }}
            />
            {selectedIds.size > 0 && (
              <Typography variant="body2" color="text.secondary">
                {selectedIds.size} selected
              </Typography>
            )}
          </Stack>

          {/* Category Tabs */}
          <Tabs
            value={selectedCategory}
            onChange={(_, value) => setSelectedCategory(value)}
            sx={{
              '& .MuiTabs-indicator': {
                height: 3,
                borderRadius: '3px 3px 0 0',
              },
            }}
          >
            {allCategories.map((category) => (
              <Tab
                key={category}
                value={category}
                label={
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <span>
                      {category === 'all' ? 'All' : categoryConfig[category].label}
                    </span>
                    <Chip
                      label={categoryCounts[category] || 0}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: '0.75rem',
                        backgroundColor:
                          selectedCategory === category ? 'primary.main' : 'grey.200',
                        color: selectedCategory === category ? 'white' : 'text.secondary',
                      }}
                    />
                  </Stack>
                }
                sx={{ textTransform: 'none' }}
              />
            ))}
          </Tabs>
        </CardContent>

        <Divider />

        {/* Notification List */}
        {isLoading ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <CircularProgress />
          </Box>
        ) : filteredNotifications.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No notifications found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {searchQuery
                ? 'Try adjusting your search query'
                : 'You have no notifications in this category'}
            </Typography>
          </Box>
        ) : (
          <>
            {/* Select All Header */}
            <Stack
              direction="row"
              alignItems="center"
              sx={{ px: 2, py: 1, backgroundColor: 'grey.50' }}
            >
              <Checkbox
                checked={
                  filteredNotifications.length > 0 &&
                  selectedIds.size === filteredNotifications.length
                }
                indeterminate={
                  selectedIds.size > 0 && selectedIds.size < filteredNotifications.length
                }
                onChange={handleSelectAll}
                size="small"
              />
              <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                Showing {filteredNotifications.length} of {totalCount} notifications
              </Typography>
            </Stack>

            <Divider />

            <List disablePadding>
              {filteredNotifications.map((notification, index) => {
                const config = categoryConfig[notification.category];
                const isSelected = selectedIds.has(notification.id);

                return (
                  <ListItem
                    key={notification.id}
                    disablePadding
                    divider={index < filteredNotifications.length - 1}
                    secondaryAction={
                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        {!notification.isRead && (
                          <Tooltip title="Mark as read">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleMarkAsRead(notification.id);
                              }}
                            >
                              <SvgIcon fontSize="small">
                                <CheckIcon />
                              </SvgIcon>
                            </IconButton>
                          </Tooltip>
                        )}
                        <IconButton
                          size="small"
                          onClick={(e) => handleOpenMenu(e, notification.id)}
                        >
                          <SvgIcon fontSize="small">
                            <DotsVerticalIcon />
                          </SvgIcon>
                        </IconButton>
                      </Stack>
                    }
                    sx={{
                      backgroundColor: notification.isRead
                        ? 'transparent'
                        : (theme) => alpha(theme.palette.primary.main, 0.04),
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 40, ml: 1 }}>
                      <Checkbox
                        checked={isSelected}
                        onChange={() => handleToggleSelect(notification.id)}
                        size="small"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </ListItemIcon>
                    <ListItemButton
                      onClick={() => handleNotificationClick(notification)}
                      sx={{ py: 2 }}
                    >
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            backgroundColor: config?.color || '#E5E7EB',
                            fontSize: '1.25rem',
                          }}
                        >
                          {config?.icon || '🔔'}
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Typography
                              variant="subtitle2"
                              sx={{ fontWeight: notification.isRead ? 400 : 600 }}
                            >
                              {notification.title}
                            </Typography>
                            <Chip
                              label={notification.category}
                              size="small"
                              sx={{
                                height: 20,
                                fontSize: '0.7rem',
                                backgroundColor: config?.color || 'grey.200',
                              }}
                            />
                            {!notification.isRead && (
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  backgroundColor: 'primary.main',
                                }}
                              />
                            )}
                          </Stack>
                        }
                        secondary={
                          <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                              }}
                            >
                              {notification.message}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatDistanceToNow(new Date(notification.createdAt), {
                                addSuffix: true,
                              })}{' '}
                              · {format(new Date(notification.createdAt), 'MMM d, yyyy h:mm a')}
                            </Typography>
                          </Stack>
                        }
                      />
                    </ListItemButton>
                  </ListItem>
                );
              })}
            </List>

            {/* Pagination */}
            <Divider />
            <TablePagination
              component="div"
              count={totalCount}
              page={page}
              onPageChange={handlePageChange}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleRowsPerPageChange}
              rowsPerPageOptions={[10, 25, 50, 100]}
              labelRowsPerPage="Per page:"
              sx={{
                borderTop: 'none',
                '& .MuiTablePagination-toolbar': {
                  px: 2,
                },
              }}
            />
          </>
        )}
      </Card>

      {/* Context Menu */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={handleCloseMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {activeNotificationId && (
          <>
            {!notifications.find((n) => n.id === activeNotificationId)?.isRead && (
              <MenuItem
                onClick={() => {
                  handleMarkAsRead(activeNotificationId);
                  handleCloseMenu();
                }}
              >
                <ListItemIcon>
                  <SvgIcon fontSize="small">
                    <Mail01Icon />
                  </SvgIcon>
                </ListItemIcon>
                Mark as read
              </MenuItem>
            )}
            <MenuItem
              onClick={() => handleDelete(activeNotificationId)}
              sx={{ color: 'error.main' }}
            >
              <ListItemIcon>
                <SvgIcon fontSize="small" color="error">
                  <Trash02Icon />
                </SvgIcon>
              </ListItemIcon>
              Delete
            </MenuItem>
          </>
        )}
      </Menu>
    </Box>
  );
};

export default Page;
