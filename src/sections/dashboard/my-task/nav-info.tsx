import React, { FC } from 'react';

import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import { Button, Menu, MenuItem, Typography, Link } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import MoreVertSharpIcon from '@mui/icons-material/MoreVertSharp';

import { usePathname } from 'src/lib/hooks/use-pathname';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/pro-light-svg-icons';

interface NavInfoProps {
  title?: string;
  editable?: boolean;
  more?: boolean;
  onCreate?: () => void;
}

const NavInfo: FC<NavInfoProps> = (props) => {
  const paths = usePathname();
  const pathNames = paths.split('/').filter((path) => path);
  const { title = pathNames[pathNames.length - 1], editable, more, onCreate } = props;
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [anchorEl1, setAnchorEl1] = React.useState<null | HTMLElement>(null);
  const [anchorEl2, setAnchorEl2] = React.useState<null | HTMLElement>(null);
  const openMenu = Boolean(anchorEl);
  const openMenu1 = Boolean(anchorEl1);
  const openMenu2 = Boolean(anchorEl2);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleClick1 = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl1(event.currentTarget);
  };
  const handleClick2 = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl2(event.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
    setAnchorEl1(null);
    setAnchorEl2(null);
  };

  const handleCreate = () => {
    if (onCreate) onCreate();
    handleClose();
  };
  return (
    <Stack
      direction="row"
      alignItems="center"
      sx={{
        marginTop: '0 !important',
      }}
    >
      <Typography
        variant="h5"
        color="text.primary"
        textTransform="capitalize"
      >
        {title}
      </Typography>
      <IconButton
        id="project-menu"
        aria-controls={openMenu ? 'project-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={openMenu ? 'true' : undefined}
        onClick={handleClick}
      >
        <SvgIcon>
          <KeyboardArrowDownIcon />
        </SvgIcon>
      </IconButton>
      <Menu
        id="project-menu"
        anchorEl={anchorEl}
        open={openMenu}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'project-menu',
        }}
      >
        <MenuItem onClick={handleClose}>Task 1</MenuItem>
        <MenuItem onClick={handleClose}>Task 3</MenuItem>
        <MenuItem onClick={handleClose}>Task 3</MenuItem>
      </Menu>
      {more && (
        <>
          <IconButton
            id="export-menu"
            aria-controls={openMenu1 ? 'export-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={openMenu1 ? 'true' : undefined}
            onClick={handleClick1}
          >
            <SvgIcon>
              <MoreVertSharpIcon />
            </SvgIcon>
          </IconButton>
          <Menu
            id="export-menu"
            anchorEl={anchorEl1}
            open={openMenu1}
            onClose={handleClose}
            MenuListProps={{
              'aria-labelledby': 'export-menu',
            }}
          >
            <MenuItem onClick={handleClose}>Export</MenuItem>
          </Menu>
        </>
      )}

      {/* {editable ? (
        <Button
          variant="contained"
          size="small"
          disableElevation
          startIcon={
            <SvgIcon sx={{ fontSize: 14 }}>
              <FontAwesomeIcon icon={faPenToSquare} />
            </SvgIcon>
          }
        >
          Edit
        </Button>
      ) : (
        <Button
          id="create-button"
          aria-controls={openMenu2 ? 'create-button' : undefined}
          aria-haspopup="true"
          aria-expanded={openMenu2 ? 'true' : undefined}
          variant="contained"
          size="small"
          disableElevation
          onClick={handleClick2}
          endIcon={<KeyboardArrowDownIcon />}
        >
          Create
        </Button>
      )} */}
      {/* <Menu
        id="create-button"
        anchorEl={anchorEl2}
        open={openMenu2}
        onClose={handleClose}
        MenuListProps={{
          'aria-labelledby': 'create-button',
        }}
      >
        <MenuItem onClick={handleCreate}>Create</MenuItem>
      </Menu> */}
    </Stack>
  );
};

export default NavInfo;
