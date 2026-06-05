import React, { useState, useRef, useEffect } from 'react';
import {
  Button,
  ButtonGroup,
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

import { faCaretDown } from '@fortawesome/pro-solid-svg-icons';

interface MenuItemInfo {
  text?: string;
  icon?: IconProp;
  title: string;
  onClick: () => void;
  disabled?: boolean;
  content?: React.ReactElement<any> | React.ReactNode;
}

export interface CustomGroupButtonProps {
  buttonText?: string | React.ReactElement<any> | React.ReactNode | any;
  buttonSubtitleText?: string | any;
  buttonVariant?: 'text' | 'contained' | 'outlined';
  buttonColor?: 'primary' | 'inherit' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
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
  menuItems: MenuItemInfo[];
  menuIconSizeXS?: number;
  menuIconSizeLG?: number;
  customMenuOpen?: boolean;
  onButtonClick: () => void;
}

const CustomGroupButton: React.FC<CustomGroupButtonProps> = ({
  buttonText,
  buttonSubtitleText,
  menuItems = [],
  buttonVariant = 'contained',
  buttonColor = 'primary',
  menuIconColor = 'primary',
  disabledButton = false,
  menuIconSizeXS = 14,
  menuIconSizeLG = 16,
  customMenuOpen,
  onButtonClick,
}) => {
  const [openMenu, setOpenMenu] = useState(false);
  const anchorMenu = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (customMenuOpen) {
      setOpenMenu(false); // If the parent passed the prop, set it
    }
    console.log('customMenuOpen:', customMenuOpen);
  }, [customMenuOpen, openMenu]);
  return (
    <>
      <ButtonGroup
        variant={buttonVariant}
        disabled={disabledButton}
        color={buttonColor}
      >
        <Button
          variant={buttonVariant}
          disabled={disabledButton}
          color={buttonColor}
          sx={{ color: buttonColor, fontWeight: 500, lineHeight: 1.72 }}
          onClick={() => {
            onButtonClick();
            setOpenMenu(false);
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
        <Button
          size="small"
          ref={anchorMenu}
          sx={{ px: '9px !important' }}
          onClick={() => {
            setOpenMenu((x) => !x);
          }}
        >
          <SvgIcon
            sx={{
              fontSize: {
                xs: menuIconSizeXS + 'px !important',
                lg: menuIconSizeLG + 'px !important',
              },
            }}
          >
            <FontAwesomeIcon icon={faCaretDown} />
          </SvgIcon>
        </Button>
      </ButtonGroup>

      <Menu
        id="simple-menu"
        anchorEl={anchorMenu.current}
        keepMounted
        open={openMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        onClose={() => {
          setOpenMenu(false);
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
                  minWidth: { xs: 'auto', sm: '210px' },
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
            return <React.Fragment key={index}>{item.content}</React.Fragment>;
          }
        })}
      </Menu>
    </>
  );
};

export default CustomGroupButton;
