'use client';

import type { FC } from 'react';
import { useCallback, useEffect, useState } from 'react';
import type { DropResult } from 'react-beautiful-dnd';
import { DragDropContext } from 'react-beautiful-dnd';
import toast from 'react-hot-toast';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { TaskModal } from './task-modal';
import { ColumnCard } from './column-card';
import { ColumnAdd } from './column-add';
import { useMockKanbanStore } from '../mock-store';
import { Scrollbar } from 'src/components/scrollbar';

const useColumnsIds = (): string[] => {
  const columns = useMockKanbanStore((state) => state.columns);
  return columns.allIds;
};

const useBoard = (): void => {
  const getBoard = useMockKanbanStore((state) => state.getBoard);

  useEffect(
    () => {
      getBoard();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getBoard]
  );
};

interface TicketBoardViewProps {
  AllLocations: boolean;
  onValueChange: any;
  onAttachmentClick: any;
}

const TicketBoardView: FC<TicketBoardViewProps> = ({
  AllLocations,
  onValueChange,
  onAttachmentClick,
}) => {
  const columns = useMockKanbanStore((state) => state.columns);
  const moveTask = useMockKanbanStore((state) => state.moveTask);
  const createColumn = useMockKanbanStore((state) => state.createColumn);
  const clearColumn = useMockKanbanStore((state) => state.clearColumn);
  const deleteColumn = useMockKanbanStore((state) => state.deleteColumn);
  const updateColumn = useMockKanbanStore((state) => state.updateColumn);
  const createTask = useMockKanbanStore((state) => state.createTask);

  const columnsIds = useColumnsIds();
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);

  useBoard();

  const handleDragEnd = useCallback(
    async ({ source, destination, draggableId }: DropResult): Promise<void> => {
      try {
        if (!destination) {
          return;
        }

        if (source.droppableId === destination.droppableId && source.index === destination.index) {
          return;
        }

        if (source.droppableId === destination.droppableId) {
          await moveTask({
            taskId: draggableId,
            position: destination.index,
          });
        } else {
          await moveTask({
            taskId: draggableId,
            position: destination.index,
            columnId: destination.droppableId,
          });
        }
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [moveTask]
  );

  const handleColumnAdd = useCallback(
    async (name?: string) => {
      try {
        await createColumn({
          name: name || 'Untitled Column',
          taskIds: [],
        });
        toast.success('Column created');
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [createColumn]
  );

  const handleColumnClear = useCallback(
    async (columnId: string): Promise<void> => {
      try {
        await clearColumn(columnId);
        toast.success('Column cleared');
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [clearColumn]
  );

  const handleColumnDelete = useCallback(
    async (columnId: string): Promise<void> => {
      try {
        await deleteColumn(columnId);
        toast.success('Column deleted');
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [deleteColumn]
  );

  const handleColumnRename = useCallback(
    async (columnId: string, name: string): Promise<void> => {
      try {
        const column = columns.byId[columnId];
        if (column) {
          await updateColumn({
            ...column,
            name,
          });
        }
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [updateColumn, columns]
  );

  const handleTaskAdd = useCallback(
    async (columnId: string, name?: string): Promise<void> => {
      try {
        await createTask({
          columnId,
          name: name || 'Untitled Task',
          assigneesIds: [],
          attachments: [],
          authorId: '',
          checklists: [],
          comments: [],
          description: null,
          due: null,
          dueText: null,
          totalTasks: null,
          completedTasks: null,
          progress: 0,
          isSubscribed: false,
          labels: [],
          subCategory: null,
          subCategoryColor: null,
        });
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [createTask]
  );

  const handleTaskOpen = useCallback((taskId: string): void => {
    setCurrentTaskId(taskId);
  }, []);

  const handleTaskClose = useCallback((): void => {
    setCurrentTaskId(null);
  }, []);

  return (
    <>
      <Box
        component="main"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          pb: 2,
          px: 2,
        }}
      >
        <DragDropContext onDragEnd={handleDragEnd}>
          <Scrollbar sx={{ maxHeight: 'calc(100vh - 216px)' }}>
            <Box
              sx={{
                display: 'flex',
                flexGrow: 1,
                flexShrink: 1,
                px: 0,
                py: 0,
              }}
            >
              <Stack
                alignItems="flex-start"
                direction="row"
                spacing={2}
              >
                {columnsIds.map((columnId: string) => (
                  <ColumnCard
                    key={columnId}
                    columnId={columnId}
                    onClear={() => handleColumnClear(columnId)}
                    onDelete={() => handleColumnDelete(columnId)}
                    onRename={(name) => handleColumnRename(columnId, name)}
                    onTaskAdd={(name) => handleTaskAdd(columnId, name)}
                    onTaskOpen={handleTaskOpen}
                    AllLocations={AllLocations}
                    onValueChange={onValueChange}
                    onAttachmentClick={onAttachmentClick}
                  />
                ))}
                <ColumnAdd onAdd={handleColumnAdd} />
              </Stack>
            </Box>
          </Scrollbar>
        </DragDropContext>
      </Box>
      <TaskModal
        onClose={handleTaskClose}
        open={!!currentTaskId}
        taskId={currentTaskId || undefined}
      />
    </>
  );
};

export default TicketBoardView;
