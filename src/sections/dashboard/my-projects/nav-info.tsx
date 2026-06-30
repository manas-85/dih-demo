import React, { FC } from 'react';

import Stack from '@mui/material/Stack';
import { Typography } from '@mui/material';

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
          className="page-header-title"
        >
          {title}
        </Typography>
        {showProjectInfo && (
          <Typography
            variant="subtitle1"
            color="text.secondary"
            className="page-header-subtitle"
            sx={{ mt: 1, pr: 2 }}
          >
            {subTitle}
          </Typography>
        )}
      </Stack>
    </>
  );
};

export default NavInfo;
