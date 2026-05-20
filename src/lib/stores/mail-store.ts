import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { mailApi } from 'src/app/api/mail';
import type { Email, Label } from 'src/types/mail';
import { objFromArray } from 'src/lib/utils/obj-from-array';

interface MailState {
  emails: {
    byId: Record<string, Email>;
    allIds: string[];
  };
  labels: Label[];
}

interface MailActions {
  getLabels: () => Promise<void>;
  getEmails: (params: { label?: string }) => Promise<void>;
  getEmail: (params: { emailId: string }) => Promise<void>;
  reset: () => void;
}

type MailStore = MailState & MailActions;

const initialState: MailState = {
  emails: {
    byId: {},
    allIds: [],
  },
  labels: [],
};

export const useMailStore = create<MailStore>()(
  devtools(
    immer((set) => ({
      ...initialState,

      // Actions
      getLabels: async () => {
        try {
          const labels = await mailApi.getLabels();
          set((state) => {
            state.labels = labels;
          });
        } catch (error) {
          console.error('Failed to get labels:', error);
          throw error;
        }
      },

      getEmails: async (params) => {
        try {
          const emails = await mailApi.getEmails(params);
          set((state) => {
            state.emails.byId = objFromArray(emails);
            state.emails.allIds = Object.keys(state.emails.byId);
          });
        } catch (error) {
          console.error('Failed to get emails:', error);
          throw error;
        }
      },

      getEmail: async (params) => {
        try {
          const email = await mailApi.getEmail(params);
          set((state) => {
            state.emails.byId[email.id] = email;
            
            if (!state.emails.allIds.includes(email.id)) {
              state.emails.allIds.push(email.id);
            }
          });
        } catch (error) {
          console.error('Failed to get email:', error);
          throw error;
        }
      },
      reset: () => {
        set(() => initialState, false, 'reset');
      },
    })),
    { name: 'mail-store' }
  )
);
