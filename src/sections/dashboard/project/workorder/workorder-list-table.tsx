import type { ChangeEvent, FC, MouseEvent } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import IconButton from '@mui/material/IconButton';
import DotsVerticalIcon from '@untitled-ui/icons-react/build/esm/DotsVertical';

import { Scrollbar } from 'src/components/scrollbar';
import { format } from 'date-fns';
import { WorkOrder } from 'src/types/work-order';
import { SeverityPill } from 'src/components/severity-pill';
import { Avatar, AvatarGroup, ButtonBase, Link, SvgIcon, Typography } from '@mui/material';
import { getInitials } from 'src/lib/utils/get-initials';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisStrokeVertical } from '@fortawesome/pro-light-svg-icons';
import { RouterLink } from 'src/components/router-link';
import { paths } from 'src/paths';

interface WorkorderListTableProps {
  count?: number;
  items?: WorkOrder[];
  onDeselectAll?: () => void;
  onDeselectOne?: (id: string) => void;
  onPageChange?: (event: MouseEvent<HTMLButtonElement> | null, newPage: number) => void;
  onRowsPerPageChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  onSelectAll?: () => void;
  onSelectOne?: (id: string) => void;
  page?: number;
  rowsPerPage?: number;
  selected?: string[];
}

export const WorkorderListTable: FC<WorkorderListTableProps> = (props) => {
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
              <TableCell>work order id</TableCell>
              <TableCell>location</TableCell>
              <TableCell>project</TableCell>
              <TableCell>workflow</TableCell>
              <TableCell>planned date</TableCell>
              <TableCell>status</TableCell>
              <TableCell>assigned to</TableCell>
              <TableCell></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((workOrder) => {
              const isSelected = selected.includes(workOrder.id);
              const start_date = format(workOrder.planned_date, 'dd/MM/yyyy');
              return (
                <TableRow
                  hover
                  key={workOrder.id}
                  selected={isSelected}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={isSelected}
                      onChange={(event: ChangeEvent<HTMLInputElement>): void => {
                        if (event.target.checked) {
                          onSelectOne?.(workOrder.id);
                        } else {
                          onDeselectOne?.(workOrder.id);
                        }
                      }}
                      value={isSelected}
                    />
                  </TableCell>
                  <TableCell>
                    <Link
                      component={RouterLink}
                      href={paths.dashboard.projects.workOrders.index}
                      color="inherit"
                      sx={{
                        fontWeight: '500',
                      }}
                    >
                      {workOrder.id}
                    </Link>
                  </TableCell>
                  <TableCell>{workOrder.location}</TableCell>
                  <TableCell>{workOrder.project}</TableCell>
                  <TableCell>{workOrder.workflow}</TableCell>
                  <TableCell>{start_date}</TableCell>
                  <TableCell>
                    <SeverityPill color="info">{workOrder.status}</SeverityPill>
                  </TableCell>
                  <TableCell>
                    <Stack
                      direction="row"
                      gap={2}
                    >
                      {workOrder.users.length > 2
                        ? workOrder.users.map((user, index) => {
                            if (index < 1) {
                              return (
                                <Stack
                                  key={index}
                                  direction="row"
                                  alignItems="center"
                                  gap={1}
                                >
                                  <Avatar
                                    src={user.avatar}
                                    sx={{
                                      height: 24,
                                      width: 24,
                                      fontSize: 12,
                                      fontWeight: 500,
                                    }}
                                  >
                                    {getInitials(user.name)}
                                  </Avatar>
                                  <Typography variant="caption">{user.name}</Typography>
                                </Stack>
                              );
                            }
                          })
                        : workOrder.users.map((user, index) => {
                            return (
                              <Stack
                                key={index}
                                direction="row"
                                alignItems="center"
                                gap={1}
                              >
                                <Avatar
                                  src={user.avatar}
                                  sx={{
                                    height: 24,
                                    width: 24,
                                    fontSize: 12,
                                    fontWeight: 500,
                                  }}
                                >
                                  {getInitials(user.name)}
                                </Avatar>
                                <Typography variant="caption">{user.name}</Typography>
                              </Stack>
                            );
                          })}
                      {workOrder.users.length > 2 && (
                        <Stack
                          direction="row"
                          alignItems="center"
                          gap={1}
                        >
                          <AvatarGroup max={2}>
                            {workOrder.users.slice(1, 3).map((user, index) => (
                              <Avatar
                                key={index}
                                sx={{ height: 24, width: 24, fontSize: 12, fontWeight: 500 }}
                                src={user.avatar}
                              >
                                {getInitials(user.name)}
                              </Avatar>
                            ))}
                          </AvatarGroup>
                          {Boolean(workOrder.users.slice(4, workOrder.users.length).length) && (
                            <ButtonBase>
                              <Typography color="caption">
                                +{workOrder.users.slice(4, workOrder.users.length).length}
                              </Typography>
                            </ButtonBase>
                          )}
                        </Stack>
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    <IconButton>
                      <SvgIcon fontSize="small">
                        <DotsVerticalIcon />
                      </SvgIcon>
                    </IconButton>
                  </TableCell>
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
        rowsPerPageOptions={[5, 10, 25]}
      />
    </Box>
  );
};
