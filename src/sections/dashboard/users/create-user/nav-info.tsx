import React, { FC } from 'react';

import Stack from '@mui/material/Stack';
import { Typography } from '@mui/material';

import { usePathname } from 'src/lib/hooks/use-pathname';

interface NavInfoProps {
  title?: React.ReactNode;
  subTitle?: string;
  onCreate?: () => void;
  showProjectInfo?: boolean;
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
