// Export all Zustand stores
export { useCalendarStore } from './calendar-store';
export { useChatStore } from './chat-store';
export { useKanbanStore } from './kanban-store';
export { useMailStore } from './mail-store';
export { useAuthStore } from './auth-store';
export { useAppStore, useThemeMode } from './app-store';
export { useNotificationStore, useNotificationState, useNotificationActions } from './notification-store';

// Re-export types if needed
export type { CalendarEvent } from 'src/types/calendar';
export type { Contact, Message, Thread } from 'src/types/chat';
export type { Board, CheckItem, Checklist, Column, Comment, Member, Task } from 'src/types/kanban';
export type { Email, Label } from 'src/types/mail';
