import React from 'react';
import { IconButton, Menu, MenuItem, Stack, List, ListItem, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Checkbox from '@mui/material/Checkbox';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { yellow } from '@mui/material/colors';
import { faEllipsisStrokeVertical, faTrash } from '@fortawesome/pro-regular-svg-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { TicketsEdit } from 'src/app/dashboard/tickets/tickets-edit-drawer/customTicketsEdit';
import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ticketsApi } from 'src/app/api/tickets';
import { useUI } from 'src/lib/hooks/use-ui';

const FavIcon = () => {
  const params = useParams();
  const [openOptions, setOpenOptions] = React.useState<null | HTMLElement>(null);
  const [deleteDialog, setDeleteDialog] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const anchorOptions = Boolean(openOptions);
  const router = useRouter();
  const { showSnackbar } = useUI();
  const [drawerOpen, setDrawerOpen] = React.useState<boolean>(false);

  // Get ticket ID from route params (preferred) or fallback to localStorage
  const currentTicketId = (params?.ticketId as string) || localStorage.getItem('TicketID') || '';

  const handleIconBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setOpenOptions(event.currentTarget);
  };

  const handleEdit = () => {
    console.log('is Edit', drawerOpen);
  };

  const handleClose = () => {
    if (isDeleting) return; // Prevent closing while deleting
    setOpenOptions(null);
    setDeleteDialog(false);
  };

  const handleDeleteTicket = async () => {
    if (!currentTicketId) {
      showSnackbar('error', 'Ticket ID not found');
      return;
    }

    setIsDeleting(true);
    try {
      await ticketsApi.deleteTicket(currentTicketId);
      showSnackbar('success', 'Ticket deleted successfully.');
      setDeleteDialog(false);
      router.push(paths.dashboard.tickets.index);
    } catch (error) {
      console.error('Error deleting ticket:', error);
      showSnackbar('error', 'Failed to delete ticket. Please try again.');
      setIsDeleting(false);
    }
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  const ticketID = localStorage.getItem('TicketID') || '';
  const [isTicketID, setTicketID] = React.useState<string>(ticketID);

  const workflowType = localStorage.getItem('workFlow') || '';
  const [isWorkflowType, setWorkflowType] = React.useState<string>(workflowType);

  useEffect(() => {
    if (isWorkflowType === 'Preventive Maintenance') {
      setWorkflowType('Preventive Maintenance');
    } else if (isWorkflowType === 'Corrective Maintenance') {
      setWorkflowType('Corrective Maintenance');
    } else if (isWorkflowType === 'Operational Visit') {
      setWorkflowType('Operational Visit');
    } else if (isWorkflowType === 'Site Assessment') {
      setWorkflowType('Site Assessment');
    } else if (isWorkflowType === 'SAR') {
      setWorkflowType('SAR');
    } else if (isWorkflowType === 'C&I Acceptance') {
      setWorkflowType('C&I Acceptance');
    } else if (isWorkflowType === 'PAC') {
      setWorkflowType('PAC');
    } else if (isWorkflowType === 'Backhaul Troubleshooting') {
      setWorkflowType('Backhaul Troubleshooting');
    } else if (isWorkflowType === 'Site Access Management') {
      setWorkflowType('Site Access Management');
    } else if (isWorkflowType === 'Performance Testing') {
      setWorkflowType('Performance Testing');
    } else if (isWorkflowType === 'Performance Check') {
      setWorkflowType('Performance Check');
    } else if (isWorkflowType === 'Asset Decommissioning') {
      setWorkflowType('Asset Decommissioning');
    } else if (isWorkflowType === 'Asset Audit') {
      setWorkflowType('Asset Audit');
    }
  }, [isWorkflowType]);

  return (
    <>
      <Stack direction='row' justifyItems='center' alignItems='center' gap={0}>
        {/* <Checkbox
          icon={<StarBorderIcon />}
          checkedIcon={<StarIcon />}
          defaultChecked
          sx={{
            padding: 0,
            color: yellow[800],
            '& .MuiSvgIcon-root': { fontSize: 24 },
            '&.Mui-checked': {
              color: yellow[600],
            },
          }}
        /> */}
        <IconButton
          aria-label='project-menu'
          sx={{
            width: '34px',
            color: theme => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
          }}
          onClick={handleIconBtn}
        >
          <FontAwesomeIcon icon={faEllipsisStrokeVertical} fontSize='18px' />
        </IconButton>
        <Menu
          anchorEl={openOptions}
          open={anchorOptions}
          onClose={handleClose}
          sx={{
            '& .MuiList-root': {
              py: 0,
              minWidth: '120px',
            },
          }}
        >
          <MenuItem
            onClick={() => {
              handleClose();
              setDrawerOpen(true);
              handleEdit();
            }}
          >
            Edit
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleClose();
            }}
          >
            Print
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleClose();
            }}
          >
            Export
          </MenuItem>
          <MenuItem
            onClick={() => {
              handleClose();
              setDeleteDialog(true);
            }}
          >
            Delete
          </MenuItem>
        </Menu>
      </Stack>

      <CustomDialog
        isOpen={deleteDialog}
        onClose={handleClose}
        icon={faTrash}
        iconBackgroundColor='#ff1100'
        title={'Delete Ticket'}
        content={'Are you sure you want to delete this ticket? This action cannot be undone.'}
        button1Text={'Cancel'}
        button2Text={isDeleting ? 'Deleting...' : 'Delete'}
        Button1={() => {
          setDeleteDialog(false);
        }}
        Button2={handleDeleteTicket}
        button2Disabled={isDeleting}
      />

      <TicketsEdit title='Tickets' subTiile={`${isWorkflowType} on FL04A`} openDrawer={drawerOpen} closeDrawer={handleDrawerClose} drawerWidth={1000} />
    </>
  );
};

export default FavIcon;
