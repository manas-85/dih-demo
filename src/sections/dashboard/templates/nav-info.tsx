import React, { FC, useEffect } from 'react';
import Stack from '@mui/material/Stack';
import { Typography, SlideProps, Slide } from '@mui/material';
import { usePathname } from 'src/lib/hooks/use-pathname';

interface NavInfoProps {
  title?: React.ReactNode;
  onCreate?: () => void;
  showProjectInfo?: boolean;
  subTitle?: string;
}

const NavInfo: FC<NavInfoProps> = (props) => {
  const paths = usePathname();
  const pathNames = paths.split('/').filter((path) => path);
  const { title = pathNames[pathNames.length - 1], onCreate, showProjectInfo, subTitle } = props;
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const [anchorEl1, setAnchorEl1] = React.useState<null | HTMLElement>(null);
  const [anchorEl2, setAnchorEl2] = React.useState<null | HTMLElement>(null);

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
        >
          {title}
        </Typography>
        {showProjectInfo && (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mt: 1 }}
          >
            {subTitle}
          </Typography>
        )}
      </Stack>
    </>
  );
};

export default NavInfo;
