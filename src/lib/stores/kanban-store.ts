import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { kanbanApi } from '@/app/api/kanban';
import type { Board, CheckItem, Checklist, Column, Comment, Member, Task } from 'src/types/kanban';
import { objFromArray } from '@/utils/obj-from-array';

interface KanbanState {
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

interface KanbanActions {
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

type KanbanStore = KanbanState & KanbanActions;

export const useKanbanStore = create<KanbanStore>()(
  devtools(
    immer((set) => ({
      // Initial state
      isLoaded: false,
      columns: {
        byId: {},
        allIds: [],
      },
      tasks: {
        byId: {},
        allIds: [],
      },
      members: {
        byId: {},
        allIds: [],
      },

      // Actions
      getBoard: async () => {
        try {
          const board = await kanbanApi.getBoard();
          set((state) => {
            state.columns.byId = objFromArray(board.columns);
            state.columns.allIds = Object.keys(state.columns.byId);
            state.tasks.byId = objFromArray(board.tasks);
            state.tasks.allIds = Object.keys(state.tasks.byId);
            state.members.byId = objFromArray(board.members);
            state.members.allIds = Object.keys(state.members.byId);
            state.isLoaded = true;
          });
        } catch (error) {
          console.error('Failed to get board:', error);
          throw error;
        }
      },

      createColumn: async (columnData) => {
        try {
          const column = await kanbanApi.createColumn(columnData);
          set((state) => {
            state.columns.byId[column.id] = column;
            state.columns.allIds.push(column.id);
          });
        } catch (error) {
          console.error('Failed to create column:', error);
          throw error;
        }
      },

      updateColumn: async (column) => {
        try {
          const updatedColumn = await kanbanApi.updateColumn(column);
          set((state) => {
            state.columns.byId[updatedColumn.id] = updatedColumn;
          });
        } catch (error) {
          console.error('Failed to update column:', error);
          throw error;
        }
      },

      clearColumn: async (columnId) => {
        try {
          await kanbanApi.clearColumn(columnId);
          set((state) => {
            const { taskIds } = state.columns.byId[columnId];
            
            // Delete the taskIds references from the column
            state.columns.byId[columnId].taskIds = [];
            
            // Delete the tasks from state
            taskIds.forEach((taskId) => {
              delete state.tasks.byId[taskId];
            });
            
            state.tasks.allIds = state.tasks.allIds.filter((taskId) => !taskIds.includes(taskId));
          });
        } catch (error) {
          console.error('Failed to clear column:', error);
          throw error;
        }
      },

      deleteColumn: async (columnId) => {
        try {
          await kanbanApi.deleteColumn(columnId);
          set((state) => {
            delete state.columns.byId[columnId];
            state.columns.allIds = state.columns.allIds.filter((_columnId) => _columnId !== columnId);
          });
        } catch (error) {
          console.error('Failed to delete column:', error);
          throw error;
        }
      },

      createTask: async (taskData) => {
        try {
          const task = await kanbanApi.createTask(taskData);
          set((state) => {
            state.tasks.byId[task.id] = task;
            state.tasks.allIds.push(task.id);
            
            // Add the taskId reference to the column
            state.columns.byId[task.columnId].taskIds.push(task.id);
          });
        } catch (error) {
          console.error('Failed to create task:', error);
          throw error;
        }
      },

      updateTask: async (task) => {
        try {
          const updatedTask = await kanbanApi.updateTask(task);
          set((state) => {
            Object.assign(state.tasks.byId[updatedTask.id], updatedTask);
          });
        } catch (error) {
          console.error('Failed to update task:', error);
          throw error;
        }
      },

      moveTask: async (params) => {
        try {
          await kanbanApi.moveTask(params);
          set((state) => {
            const { taskId, position, columnId } = params;
            const sourceColumnId = state.tasks.byId[taskId].columnId;

            // Remove task from source column
            state.columns.byId[sourceColumnId].taskIds = state.columns.byId[sourceColumnId].taskIds.filter(
              (_taskId) => _taskId !== taskId
            );

            // If columnId exists, it means that we have to add the task to the new column
            if (columnId) {
              // Change task's columnId reference
              state.tasks.byId[taskId].columnId = columnId;
              // Push the taskId to the specified position
              state.columns.byId[columnId].taskIds.splice(position, 0, taskId);
            } else {
              // Push the taskId to the specified position
              state.columns.byId[sourceColumnId].taskIds.splice(position, 0, taskId);
            }
          });
        } catch (error) {
          console.error('Failed to move task:', error);
          throw error;
        }
      },

      deleteTask: async (taskId) => {
        try {
          await kanbanApi.deleteTask(taskId);
          set((state) => {
            const { columnId } = state.tasks.byId[taskId];

            delete state.tasks.byId[taskId];
            state.tasks.allIds = state.tasks.allIds.filter((_taskId) => _taskId !== taskId);
            state.columns.byId[columnId].taskIds = state.columns.byId[columnId].taskIds.filter(
              (_taskId) => _taskId !== taskId
            );
          });
        } catch (error) {
          console.error('Failed to delete task:', error);
          throw error;
        }
      },

      addComment: async (params) => {
        try {
          const comment = await kanbanApi.addComment(params);
          set((state) => {
            const task = state.tasks.byId[params.taskId];
            task.comments.push(comment);
          });
        } catch (error) {
          console.error('Failed to add comment:', error);
          throw error;
        }
      },

      addChecklist: async (params) => {
        try {
          const checklist = await kanbanApi.addChecklist(params);
          set((state) => {
            const task = state.tasks.byId[params.taskId];
            task.checklists.push(checklist);
          });
        } catch (error) {
          console.error('Failed to add checklist:', error);
          throw error;
        }
      },

      updateChecklist: async (params) => {
        try {
          const updatedChecklist = await kanbanApi.updateChecklist(params);
          set((state) => {
            const task = state.tasks.byId[params.taskId];
            task.checklists = task.checklists.map((_checklist) => {
              if (_checklist.id === updatedChecklist.id) {
                return updatedChecklist;
              }
              return _checklist;
            });
          });
        } catch (error) {
          console.error('Failed to update checklist:', error);
          throw error;
        }
      },

      deleteChecklist: async (params) => {
        try {
          await kanbanApi.deleteChecklist(params);
          set((state) => {
            const task = state.tasks.byId[params.taskId];
            task.checklists = task.checklists.filter((checklist) => checklist.id !== params.checklistId);
          });
        } catch (error) {
          console.error('Failed to delete checklist:', error);
          throw error;
        }
      },

      addCheckItem: async (params) => {
        try {
          const checkItem = await kanbanApi.addCheckItem(params);
          set((state) => {
            const task = state.tasks.byId[params.taskId];
            const checklist = task.checklists.find((checklist) => checklist.id === params.checklistId);

            if (checklist) {
              checklist.checkItems.push(checkItem);
            }
          });
        } catch (error) {
          console.error('Failed to add check item:', error);
          throw error;
        }
      },

      updateCheckItem: async (params) => {
        try {
          const updatedCheckItem = await kanbanApi.updateCheckItem(params);
          set((state) => {
            const task = state.tasks.byId[params.taskId];
            const checklist = task.checklists.find((checklist) => checklist.id === params.checklistId);

            if (checklist) {
              checklist.checkItems = checklist.checkItems.map((_checkItem) => {
                if (_checkItem.id === updatedCheckItem.id) {
                  return updatedCheckItem;
                }
                return _checkItem;
              });
            }
          });
        } catch (error) {
          console.error('Failed to update check item:', error);
          throw error;
        }
      },

      deleteCheckItem: async (params) => {
        try {
          await kanbanApi.deleteCheckItem(params);
          set((state) => {
            const task = state.tasks.byId[params.taskId];
            const checklist = task.checklists.find((_checklist) => _checklist.id === params.checklistId);

            if (checklist) {
              checklist.checkItems = checklist.checkItems.filter((checkItem) => checkItem.id !== params.checkItemId);
            }
          });
        } catch (error) {
          console.error('Failed to delete check item:', error);
          throw error;
        }
      },
    })),
    { name: 'kanban-store' }
  )
);
