import React, { useState, useRef } from 'react';
import { Button, Menu, MenuItem, Stack, SvgIcon, Typography, FormControlLabel, Checkbox } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';

interface MenuItemInfo {
  title: string;
  value?: string;
  onClick: () => void;
}

export interface CustomChecklistButtonProps {
  buttonText: string | any;
  buttonVariant?: 'text' | 'contained' | 'outlined';
  buttonColor?: 'black' | 'primary' | 'inherit' | 'white';
  disabledButton?: boolean;
  menuItems: MenuItemInfo[];
  startIcon?: IconProp;
  endIcon?: IconProp;
  selectedValue?: string;
  onClick?: () => void;
}

const CustomChecklistButton: React.FC<CustomChecklistButtonProps> = ({
  buttonText,
  menuItems,
  startIcon,
  endIcon,
  buttonVariant = 'contained',
  buttonColor = 'primary',
  disabledButton = false,
  selectedValue,
  onClick,
}) => {
  const [openMenu, setOpenMenu] = useState(false);
  const anchorMenu = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <Button
        variant={buttonVariant}
        disabled={disabledButton}
        startIcon={startIcon && <FontAwesomeIcon icon={startIcon} />}
        style={{ color: buttonColor }}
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
          if (onClick) {
            onClick();
          }
          setOpenMenu(x => !x);
        }}
      >
        {buttonText}
      </Button>
      <Menu
        id='simple-menu'
        anchorEl={anchorMenu.current}
        keepMounted
        open={openMenu}
        onClose={() => {
          setOpenMenu(false);
        }}
      >
        {menuItems.map(item => (
          <MenuItem
            key={item.title}
            onClick={() => {
              item.onClick();
              //setOpenMenu(false);
            }}
          >
            <Stack direction='column' display='flex' justifyContent='center' alignContent='flex-start' alignItems='flex-start'>
              <FormControlLabel
                sx={{
                  mr: 0,
                }}
                control={
                  <Checkbox
                    checked={selectedValue === item.value}
                    onChange={() => {
                      item.onClick();
                    }}
                  />
                }
                label={item.title}
              />
            </Stack>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default CustomChecklistButton;
