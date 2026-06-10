import React, { useState, useRef, useEffect } from 'react';
import {
  Button,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  SvgIcon,
  Typography,
  Divider,
  Box,
} from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';

interface MenuItemInfo {
  text?: string;
  icon?: IconProp;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  content?: React.ReactElement<any> | React.ReactNode;
}

export interface CustomMenuButtonProps {
  buttonText?: string | React.ReactElement<any> | React.ReactNode | any;
  buttonSubtitleText?: string | any;
  buttonVariant?: 'text' | 'contained' | 'outlined';
  buttonColor?: 'primary' | 'inherit' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
  iconButtonColor?:
    | 'default'
    | 'inherit'
    | 'error'
    | 'info'
    | 'primary'
    | 'warning'
    | 'secondary'
    | 'success'
    | 'text.secondary';
  menuIconColor?:
    | 'disabled'
    | 'action'
    | 'inherit'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning';
  disabledButton?: boolean;
  isIconButton?: boolean;
  menuItems: MenuItemInfo[];
  startIcon?: IconProp;
  endIcon?: IconProp;
  buttonIcon?: IconProp;
  buttonIconSizeXS?: number;
  buttonIconSizeLG?: number;
  menuIconSizeXS?: number;
  menuIconSizeLG?: number;
  customMenuOpen?: boolean;
  menuMinWidth?: number | string;
  menuPaddingY?: number | string;
}

const CustomMenuButton: React.FC<CustomMenuButtonProps> = ({
  buttonText,
  buttonSubtitleText,
  menuItems = [],
  startIcon,
  endIcon,
  buttonIcon,
  buttonVariant = 'contained',
  buttonColor = 'primary',
  iconButtonColor = 'primary',
  menuIconColor = 'primary',
  disabledButton = false,
  isIconButton = false,
  buttonIconSizeXS = 20,
  buttonIconSizeLG = 24,
  menuIconSizeXS = 20,
  menuIconSizeLG = 24,
  customMenuOpen,
  menuMinWidth,
  menuPaddingY,
}) => {
  const [openMenu, setOpenMenu] = useState(false);
  const anchorMenu = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (customMenuOpen !== undefined) {
      setOpenMenu(customMenuOpen);
    }
  }, [customMenuOpen]);
  return (
    <>
      {!isIconButton ? (
        <Button
          variant={buttonVariant}
          disabled={disabledButton}
          color={buttonColor}
          startIcon={startIcon && <FontAwesomeIcon icon={startIcon} />}
          sx={{ color: buttonColor, fontWeight: 500, lineHeight: 1.72 }}
          endIcon={
            endIcon && (
              <SvgIcon
                sx={{
                  width: '15px',
                  height: '15px',
                  color: disabledButton ? 'gray' : 'primary',
                }}
              >
                <FontAwesomeIcon icon={endIcon} />
              </SvgIcon>
            )
          }
          ref={anchorMenu}
          onClick={() => {
            setOpenMenu((x) => !x);
          }}
        >
          {buttonSubtitleText === '' ? (
            buttonText
          ) : (
            <Box sx={{ textAlign: 'left' }}>
              {buttonText}
              <Typography
                variant="body2"
                color={'text.secondary'}
              >
                {buttonSubtitleText}
              </Typography>
            </Box>
          )}
        </Button>
      ) : (
        <IconButton
          disabled={disabledButton}
          color={iconButtonColor !== 'text.secondary' ? iconButtonColor : 'default'}
          ref={anchorMenu}
          onClick={() => {
            setOpenMenu((x) => !x);
          }}
          sx={iconButtonColor === 'text.secondary' ? { color: 'text.secondary' } : {}}
        >
          <SvgIcon sx={{ fontSize: { xs: buttonIconSizeXS, lg: buttonIconSizeLG } }}>
            {buttonIcon && <FontAwesomeIcon icon={buttonIcon} />}
          </SvgIcon>
        </IconButton>
      )}
      <Menu
        id="simple-menu"
        anchorEl={anchorMenu.current}
        keepMounted
        open={openMenu}
        onClose={() => {
          setOpenMenu(false);
        }}
        slotProps={{
          paper: {
            sx: {
              ...(menuMinWidth !== undefined && { minWidth: `${menuMinWidth}px !important` }),
              ...(menuPaddingY !== undefined && {
                '& .MuiList-root': {
                  paddingTop: `${menuPaddingY}px !important`,
                  paddingBottom: `${menuPaddingY}px !important`,
                },
              }),
            },
          },
        }}
        sx={{
          '& .MuiList-root': {
            py: 0,
          },
        }}
      >
        {menuItems.map((item, index) => {
          if (item.title !== 'divider' && item.title !== 'custom') {
            return (
              <MenuItem
                key={index}
                onClick={() => {
                  if (!item.disabled) {
                    item.onClick();
                    setOpenMenu(false);
                  }
                }}
                disabled={item.disabled}
                sx={{
                  ...(menuMinWidth === undefined && { minWidth: { xs: 'auto', sm: '210px' } }),
                  color: item.disabled ? 'gray' : 'primary',
                  cursor: item.disabled ? 'not-allowed' : 'pointer',
                }}
              >
                <Stack
                  direction="row"
                  spacing={1}
                  display="flex"
                  justifyContent="center"
                  alignContent="center"
                  alignItems="center"
                >
                  {item.icon && (
                    <SvgIcon
                      sx={{ fontSize: { xs: menuIconSizeXS, lg: menuIconSizeLG } }}
                      color={menuIconColor}
                    >
                      <FontAwesomeIcon icon={item.icon} />
                    </SvgIcon>
                  )}
                  <Stack>
                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 500, fontSize: { xs: 14, lg: 16 } }}
                    >
                      {item.title}
                    </Typography>
                    {item.text && <Typography variant="caption">{item.text}</Typography>}
                  </Stack>
                </Stack>
              </MenuItem>
            );
          } else if (item.title === 'divider') {
            return <Divider key={index} />;
          } else {
            return item?.content ? React.cloneElement(item?.content as React.ReactElement, { key: index }) : null;
          }
        })}
      </Menu>
    </>
  );
};

export default CustomMenuButton;
