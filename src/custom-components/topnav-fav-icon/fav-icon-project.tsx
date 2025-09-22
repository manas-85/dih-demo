import React from 'react';
import { IconButton, Menu, MenuItem, Stack, List, ListItem, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import Checkbox from '@mui/material/Checkbox';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { yellow } from '@mui/material/colors';
import {
  faEllipsisStrokeVertical,
  faTrash,
  faBoxArchive,
} from '@fortawesome/pro-regular-svg-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { useUI } from 'src/lib/hooks/use-ui';

interface FaveIconProps {
  snackBarText?: string | any;
}

const FavIcon: React.FC<FaveIconProps> = ({ snackBarText }) => {
  const [openOptions, setOpenOptions] = React.useState<null | HTMLElement>(null);
  const [deleteDialog, setDeleteDialog] = React.useState(false);
  const anchorOptions = Boolean(openOptions);
  const router = useRouter();
  const { showSnackbar } = useUI();

  const handleIconBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setOpenOptions(event.currentTarget);
  };

  const handleEdit = () => {
    localStorage.setItem('isEdit', JSON.stringify(true));
    router.push(paths.dashboard.locations.details.index);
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
          {/* <MenuItem
            onClick={() => {
              handleClose();
              //handleEdit();
            }}
          >
            Edit
          </MenuItem> */}
          <MenuItem
            onClick={() => {
              handleClose();
              setDeleteDialog(true);
            }}
          >
            Archive
          </MenuItem>
        </Menu>
      </Stack>

      <CustomDialog
        isOpen={deleteDialog}
        onClose={handleClose}
        icon={faBoxArchive}
        iconBackgroundColor="#F79009"
        title={'Archive Project'}
        content={'Are you sure you want to archive the project?'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeleteDialog(false);
        }}
        Button2={() => {
          setDeleteDialog(false);
          showSnackbar('success', `${snackBarText} archived successfully`);
        }}
      />
    </>
  );
};

export default FavIcon;
