import type { ChangeEvent, FC, MouseEvent } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell, { tableCellClasses } from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';

import { Scrollbar } from 'src/components/scrollbar';
import { Project } from 'src/types/project';
import { format } from 'date-fns';
import { RouterLink } from 'src/components/router-link';
import { paths } from 'src/paths';
import { Link, styled } from '@mui/material';

interface ProjectListTableProps {
  count?: number;
  items?: Project[];
  onDeselectAll?: () => void;
  onDeselectOne?: (projectId: number) => void;
  onPageChange?: (event: MouseEvent<HTMLButtonElement> | null, newPage: number) => void;
  onRowsPerPageChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  onSelectAll?: () => void;
  onSelectOne?: (projectId: number) => void;
  page?: number;
  rowsPerPage?: number;
  selected?: number[];
}

export const ProjectListTable: FC<ProjectListTableProps> = (props) => {
  const {
    count = 0,
    items = [],
    onDeselectAll,
    onDeselectOne,
    onPageChange = () => {},
    onRowsPerPageChange,
    onSelectAll,
    onSelectOne,
    page = 0,
    rowsPerPage = 0,
    selected = [],
  } = props;

  const selectedSome = selected.length > 0 && selected.length < items.length;
  const selectedAll = items.length > 0 && selected.length === items.length;
  const enableBulkActions = selected.length > 0;

  return (
    <Box sx={{ position: 'relative' }}>
      {enableBulkActions && (
        <Stack
          direction="row"
          spacing={2}
          sx={{
            alignItems: 'center',
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? 'neutral.800' : 'neutral.50',
            display: enableBulkActions ? 'flex' : 'none',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            px: 2,
            py: 0.5,
            zIndex: 10,
          }}
        >
          <Checkbox
            checked={selectedAll}
            indeterminate={selectedSome}
            onChange={(event) => {
              if (event.target.checked) {
                onSelectAll?.();
              } else {
                onDeselectAll?.();
              }
            }}
            sx={{
              px: 0,
              py: 0.4,
            }}
          />
          <Button
            color="inherit"
            size="small"
            sx={{
              py: 0.75,
            }}
          >
            Archive
          </Button>
          <Button
            color="inherit"
            size="small"
            sx={{
              py: 0.75,
            }}
          >
            Unarchive
          </Button>
        </Stack>
      )}
      <Scrollbar>
        <Table
          sx={{ minWidth: { xs: 'auto', sm: 700 } }}
          size="small"
        >
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  checked={selectedAll}
                  indeterminate={selectedSome}
                  onChange={(event) => {
                    if (event.target.checked) {
                      onSelectAll?.();
                    } else {
                      onDeselectAll?.();
                    }
                  }}
                />
              </TableCell>
              <TableCell>Project</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Project Owner</TableCell>
              <TableCell>Start Date</TableCell>
              <TableCell>Description</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((project) => {
              const isSelected = selected.includes(project.id);
              const start_date = format(project.start_date, 'dd/MM/yyyy');
              return (
                <TableRow
                  hover
                  key={project.id}
                  selected={isSelected}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={isSelected}
                      onChange={(event: ChangeEvent<HTMLInputElement>): void => {
                        if (event.target.checked) {
                          onSelectOne?.(project.id);
                        } else {
                          onDeselectOne?.(project.id);
                        }
                      }}
                      value={isSelected}
                    />
                  </TableCell>
                  <TableCell>
                    <Link
                      component={RouterLink}
                      href={paths.dashboard.projects.projects.index}
                      color="inherit"
                      sx={{
                        fontWeight: '500',
                      }}
                    >
                      {project.name}
                    </Link>
                  </TableCell>
                  <TableCell>{project.type}</TableCell>
                  <TableCell>{project.status}</TableCell>
                  <TableCell>{project.owner}</TableCell>
                  <TableCell>{start_date}</TableCell>
                  <TableCell>{project.description}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Scrollbar>
      <TablePagination
        component="div"
        count={count}
        onPageChange={onPageChange}
        onRowsPerPageChange={onRowsPerPageChange}
        page={page}
        rowsPerPage={rowsPerPage}
        rowsPerPageOptions={[50, 100, 150]}
      />
    </Box>
  );
};
