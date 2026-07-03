import React, { FC } from 'react';
import {
  Box,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  Stack,
  SvgIcon,
  Typography,
  Tooltip,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes } from '@fortawesome/pro-light-svg-icons';

interface CustomDrawerProps {
  isOpen: boolean;
  onClose?: () => void;
  titleVariant?:
    | 'body1'
    | 'body2'
    | 'button'
    | 'caption'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6'
    | 'inherit'
    | 'overline'
    | 'subtitle1'
    | 'subtitle2';
  titleColor?: string | 'text.primary' | 'text.secondary';
  title?: string | React.ReactNode;
  subTitleVariant?:
    | 'body1'
    | 'body2'
    | 'button'
    | 'caption'
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 'h6'
    | 'inherit'
    | 'overline'
    | 'subtitle1'
    | 'subtitle2';
  subTitleColor?: string | 'text.primary' | 'text.secondary';
  subTitle?: string | React.ReactNode;
  showComponent?: boolean;
  component?: React.ReactElement<any> | React.ReactNode;
  actionButton?: React.ReactElement<any> | React.ReactNode;
  content: string | React.ReactNode | React.ReactElement<any>;
  drawerWidth?: string | number;
  contentPadding?: string | number;
  fullWidthDrawer?: boolean;
  hideBackDrop?: boolean;
  commentStyle?: boolean;
  showSubTitle?: boolean; // not implemented yet
  selectableBackground?: boolean;
  hideHeader?: boolean;
  headerContent?: React.ReactNode;
  /** Opt out of DIH drawer bodyLarge typography — use executive / per-component sx instead. */
  compactTypography?: boolean;
}

const CustomDrawer: FC<CustomDrawerProps> = ({
  isOpen,
  onClose,
  titleVariant = 'body1',
  titleColor = 'text.secondary',
  title = 'Title',
  subTitleVariant = 'subtitle1',
  subTitleColor = 'text.primary',
  subTitle = 'Sub-Title',
  showComponent = false,
  component,
  actionButton,
  content = 'Content',
  drawerWidth = 1000,
  contentPadding = 2,
  fullWidthDrawer = false,
  hideBackDrop = false,
  commentStyle = false,
  showSubTitle = true,
  selectableBackground = false,
  hideHeader = false,
  headerContent,
  compactTypography = false,
}) => {
  const drawerWidthCss = typeof drawerWidth === 'number' ? `${drawerWidth}px` : drawerWidth;
  const paperClassName = compactTypography ? 'dih-drawer-compact' : undefined;

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={onClose}
      hideBackdrop={hideBackDrop}
      sx={{
        pointerEvents: selectableBackground ? 'none' : 'auto',
      }}
      PaperProps={{
        className: paperClassName,
        sx: {
          maxWidth: {
            xs: '100vw',
            md: fullWidthDrawer ? '100%' : `min(${drawerWidthCss}, calc(100vw - 64px))`,
            xl: fullWidthDrawer ? '100%' : drawerWidth,
          },
          width: {
            xs: '100vw',
            md: fullWidthDrawer ? 'calc(100vw - 64px)' : '100%',
          },
          borderTopLeftRadius: { xs: 0, md: 20 },
          borderTopRightRadius: { xs: 0, md: commentStyle ? 20 : 0 },
          borderBottomLeftRadius: { xs: 0, md: 20 },
          borderBottomRightRadius: { xs: 0, md: commentStyle ? 20 : 0 },
          height: commentStyle ? { xs: '100dvh', md: 'calc(100dvh - 32px)' } : '100dvh',
          top: commentStyle ? { xs: 0, md: '16px' } : '0',
          right: commentStyle ? { xs: 0, md: '16px' } : '0',
          pointerEvents: 'auto',
        },
      }}
    >
      {hideHeader ? (
        headerContent ? (
          <Stack
            alignItems='center'
            direction='row'
            gap={2}
            justifyContent='space-between'
            sx={{ borderBottom: '1px solid', borderColor: 'divider', px: 2, py: 1.5 }}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>{headerContent}</Box>
            <DialogActions sx={{ flexShrink: 0, p: 0 }}>
              <Stack direction='row' spacing={0.75}>
                {actionButton ? (
                  actionButton
                ) : (
                  <IconButton onClick={onClose} sx={{ minHeight: 36, minWidth: 36 }}>
                    <SvgIcon fontSize='small'>
                      <FontAwesomeIcon icon={faTimes} />
                    </SvgIcon>
                  </IconButton>
                )}
              </Stack>
            </DialogActions>
          </Stack>
        ) : null
      ) : (
        <Stack
          direction="row"
          gap={2}
          justifyContent="space-between"
          alignItems="center"
          py={2}
          px={2}
        >
          <DialogTitle
            sx={{
              padding: 0,
              mt: 0,
              maxWidth: { xs: 160, sm: 200, md: 300, lg: 'none' },
              lineHeight: { xs: 1.3, lg: 1.2 },
            }}
          >
            <Box>
              <Typography
                variant={titleVariant}
                color={titleColor}
              >
                {title}
              </Typography>
              {!commentStyle && (
                <Tooltip title={typeof subTitle === 'string' ? subTitle : ''}>
                  <Typography
                    variant={subTitleVariant}
                    color={subTitleColor}
                    noWrap
                    sx={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: { xs: 160, sm: 200, md: 300, lg: 400 },
                    }}
                  >
                    {subTitle}
                  </Typography>
                </Tooltip>
              )}
            </Box>
          </DialogTitle>
          {showComponent && (
            <>
              <Stack alignItems="center">{component}</Stack>
            </>
          )}
          <DialogActions sx={{ padding: 0 }}>
            <Stack
              direction="row"
              spacing={2}
            >
              {actionButton ? (
                actionButton
              ) : (
                <IconButton
                  onClick={onClose}
                  sx={{ minWidth: 44, minHeight: 44 }}
                >
                  <SvgIcon fontSize="small">
                    <FontAwesomeIcon icon={faTimes} />
                  </SvgIcon>
                </IconButton>
              )}
            </Stack>
          </DialogActions>
        </Stack>
      )}
      <DialogContent
        sx={{ p: contentPadding }}
      >
        {content}
      </DialogContent>
    </Drawer>
  );
};

export default CustomDrawer;
