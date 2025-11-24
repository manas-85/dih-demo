import React from 'react';
import { IconButton, Menu, MenuItem, Stack, Box } from '@mui/material';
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
  const [isDeleteAsset, setDeleteAsset] = React.useState(false);
  const [selectedAssetIdForDelete, setSelectedAssetIdForDelete] = React.useState<string | null>(null);
  const [isAssetCreationDrawerOpen, setAssetCreationDrawerOpen] = React.useState<boolean>(false);
  const [selectedAssetIdForEdit, setSelectedAssetIdForEdit] = React.useState<string | null>(null);
  const anchorOptions = Boolean(openOptions);
  const router = useRouter();
  const { showSnackbar } = useUI();

  // Get asset ID and code from route params (preferred) or fallback to localStorage
  const currentAssetId = (params?.assetId as string) || localStorage.getItem('AssetID') || '';
  const currentAssetCode = (params?.assetName as string) || '';

  const handleIconBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setOpenOptions(event.currentTarget);
  };

  const handleClose = () => {
    setOpenOptions(null);
  };

  /**
   * Handles asset deletion
   * - Calls API to delete the asset
   * - Shows success/error messages
   * - Navigates back to assets list on success
   */
  const handleDeleteAssets = async () => {
    if (!currentAssetId) {
      showSnackbar('error', 'Asset ID not found');
      setDeleteAsset(false);
      setSelectedAssetIdForDelete(null);
      return;
    }

    try {
      await assetsMainApi.deleteAsset(currentAssetId);
      showSnackbar('success', 'Asset deleted successfully.');
      
      // Close dialog and clear selection
      setDeleteAsset(false);
      setSelectedAssetIdForDelete(null);
      
      // Navigate back to assets list
      router.push(paths.dashboard.assets.index);
    } catch (error) {
      console.error('Error deleting asset:', error);
      showSnackbar('error', 'Failed to delete asset. Please try again.');
      setDeleteAsset(false);
      setSelectedAssetIdForDelete(null);
    }
  };

  // Handler to close the asset creation drawer
  const handleAssetCreationDrawerClose = () => {
    setAssetCreationDrawerOpen(false);
    setSelectedAssetIdForEdit(null);
  };

  return (
    <>
      <Stack 
        direction='row' 
        alignItems='center' 
        gap={0}
        sx={{ 
          margin: 0, 
          padding: 0, 
          height: 'auto',
          display: 'inline-flex'
        }}
      >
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
              if (currentAssetId) {
                setSelectedAssetIdForEdit(currentAssetId);
                setAssetCreationDrawerOpen(true);
              } else {
                showSnackbar('error', 'Asset ID not found');
              }
              handleClose();
            }}
          >
            Edit
          </MenuItem>
          {/* <MenuItem
            onClick={() => {
              handleClose();
            }}
          >
            Print
          </MenuItem> */}
          {/* <MenuItem
            onClick={() => {
              handleClose();
            }}
          >
            Export
          </MenuItem> */}
          <MenuItem
            onClick={() => {
              if (currentAssetId) {
                setSelectedAssetIdForDelete(currentAssetId);
                setDeleteAsset(true);
              } else {
                showSnackbar('error', 'Asset ID not found');
              }
              handleClose();
            }}
          >
            Delete
          </MenuItem>
        </Menu>
      </Stack>

      <CustomDialog
        isOpen={isDeleteAsset}
        onClose={() => {
          setDeleteAsset(false);
          setSelectedAssetIdForDelete(null);
        }}
        icon={faTrash}
        iconBackgroundColor='#FF1100'
        title={'Delete Asset'}
        content={'Are you sure you want to delete this asset? This action cannot be undone.'}
        button1Text={'No'}
        button2Text={'Yes'}
        Button1={() => {
          setDeleteAsset(false);
          setSelectedAssetIdForDelete(null);
        }}
        Button2={handleDeleteAssets}
      />

      {/* Asset Creation/Edit Drawer - Always rendered but hidden from layout when closed */}
      <Box
        sx={{
          display: 'none', // Hidden from layout flow - drawer uses portal anyway
        }}
      >
        <CreationEditPage
          isDrawerOpen={isAssetCreationDrawerOpen}
          onDrawerClose={handleAssetCreationDrawerClose}
          assetId={selectedAssetIdForEdit || undefined}
          onAssetCreated={async (assetId: string) => {
            // Show success message
            showSnackbar('success', 'Asset created successfully');
            
            // Call the refresh callback if provided
            if (onEditSuccess) {
              await onEditSuccess();
            }
          }}
          onAssetUpdated={async (assetId: string) => {
            // Show success message
            showSnackbar('success', 'Asset updated successfully');
            
            // Call the refresh callback if provided (e.g., from summary page)
            if (onEditSuccess) {
              await onEditSuccess();
            }
          }}
        />
      </Box>
    </>
  );
};

export default FavIcon;
