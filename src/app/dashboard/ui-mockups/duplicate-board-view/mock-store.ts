import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import type { Board, CheckItem, Checklist, Column, Comment, Member, Task } from './mockData';
import { mockBoard } from './mockData';

const objFromArray = <T extends { id: string }>(arr: T[]): Record<string, T> => {
  return arr.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<string, T>,
  );
};

let resourceIdCounter = 1;
const createResourceId = (): string => {
  resourceIdCounter += 1;
  return `mock-${Date.now()}-${resourceIdCounter}`;
};

interface MockKanbanState {
  isLoaded: boolean;
  columns: {
    byId: Record<string, Column>;
    allIds: string[];
  };
  tasks: {
    byId: Record<string, Task>;
    allIds: string[];
  };
  members: {
    byId: Record<string, Member>;
    allIds: string[];
  };
}

interface MockKanbanActions {
  getBoard: () => Promise<void>;
  createColumn: (column: Omit<Column, 'id'>) => Promise<void>;
  updateColumn: (column: Column) => Promise<void>;
  clearColumn: (columnId: string) => Promise<void>;
  deleteColumn: (columnId: string) => Promise<void>;
  createTask: (task: Omit<Task, 'id'>) => Promise<void>;
  updateTask: (task: Task) => Promise<void>;
  moveTask: (params: { taskId: string; position: number; columnId?: string }) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  addComment: (params: { taskId: string; comment: Omit<Comment, 'id'> }) => Promise<void>;
  addChecklist: (params: { taskId: string; checklist: Omit<Checklist, 'id'> }) => Promise<void>;
  updateChecklist: (params: { taskId: string; checklist: Checklist }) => Promise<void>;
  deleteChecklist: (params: { taskId: string; checklistId: string }) => Promise<void>;
  addCheckItem: (params: {
    taskId: string;
    checklistId: string;
    checkItem: Omit<CheckItem, 'id'>;
  }) => Promise<void>;
  updateCheckItem: (params: {
    taskId: string;
    checklistId: string;
    checkItem: CheckItem;
  }) => Promise<void>;
  deleteCheckItem: (params: {
    taskId: string;
    checklistId: string;
    checkItemId: string;
  }) => Promise<void>;
}

type MockKanbanStore = MockKanbanState & MockKanbanActions;

export const useMockKanbanStore = create<MockKanbanStore>()(
  devtools(
    immer((set) => ({
      isLoaded: false,
      columns: { byId: {}, allIds: [] as string[] },
      tasks: { byId: {}, allIds: [] as string[] },
      members: { byId: {}, allIds: [] as string[] },

      getBoard: async () => {
        const board = JSON.parse(JSON.stringify(mockBoard)) as Board;
        set((state) => {
          state.columns.byId = objFromArray(board.columns);
          state.columns.allIds = board.columns.map((c) => c.id);
          state.tasks.byId = objFromArray(board.tasks);
          state.tasks.allIds = board.tasks.map((t) => t.id);
          state.members.byId = objFromArray(board.members);
          state.members.allIds = board.members.map((m) => m.id);
          state.isLoaded = true;
        });
      },

      createColumn: async (columnData) => {
        const column: Column = { id: createResourceId(), ...columnData };
        set((state) => {
          state.columns.byId[column.id] = column;
          state.columns.allIds.push(column.id);
        });
      },

      updateColumn: async (column) => {
        set((state) => {
          state.columns.byId[column.id] = column;
        });
      },

      clearColumn: async (columnId) => {
        set((state) => {
          const column = state.columns.byId[columnId];
          if (column) {
            column.taskIds.forEach((taskId) => {
              delete state.tasks.byId[taskId];
              state.tasks.allIds = state.tasks.allIds.filter((id) => id !== taskId);
            });
            column.taskIds = [];
          }
        });
      },

      deleteColumn: async (columnId) => {
        set((state) => {
          const column = state.columns.byId[columnId];
          if (column) {
            column.taskIds.forEach((taskId) => {
              delete state.tasks.byId[taskId];
              state.tasks.allIds = state.tasks.allIds.filter((id) => id !== taskId);
            });
            delete state.columns.byId[columnId];
            state.columns.allIds = state.columns.allIds.filter((id) => id !== columnId);
          }
        });
      },

      createTask: async (taskData) => {
        const task: Task = { id: createResourceId(), ...taskData };
        set((state) => {
          state.tasks.byId[task.id] = task;
          state.tasks.allIds.push(task.id);
          const column = state.columns.byId[task.columnId];
          if (column) {
            column.taskIds.push(task.id);
          }
        });
      },

      updateTask: async (task) => {
        set((state) => {
          state.tasks.byId[task.id] = task;
        });
      },

      moveTask: async ({ taskId, position, columnId }) => {
        set((state) => {
          const task = state.tasks.byId[taskId];
          if (!task) return;

          const sourceColumn = state.columns.byId[task.columnId];
          if (!sourceColumn) return;

          sourceColumn.taskIds = sourceColumn.taskIds.filter((id) => id !== taskId);

          if (!columnId) {
            sourceColumn.taskIds.splice(position, 0, taskId);
          } else {
            const destColumn = state.columns.byId[columnId];
            if (!destColumn) return;
            destColumn.taskIds.splice(position, 0, taskId);
            task.columnId = columnId;
          }
        });
      },

      deleteTask: async (taskId) => {
        set((state) => {
          const task = state.tasks.byId[taskId];
          if (!task) return;
          const column = state.columns.byId[task.columnId];
          if (column) {
            column.taskIds = column.taskIds.filter((id) => id !== taskId);
          }
          delete state.tasks.byId[taskId];
          state.tasks.allIds = state.tasks.allIds.filter((id) => id !== taskId);
        });
      },

      addComment: async ({ taskId, comment }) => {
        set((state) => {
          const task = state.tasks.byId[taskId];
          if (task) {
            task.comments.push({ id: createResourceId(), ...comment });
          }
        });
      },

      addChecklist: async ({ taskId, checklist }) => {
        set((state) => {
          const task = state.tasks.byId[taskId];
          if (task) {
            task.checklists.push({ id: createResourceId(), ...checklist });
          }
        });
      },

      updateChecklist: async ({ taskId, checklist }) => {
        set((state) => {
          const task = state.tasks.byId[taskId];
          if (task) {
            task.checklists = task.checklists.map((c) => (c.id === checklist.id ? checklist : c));
          }
        });
      },

      deleteChecklist: async ({ taskId, checklistId }) => {
        set((state) => {
          const task = state.tasks.byId[taskId];
          if (task) {
            task.checklists = task.checklists.filter((c) => c.id !== checklistId);
          }
        });
      },

      addCheckItem: async ({ taskId, checklistId, checkItem }) => {
        set((state) => {
          const task = state.tasks.byId[taskId];
          if (task) {
            const checklist = task.checklists.find((c) => c.id === checklistId);
            if (checklist) {
              checklist.checkItems.push({ id: createResourceId(), ...checkItem });
            }
          }
        });
      },

      updateCheckItem: async ({ taskId, checklistId, checkItem }) => {
        set((state) => {
          const task = state.tasks.byId[taskId];
          if (task) {
            const checklist = task.checklists.find((c) => c.id === checklistId);
            if (checklist) {
              checklist.checkItems = checklist.checkItems.map((ci) =>
                ci.id === checkItem.id ? checkItem : ci,
              );
            }
          }
        });
      },

      deleteCheckItem: async ({ taskId, checklistId, checkItemId }) => {
        set((state) => {
          const task = state.tasks.byId[taskId];
          if (task) {
            const checklist = task.checklists.find((c) => c.id === checklistId);
            if (checklist) {
              checklist.checkItems = checklist.checkItems.filter((ci) => ci.id !== checkItemId);
            }
          }
        });
      },
    })),
    { name: 'mock-kanban-store' },
  ),
);
