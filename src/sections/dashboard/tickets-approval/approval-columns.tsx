'use client';

import { Avatar, AvatarGroup, Box, IconButton, Link, Skeleton, Stack, SvgIcon, Tooltip, Typography } from '@mui/material';
import { GridColDef } from '@mui/x-data-grid-pro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCircleInfo, faEllipsisStrokeVertical } from '@fortawesome/pro-light-svg-icons';

import { formatCustomCompleteDate, stringAvatar } from '@/custom-components/reusable-functions/functions';
import type { AvatarBackgroundColor } from '@/custom-components/avatar-background-color/avatarBgColor';

interface MainColumnsConfig {
  loading: boolean;
  macSize: boolean;
  laptopSize: boolean;
  laptopSmallSize: boolean;
  avatarBackgroundColors: AvatarBackgroundColor[];
  storedDateFormat: string;
  setLocalStorageValues: (params: any) => void;
  setStoredTicketID: (id: string) => void;
  setWorkflowType: (type: string) => void;
  setTicketType: (type: string) => void;
  setNextTicket: (val: boolean) => void;
  detailDrawerOpen: () => void;
  handleProjectBtn: (event: React.MouseEvent<HTMLButtonElement>, rowId: number) => void;
}

export const createMainColumns = ({
  loading,
  macSize,
  laptopSize,
  laptopSmallSize,
  avatarBackgroundColors,
  storedDateFormat,
  setLocalStorageValues,
  setStoredTicketID,
  setWorkflowType,
  setTicketType,
  setNextTicket,
  detailDrawerOpen,
  handleProjectBtn,
}: MainColumnsConfig): GridColDef[] => [
  {
    field: 'ticketId',
    headerName: 'Ticket ID',
    minWidth: 140,
    flex: 1,
    display: 'flex',
    renderHeader: () =>
      loading ? (
        <Skeleton animation='wave' variant='rounded' width={180} />
      ) : (
        <Typography variant='subtitle2' fontWeight={600}>
          Ticket ID
        </Typography>
      ),
    renderCell: (params: any) =>
      loading ? (
        <Skeleton animation='wave' variant='rounded' width={180} />
      ) : (
        <Box
          sx={{
            '& a': {
              color: 'text.primary',
              textDecoration: 'none',
              fontWeight: '500',
              maxWidth: '100%',
              textOverflow: 'ellipsis',
              overflow: 'hidden',
              '&:hover': { textDecoration: 'underline' },
            },
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <Link
            sx={{ cursor: 'pointer' }}
            onClick={() => {
              setLocalStorageValues(params);
              setStoredTicketID(params.value);
              setWorkflowType(params.row.ticketForm);
              setTicketType(params.row.type);
              setNextTicket(false);
              detailDrawerOpen();
            }}
            onAuxClick={e => {
              if (e.button === 1 || e.button === 2) {
                setLocalStorageValues(params);
              }
            }}
          >
            {params.value}
          </Link>
          <Tooltip title={params.row.description} placement='right'>
            <SvgIcon
              className='descriptionIcon'
              sx={{
                fontSize: 14,
                color: theme => (theme.palette.mode === 'dark' ? 'primary.white' : 'neutral.900'),
                ml: '4px',
              }}
            >
              <FontAwesomeIcon icon={faCircleInfo} />
            </SvgIcon>
          </Tooltip>
        </Box>
      ),
  },
  {
    field: 'type',
    headerName: 'Ticket Type',
    minWidth: macSize && !laptopSize && !laptopSmallSize ? 180 : laptopSize && !laptopSmallSize ? 140 : laptopSmallSize ? 130 : 235,
    flex: 1,
    display: 'flex',
    renderCell: (params: any) => (loading ? <Skeleton animation='wave' variant='rounded' width={120} /> : params.value),
    renderHeader: () =>
      loading ? (
        <Skeleton animation='wave' variant='rounded' width={120} />
      ) : (
        <Typography variant='subtitle2' fontWeight={600}>
          Type
        </Typography>
      ),
  },
  {
    field: 'ticketForm',
    headerName: 'Workflow',
    minWidth: macSize && !laptopSize ? 250 : laptopSize ? 210 : 250,
    flex: 1,
    display: 'flex',
    renderCell: (params: any) => (loading ? <Skeleton animation='wave' variant='rounded' width={120} /> : params.value),
    renderHeader: () =>
      loading ? (
        <Skeleton animation='wave' variant='rounded' width={120} />
      ) : (
        <Typography variant='subtitle2' fontWeight={600}>
          Workflow
        </Typography>
      ),
  },
  {
    field: 'requestedBy',
    headerName: 'Requested By',
    minWidth: macSize && !laptopSize ? 180 : laptopSize ? 140 : 235,
    flex: 1,
    display: 'flex',
    renderHeader: () =>
      loading ? (
        <Skeleton animation='wave' variant='rounded' width={130} />
      ) : (
        <Typography variant='subtitle2' fontWeight={600}>
          Requested By
        </Typography>
      ),
    renderCell: (params: any) =>
      loading ? (
        <Skeleton animation='wave' variant='rounded' width={130} />
      ) : params.value.length > 1 ? (
        <AvatarGroup max={5} sx={{ '& .MuiAvatarGroup-avatar': { height: 25, width: 25 } }}>
          {params.value.map((user: any, index: number) => (
            <Tooltip key={index} title={user}>
              <Avatar
                className={'Class-' + index}
                sx={{
                  width: '25px',
                  height: '25px',
                  fontSize: '12px',
                  backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                }}
                {...stringAvatar(user)}
              />
            </Tooltip>
          ))}
        </AvatarGroup>
      ) : (
        params.value.map((user: any, index: number) => (
          <Box key={index}>
            <Stack direction='row' gap={1} alignItems='center'>
              <Avatar
                sx={{
                  width: '25px',
                  height: '25px',
                  fontSize: '12px',
                  backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
                }}
                {...stringAvatar(user)}
              />
              {user}
            </Stack>
          </Box>
        ))
      ),
  },
  {
    field: 'requestedOn',
    headerName: 'Requested On',
    minWidth: macSize && !laptopSize && !laptopSmallSize ? 180 : laptopSize && !laptopSmallSize ? 175 : laptopSmallSize ? 110 : 210,
    flex: 1,
    display: 'flex',
    renderHeader: () =>
      loading ? (
        <Skeleton animation='wave' variant='rounded' width={120} />
      ) : (
        <Typography variant='subtitle2' fontWeight={600}>
          Requested On
        </Typography>
      ),
    renderCell: (params: any) => (
      <Box>{loading ? <Skeleton animation='wave' variant='rounded' width={120} /> : formatCustomCompleteDate(params.value, storedDateFormat)}</Box>
    ),
  },
  {
    field: 'approvalCategory',
    headerName: 'Approval Category',
    minWidth: macSize && !laptopSize ? 180 : laptopSize ? 180 : 250,
    flex: 1,
    display: 'flex',
    renderHeader: () =>
      loading ? (
        <Skeleton animation='wave' variant='rounded' width={80} />
      ) : (
        <Typography variant='subtitle2' fontWeight={600}>
          Approval Category
        </Typography>
      ),
    renderCell: (params: any) => (loading ? <Skeleton animation='wave' variant='rounded' width={80} /> : params.value),
  },
  {
    field: 'approver',
    headerName: 'Approver',
    minWidth: 180,
    flex: 1,
    display: 'flex',
    renderHeader: () =>
      loading ? (
        <Skeleton animation='wave' variant='rounded' width={130} />
      ) : (
        <Typography variant='subtitle2' fontWeight={600}>
          Approver
        </Typography>
      ),
    renderCell: (params: any) =>
      loading ? (
        <Skeleton animation='wave' variant='rounded' width={130} />
      ) : params.value.length > 1 ? (
        <AvatarGroup max={5} sx={{ '& .MuiAvatarGroup-avatar': { height: 25, width: 25 } }}>
          {params.value.map((user: any, index: number) => (
            <Tooltip key={index} title={user}>
              <Avatar
                className={'Class-' + index}
                sx={{
                  width: '25px',
                  height: '25px',
                  fontSize: '12px',
                  backgroundColor: avatarBackgroundColors.find(color => color.id === index)?.color || '#FFFFFF',
                }}
                {...stringAvatar(user)}
              />
            </Tooltip>
          ))}
        </AvatarGroup>
      ) : (
        params.value.map((user: any, index: number) => (
          <Box key={index}>
            <Stack direction='row' gap={1} alignItems='center'>
              <Avatar
                sx={{
                  width: '25px',
                  height: '25px',
                  fontSize: '12px',
                  backgroundColor: avatarBackgroundColors.find(color => color.id === params.row.id)?.color || '#FFFFFF',
                }}
                {...stringAvatar(user)}
              />
              {user}
            </Stack>
          </Box>
        ))
      ),
  },
  {
    field: 'Actions',
    filterable: false,
    hideable: false,
    headerName: '',
    type: 'string',
    editable: false,
    disableColumnMenu: true,
    sortable: false,
    maxWidth: 60,
    flex: 0.02,
    align: 'center',
    cellClassName: 'option-cell',
    display: 'flex',
    renderCell: (params: any) =>
      loading ? (
        <Skeleton animation='wave' variant='rounded' height={30} width={30} />
      ) : (
        <IconButton aria-label='project-menu' sx={{ width: '34px' }} onClick={e => handleProjectBtn(e, params.row.id)}>
          <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
        </IconButton>
      ),
  },
];

export const createApprovalAcceptedColumns = (onTicketDetailDrawerOpen: () => void): GridColDef[] => [
  {
    field: 'ticketID',
    headerName: 'Ticket ID',
    minWidth: 80,
    flex: 0.1,
    display: 'flex',
    renderCell: (params: any) => (
      <Box
        sx={{
          '& a': {
            color: 'text.primary',
            textDecoration: 'none',
            fontWeight: '500',
            maxWidth: '100%',
            textOverflow: 'ellipsis',
            overflow: 'hidden',
            '&:hover': { textDecoration: 'underline' },
          },
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Link sx={{ cursor: 'pointer' }} onClick={onTicketDetailDrawerOpen}>
          {params.value}
        </Link>
      </Box>
    ),
  },
  {
    field: 'type',
    headerName: 'Type',
    minWidth: 80,
    flex: 0.1,
    display: 'flex',
  },
  {
    field: 'workflow',
    headerName: 'Workflow',
    minWidth: 80,
    flex: 0.1,
    display: 'flex',
  },
];
