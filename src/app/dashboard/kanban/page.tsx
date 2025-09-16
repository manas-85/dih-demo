'use client';

import { useCallback, useEffect, useState } from 'react';
import type { DropResult } from 'react-beautiful-dnd';
import { DragDropContext } from 'react-beautiful-dnd';
import toast from 'react-hot-toast';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

import { Seo } from 'src/components/seo';
import { usePageView } from 'src/hooks/use-page-view';
import { TaskModal } from 'src/sections/dashboard/kanban/task-modal';
import { ColumnCard } from 'src/sections/dashboard/kanban/column-card';
import { ColumnAdd } from 'src/sections/dashboard/kanban/column-add';
import { useKanbanStore } from 'src/stores';

const useColumnsIds = (): string[] => {
  const { columns } = useKanbanStore();

  return columns.allIds;
};

const useBoard = (): void => {
  const { getBoard } = useKanbanStore();

  useEffect(() => {
    getBoard();
  }, [getBoard]);
};

const Page = () => {
  const { moveTask, createColumn, clearColumn, deleteColumn, updateColumn, createTask } = useKanbanStore();
  const columnsIds = useColumnsIds();
  const [currentTaskId, setCurrentTaskId] = useState<string | null>(null);

  usePageView();

  useBoard();

  const handleDragEnd = useCallback(
    async ({ source, destination, draggableId }: DropResult): Promise<void> => {
      try {
        // Dropped outside the column
        if (!destination) {
          return;
        }

        // Task has not been moved
        if (source.droppableId === destination.droppableId && source.index === destination.index) {
          return;
        }

        if (source.droppableId === destination.droppableId) {
          // Moved to the same column on different position
          await moveTask({
            taskId: draggableId,
            position: destination.index,
          });
        } else {
          // Moved to another column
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
        await updateColumn({
          id: columnId,
          name,
        });
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [updateColumn]
  );

  const handleTaskAdd = useCallback(
    async (columnId: string, name?: string): Promise<void> => {
      try {
        await createTask({
          columnId,
          name: name || 'Untitled Task',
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
      <Seo title="Dashboard: Kanban" />
      <Box
        component="main"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          overflow: 'hidden',
          pt: 8,
        }}
      >
        <Box sx={{ px: 3 }}>
          <Typography variant="h4">Kanban</Typography>
        </Box>
        <DragDropContext onDragEnd={handleDragEnd}>
          <Box
            sx={{
              display: 'flex',
              flexGrow: 1,
              flexShrink: 1,
              overflowX: 'auto',
              overflowY: 'hidden',
              px: 3,
              py: 3,
            }}
          >
            <Stack
              alignItems="flex-start"
              direction="row"
              spacing={3}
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
                />
              ))}
              <ColumnAdd onAdd={handleColumnAdd} />
            </Stack>
          </Box>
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

export default Page;
