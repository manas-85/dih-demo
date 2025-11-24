import React from 'react';
import { IconButton, Menu, MenuItem, Stack } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { faEllipsisStrokeVertical, faTrash } from '@fortawesome/pro-regular-svg-icons';
import CustomDialog from 'src/custom-components/custom-dialog/custom-dialog';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { useParams } from 'next/navigation';
import { useUI } from 'src/lib/hooks/use-ui';
import CreationEditPage from '@/app/dashboard/assets/asset-listing/asset-creation-edit/page';
import { assetsMainApi } from 'src/app/api/assets';

interface FavIconProps {
  onEditSuccess?: () => void | Promise<void>;
}

const FavIcon: React.FC<FavIconProps> = ({ onEditSuccess }) => {
  const params = useParams();
  const [openOptions, setOpenOptions] = React.useState<null | HTMLElement>(null);
  const [deleteDialog, setDeleteDialog] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);
  const anchorOptions = Boolean(openOptions);
  const router = useRouter();
  const { showSnackbar } = useUI();
  const [drawerOpen, setDrawerOpen] = React.useState<boolean>(false);

  // Get asset ID and code from route params (preferred) or fallback to localStorage
  const currentAssetId = (params?.assetId as string) || localStorage.getItem('AssetID') || '';
  const currentAssetCode = (params?.assetName as string) || '';

  const handleIconBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setOpenOptions(event.currentTarget);
  };

  const handleEdit = () => {
    if (!currentAssetId) {
      showSnackbar('error', 'Asset ID not found');
      return;
    }
    // Drawer will be opened by setDrawerOpen(true) in onClick handler
  };

  const handleClose = () => {
    if (isDeleting) return; // Prevent closing while deleting
    setOpenOptions(null);
    setDeleteDialog(false);
  };

  const handleDeleteAsset = async () => {
    if (!currentAssetId) {
      showSnackbar('error', 'Asset ID not found');
      return;
    }

    setIsDeleting(true);
    try {
      await assetsMainApi.deleteAsset(currentAssetId);
      showSnackbar('success', 'Asset deleted successfully.');
      setDeleteDialog(false);
      router.push(paths.dashboard.assets.index);
    } catch (error) {
      console.error('Error deleting asset:', error);
      showSnackbar('error', 'Failed to delete asset. Please try again.');
      setIsDeleting(false);
    }
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
  };

  const handleEditSuccess = async (assetId: string) => {
    // Close the drawer
    setDrawerOpen(false);

    // Show success message
    showSnackbar('success', 'Asset updated successfully');

    // Call the refresh callback if provided (e.g., from summary page)
    if (onEditSuccess) {
      await onEditSuccess();
    }
  };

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
            Edit Asset
          </MenuItem>
          {/* <MenuItem
            onClick={() => {
              handleClose();
            }}
          >
            Print
          </MenuItem> */}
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
        title={'Delete Asset'}
        content={'Are you sure you want to delete this asset? This action cannot be undone.'}
        button1Text={'Cancel'}
        button2Text={isDeleting ? 'Deleting...' : 'Delete'}
        Button1={() => {
          setDeleteDialog(false);
        }}
        Button2={handleDeleteAsset}
        button2Disabled={isDeleting}
      />

      {/* Asset Edit Drawer */}
      {drawerOpen && (
        <CreationEditPage
          key={`fav-edit-asset-drawer-${currentAssetId || 'new'}`}
          isDrawerOpen={drawerOpen}
          onDrawerClose={handleDrawerClose}
          assetId={currentAssetId || undefined}
          onAssetUpdated={handleEditSuccess}
        />
      )}
    </>
  );
};

export default FavIcon;
