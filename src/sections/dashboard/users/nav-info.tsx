import React, { FC } from 'react';

import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import {
  Button,
  Menu,
  MenuItem,
  Typography,
  Link,
  Tooltip,
  Table,
  TableRow,
  TableCell,
  Box,
  Snackbar,
  SlideProps,
  Slide,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { PropertyList } from 'src/components/property-list';
import { PropertyListItem } from 'src/components/property-list-item';
import AvatarGroup from '@mui/material/AvatarGroup';
import Avatar from '@mui/material/Avatar';

import { usePathname } from 'src/lib/hooks/use-pathname';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { SeverityPill } from 'src/components/severity-pill';
import { faCircleInfo, faTableColumns } from '@fortawesome/pro-regular-svg-icons';
import MuiAlert, { AlertProps } from '@mui/material/Alert';
import { useUI } from 'src/lib/hooks/use-ui';
import { display, fontWeight } from '@mui/system';

interface NavInfoProps {
  title?: string;
  onCreate?: () => void;
  userRole?: string;
  showProjectInfo?: boolean;
}

const NavInfo: FC<NavInfoProps> = (props) => {
  const paths = usePathname();
  const pathNames = paths.split('/').filter((path) => path);
  const { title = pathNames[pathNames.length - 1], onCreate, showProjectInfo, userRole } = props;
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [anchorEl1, setAnchorEl1] = React.useState<null | HTMLElement>(null);
  const [anchorEl2, setAnchorEl2] = React.useState<null | HTMLElement>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const { showSnackbar } = useUI();

  const handleArchive = (event: React.MouseEvent<HTMLButtonElement>) => {
    showSnackbar('success', 'Project Added to Archives!');
  };
  const handleEdit = (event: React.MouseEvent<HTMLButtonElement>) => {
    setIsOpen(true);
  };
  const handleClickClose = () => {
    setIsOpen(false);
  };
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
    <>
      <Stack
        direction="column"
        alignItems="start"
      >
        <Typography
          variant="h2"
          color="text.primary"
          textTransform="capitalize"
        >
          {title}
          {userRole && (
            <Typography
              fontWeight="400"
              sx={{ display: 'inline-block' }}
            >
              &nbsp;- {userRole}
            </Typography>
          )}
        </Typography>
        {showProjectInfo && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 1 }}
          >
            a one line description of users
          </Typography>
        )}
      </Stack>
    </>
  );
};

export default NavInfo;
