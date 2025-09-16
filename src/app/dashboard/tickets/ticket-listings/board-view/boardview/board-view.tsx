'use client';

import type { FC } from 'react';
import { useCallback, useEffect, useState } from 'react';
import type { DropResult } from 'react-beautiful-dnd';
import { DragDropContext } from 'react-beautiful-dnd';
import toast from 'react-hot-toast';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { usePageView } from 'src/hooks/use-page-view';
import { TaskModal } from './task-modal';
import { ColumnCard } from './column-card';
import { ColumnAdd } from './column-add';
import { useDispatch, useSelector } from 'src/store';
import { thunks } from 'src/thunks/ticketsKanban';
import { Scrollbar } from 'src/components/scrollbar';

const useColumnsIds = (): string[] => {
  const { columns } = useSelector((state) => state.kanban);

  return columns.allIds;
};

const useBoard = (): void => {
  const dispatch = useDispatch();

  const handleBoardGet = useCallback((): void => {
    dispatch(thunks.getBoard());
  }, [dispatch]);

  useEffect(
    () => {
      handleBoardGet();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
};

interface TicketBoardViewProps {
  AllLocations: boolean;
  onValueChange: any;
  onAttachmentClick: any;
  //onClose?: () => void;
}

const TicketBoardView: FC<TicketBoardViewProps> = ({
  AllLocations,
  onValueChange,
  onAttachmentClick,
}) => {
  const dispatch = useDispatch();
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
          await dispatch(
            thunks.moveTask({
              taskId: draggableId,
              position: destination.index,
            })
          );
        } else {
          // Moved to another column
          await dispatch(
            thunks.moveTask({
              taskId: draggableId,
              position: destination.index,
              columnId: destination.droppableId,
            })
          );
        }
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [dispatch]
  );

  const handleColumnAdd = useCallback(
    async (name?: string) => {
      try {
        await dispatch(
          thunks.createColumn({
            name: name || 'Untitled Column',
          })
        );
        toast.success('Column created');
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [dispatch]
  );

  const handleColumnClear = useCallback(
    async (columnId: string): Promise<void> => {
      try {
        await dispatch(
          thunks.clearColumn({
            columnId,
          })
        );
        toast.success('Column cleared');
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [dispatch]
  );

  const handleColumnDelete = useCallback(
    async (columnId: string): Promise<void> => {
      try {
        await dispatch(
          thunks.deleteColumn({
            columnId,
          })
        );
        toast.success('Column deleted');
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [dispatch]
  );

  const handleColumnRename = useCallback(
    async (columnId: string, name: string): Promise<void> => {
      try {
        await dispatch(
          thunks.updateColumn({
            columnId,
            update: { name },
          })
        );
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [dispatch]
  );

  const handleTaskAdd = useCallback(
    async (columnId: string, name?: string): Promise<void> => {
      try {
        await dispatch(
          thunks.createTask({
            columnId,
            name: name || 'Untitled Task',
          })
        );
      } catch (err) {
        console.error(err);
        toast.error('Something went wrong!');
      }
    },
    [dispatch]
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
                {/* <ColumnAdd onAdd={handleColumnAdd} /> */}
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
