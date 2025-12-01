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
import { useParams } from 'next/navigation';

const FavIcon = () => {
  const params = useParams();
  const currentLocationId = (params?.id as string) || '';
  const currentLocationCode = (params?.locationCode as string) || '';
  const [openOptions, setOpenOptions] = React.useState<null | HTMLElement>(null);
  const [deleteDialog, setDeleteDialog] = React.useState(false);
  const anchorOptions = Boolean(openOptions);
  const router = useRouter();

  const handleIconBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setOpenOptions(event.currentTarget);
  };

  const handleEdit = () => {
    localStorage.setItem('isEdit', JSON.stringify(true));
    router.push(`/dashboard/locations/location-details/${currentLocationId}/${currentLocationCode}/details`);
  };

  const handleClose = () => {
    setOpenOptions(null);
    setDeleteDialog(false);
  };

  return (
    <>
      <Stack
        direction="row"
        justifyItems="center"
        alignItems="center"
        gap={0}
      >
        <Checkbox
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
        />
        <IconButton
          aria-label="project-menu"
          sx={{
            width: '34px',
            color: (theme) => (theme.palette.mode === 'dark' ? 'common.white' : 'common.black'),
          }}
          onClick={handleIconBtn}
        >
          <FontAwesomeIcon
            icon={faEllipsisStrokeVertical}
            fontSize="18px"
          />
        </IconButton>
        <Menu
          anchorEl={openOptions}
          open={anchorOptions}
          onClose={handleClose}
        >
          <MenuItem
            onClick={() => {
              handleClose();
              handleEdit();
            }}
          >
            Edit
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
        iconBackgroundColor="#FF1100"
        title={'Are you sure you want to delete the selected location(s)?'}
        content={
          <>
            <Typography variant="body2">
              Note: Deleting these location(s) will remove all the data associated with them,
              including:
            </Typography>
            <Stack pl={2.3}>
              <List sx={{ listStyleType: 'disc', pt: 0 }}>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant="body2">Projects</Typography>
                </ListItem>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant="body2">Tickets</Typography>
                </ListItem>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant="body2">Assets</Typography>
                </ListItem>
                <ListItem sx={{ display: 'list-item', paddingLeft: '0px', paddingBottom: '0px' }}>
                  <Typography variant="body2">Media</Typography>
                </ListItem>
              </List>
            </Stack>
            <Typography variant="body2">
              The location(s) will also not be seen on any dashboards or analytics and neither will
              they appear in any search or filters across the system
            </Typography>
          </>
        }
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeleteDialog(false);
        }}
        Button2={() => {
          setDeleteDialog(false);
          router.push(paths.dashboard.locations.index);
        }}
      />
    </>
  );
};

export default FavIcon;
