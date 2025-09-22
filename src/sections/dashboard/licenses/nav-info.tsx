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

interface NavInfoProps {
  title?: string;
  onCreate?: () => void;
  showProjectInfo?: boolean;
  subTitle?: string;
}

const owners = [
  {
    avatar: '/assets/avatars/avatar-anika-visser.png',
    name: 'Anika Visser',
    shortName: 'AV',
  },
  {
    avatar: '/assets/avatars/avatar-miron-vitold.png',
    name: 'Mike Jennifer',
    shortName: 'MJ',
  },
  {
    avatar: '/assets/avatars/avatar-miron-vitold.png',
    name: 'Kate Lorrance',
    shortName: 'KL',
  },
  {
    avatar: '/assets/avatars/avatar-miron-vitold.png',
    name: 'Jaccob Martin',
    shortName: 'JM',
  },
];

function getColorByIndex(index: number) {
  const colors = ['#B5D0FF', '#E7B5FF', '#B5FFDD', '#FFE8B5'];
  return colors[index % colors.length];
}

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(props, ref) {
  return (
    <MuiAlert
      elevation={6}
      ref={ref}
      variant="filled"
      {...props}
    />
  );
});

function SlideTransition(props: SlideProps) {
  return (
    <Slide
      {...props}
      direction="up"
    />
  );
}

const NavInfo: FC<NavInfoProps> = (props) => {
  const paths = usePathname();
  const pathNames = paths.split('/').filter((path) => path);
  const { title = pathNames[pathNames.length - 1], onCreate, showProjectInfo, subTitle } = props;
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [anchorEl1, setAnchorEl1] = React.useState<null | HTMLElement>(null);
  const [anchorEl2, setAnchorEl2] = React.useState<null | HTMLElement>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const openMenu = Boolean(anchorEl);
  const openMenu1 = Boolean(anchorEl1);
  const openMenu2 = Boolean(anchorEl2);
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
        </Typography>
        {showProjectInfo && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 1.5 }}
          >
            {subTitle}
          </Typography>
        )}
      </Stack>
    </>
  );
};

export default NavInfo;
