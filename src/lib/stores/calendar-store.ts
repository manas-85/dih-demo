import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { calendarApi } from 'src/app/api/calendar';
import type { CalendarEvent } from 'src/types/calendar';

interface CalendarState {
  events: CalendarEvent[];
}

interface CalendarActions {
  getEvents: () => Promise<void>;
  createEvent: (params: {
    allDay: boolean;
    description: string;
    end: number;
    start: number;
    title: string;
  }) => Promise<void>;
  updateEvent: (params: {
    eventId: string;
    update: {
      allDay?: boolean;
      description?: string;
      end?: number;
      start?: number;
      title?: string;
    };
  }) => Promise<void>;
  deleteEvent: (params: { eventId: string }) => Promise<void>;
  reset: () => void;
}

type CalendarStore = CalendarState & CalendarActions;

const initialState: CalendarState = {
  events: [],
};

export const useCalendarStore = create<CalendarStore>()(
  devtools(
    immer((set) => ({
      ...initialState,

      // Actions
      getEvents: async () => {
        try {
          const events = await calendarApi.getEvents();
          set((state) => {
            state.events = events;
          });
        } catch (error) {
          console.error('Failed to get events:', error);
          throw error;
        }
      },

      createEvent: async (params) => {
        try {
          const event = await calendarApi.createEvent(params);
          set((state) => {
            state.events.push(event);
          });
        } catch (error) {
          console.error('Failed to create event:', error);
          throw error;
        }
      },

      updateEvent: async (params) => {
        try {
          const event = await calendarApi.updateEvent(params);
          set((state) => {
            state.events = state.events.map((_event) => {
              if (_event.id === event.id) {
                return event;
              }
              return _event;
            });
          });
        } catch (error) {
          console.error('Failed to update event:', error);
          throw error;
        }
      },

      deleteEvent: async (params) => {
        try {
          await calendarApi.deleteEvent(params);
          set((state) => {
            state.events = state.events.filter((event) => event.id !== params.eventId);
          });
        } catch (error) {
          console.error('Failed to delete event:', error);
          throw error;
        }
      },
      reset: () => {
        set(() => initialState, false, 'reset');
      },
    })),
    { name: 'calendar-store' }
  )
);
