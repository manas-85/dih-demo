import type { FC } from 'react';
import { Draggable, Droppable } from 'react-beautiful-dnd';
import Box from '@mui/material/Box';

import { useSelector } from 'src/store';
import type { Column } from 'src/types/my-tasks';

import { TaskAdd } from './task-add';
import { TaskCard } from './task-card';
import { ColumnHeader } from './column-header';
import { Scrollbar } from 'src/components/scrollbar';

const useColumn = (columnId: string): Column | undefined => {
  return useSelector((state) => {
    const { columns } = state.kanban;

    return columns.byId[columnId];
  });
};

interface ColumnCardProps {
  columnId: string;
  onClear?: () => void;
  onDelete?: () => void;
  onRename?: (name: string) => void;
  onTaskAdd?: (name?: string) => void;
  onTaskOpen?: (taskId: string) => void;
  AllLocations: boolean;
  onValueChange: any;
  onAttachmentClick: any;
}

export const ColumnCard: FC<ColumnCardProps> = (props) => {
  const {
    columnId,
    onTaskAdd,
    onTaskOpen,
    onClear,
    onDelete,
    onRename,
    AllLocations,
    onValueChange,
    onAttachmentClick,
    ...other
  } = props;
  const column = useColumn(columnId);

  if (!column) {
    return null;
  }

  const tasksCount = column.taskIds.length;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        maxHeight: '100%',
        overflowX: 'hidden',
        overflowY: 'hidden',
        width: {
          xs: 300,
          sm: 380,
        },
      }}
      {...other}
    >
      <ColumnHeader
        name={column.name}
        onClear={onClear}
        onDelete={onDelete}
        onRename={onRename}
        tasksCount={tasksCount}
      />
      <Box
        sx={{
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark' ? 'neutral.900' : 'neutral.100',
          borderRadius: 2.5,
          minHeight: 'calc(100vh - 282px)',
        }}
      >
        <Scrollbar sx={{ maxHeight: 'calc(100vh - 292px)' }}>
          <Droppable
            droppableId={column.id}
            type="task"
          >
            {(droppableProvider): JSX.Element => (
              <Box
                ref={droppableProvider.innerRef}
                sx={{
                  flexGrow: 1,
                  minHeight: 80,
                  overflowY: 'auto',
                  px: 2,
                  pt: 1,
                }}
              >
                {column?.taskIds.map((taskId, index) => (
                  <Draggable
                    key={taskId}
                    draggableId={taskId}
                    index={index}
                  >
                    {(draggableProvided, snapshot): JSX.Element => (
                      <Box
                        ref={draggableProvided.innerRef}
                        style={{ ...draggableProvided.draggableProps.style }}
                        sx={{
                          outline: 'none',
                          py: 1,
                        }}
                        {...draggableProvided.draggableProps}
                        {...draggableProvided.dragHandleProps}
                      >
                        <TaskCard
                          key={taskId}
                          dragging={snapshot.isDragging}
                          onOpen={() => onTaskOpen?.(taskId)}
                          taskId={taskId}
                          AllLocations={AllLocations}
                          onValueChange={onValueChange}
                          onAttachmentClick={onAttachmentClick}
                        />
                      </Box>
                    )}
                  </Draggable>
                ))}
                {droppableProvider.placeholder}
              </Box>
            )}
          </Droppable>
        </Scrollbar>
        {/* <Box
          sx={{
            pt: 1,
            pb: 2,
            px: 2,
          }}
        >
          <TaskAdd onAdd={onTaskAdd} />
        </Box> */}
      </Box>
    </Box>
  );
};
