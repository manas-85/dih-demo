'use client';

import { Avatar, Box, Skeleton, Stack, Table, TableBody, TableCell, TableRow, Tooltip, Typography } from '@mui/material';
import { stringAvatar } from '@/custom-components/reusable-functions/functions';

interface SummaryRow {
  label: string;
  value: string | React.ReactNode;
}

const primarySummaryRows = (workflowType: string): SummaryRow[] => [
  { label: 'Workflow', value: workflowType },
  { label: 'Project', value: '5G RAN Deployment' },
  { label: 'Location', value: 'FL04A' },
  {
    label: 'Assignee(s)',
    value: (
      <Stack direction='row' alignItems='center' gap={1}>
        <Stack direction='row' alignItems='center' gap={1}>
          <Tooltip title='David Taylor'>
            <Avatar sx={{ width: '28px', height: '28px', backgroundColor: '#A2E5FF' }} {...stringAvatar('David Taylor')} />
          </Tooltip>
          <Tooltip title='Olivia Thomas'>
            <Avatar sx={{ width: '28px', height: '28px', backgroundColor: '#F2D0FF' }} {...stringAvatar('Olivia Thomas')} />
          </Tooltip>
        </Stack>
      </Stack>
    ),
  },
  { label: 'Priority', value: 'High' },
  { label: 'Created Date', value: '15/09/2024' },
  { label: 'Planned Date', value: '16/09/2024' },
  { label: 'Completion Date', value: '16/09/2024' },
  { label: 'Total Duration', value: '1d 20m' },
  { label: 'Completion Time', value: '5h 40m' },
];

const nextTicketSummaryRows: SummaryRow[] = [
  { label: 'Workflow', value: 'Operational Visit' },
  { label: 'Project', value: 'Built to Suit Towers' },
  { label: 'Location', value: 'GA01A' },
  {
    label: 'Assignee(s)',
    value: (
      <Stack direction='row' alignItems='center' gap={1}>
        <Avatar sx={{ width: '28px', height: '28px', backgroundColor: '#F2D0FF' }} {...stringAvatar('Sara Miller')} />
      </Stack>
    ),
  },
  { label: 'Priority', value: 'Medium' },
  { label: 'Created Date', value: '15/09/2024' },
  { label: 'Planned Date', value: '16/09/2024' },
  { label: 'Completion Date', value: '16/09/2024' },
  { label: 'Total Duration', value: '1d 20m' },
  { label: 'Completion Time', value: '5h 40m' },
];

interface ApprovalSummaryTableProps {
  isTableLoading?: boolean;
  isNextTicket?: boolean;
  workflowType: string;
}

const SummaryTableBody = ({ rows }: { rows: SummaryRow[] }) => (
  <TableBody>
    {rows.map((row, index) => (
      <TableRow
        key={row.label}
        sx={{
          borderBottom: 1,
          borderColor: 'divider',
          ...(index === 0 && { paddingTop: '24px' }),
        }}
      >
        <TableCell>
          <Typography variant='body2'>{row.label}</Typography>
        </TableCell>
        <TableCell colSpan={2}>{typeof row.value === 'string' ? <Typography variant='subtitle2'>{row.value}</Typography> : row.value}</TableCell>
      </TableRow>
    ))}
  </TableBody>
);

export const ApprovalSummaryTable = ({ isTableLoading = false, isNextTicket = false, workflowType }: ApprovalSummaryTableProps) => {
  const rows = isNextTicket ? nextTicketSummaryRows : primarySummaryRows(workflowType);

  return (
    <Box sx={{ maxHeight: 'calc(100dvh - 196px)', mt: '16px' }}>
      <Table>{isTableLoading ? <Skeleton animation='wave' variant='rounded' sx={{ height: '700px' }} /> : <SummaryTableBody rows={rows} />}</Table>
    </Box>
  );
};
