import type { FC } from 'react';
import React from 'react';
import Dialog from '@mui/material/Dialog';
import { TransitionProps } from '@mui/material/transitions';
import Slide from '@mui/material/Slide';
import Container from '@mui/material/Container';

import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';
import { Box, Button } from '@mui/material';
import { ProjectCreateForm } from './project-create-form';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFloppyDisk, faXmark } from '@fortawesome/pro-light-svg-icons';

interface CreateProjectDrawerProps {
  onClose?: () => void;
  open?: boolean;
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>
) {
  return (
    <Slide
      direction="up"
      ref={ref}
      {...props}
    />
  );
});

export const CreateProjectDialog: FC<CreateProjectDrawerProps> = (props) => {
  const { onClose, open = false } = props;

  return (
    <Dialog
      fullScreen
      onClose={onClose}
      open={open}
      TransitionComponent={Transition}
    >
      <Box
        sx={{
          flexGrow: 1,
          p: 3,
        }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
        >
          <Stack>
            <Typography variant="h5">Create New Project</Typography>
            <Typography
              variant="body2"
              color="text.secondary"
            >
              Take a complete view when working on your projects.
            </Typography>
          </Stack>
          <Stack
            alignItems="center"
            direction="row"
            spacing={1}
          >
            <Button
              type="submit"
              variant="contained"
              // startIcon={
              //   <SvgIcon>
              //     <FontAwesomeIcon icon={faFloppyDisk} />
              //   </SvgIcon>
              // }
            >
              Save
            </Button>
            <Button
              color="inherit"
              onClick={onClose}
              variant='contained'
              // startIcon={
              //   <SvgIcon>
              //     <FontAwesomeIcon icon={faXmark} />
              //   </SvgIcon>
              // }
            >
              Cancel
            </Button>
          </Stack>
        </Stack>
        <Container maxWidth="lg">
          <ProjectCreateForm handleCancel={onClose} />
        </Container>
      </Box>
    </Dialog>
  );
};
