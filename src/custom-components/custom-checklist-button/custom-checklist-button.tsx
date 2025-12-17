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
  /**
   * Single selected value (legacy behaviour)
   */
  selectedValue?: string;
  /**
   * Multi-select support (AUG-363):
   * When provided, checkboxes will be treated as multi-select and
   * will be checked if the item.value exists in this array.
   * This is fully controlled by the parent – the component does not
   * mutate this array internally.
   */
  multiSelectSelectedValues?: string[];
  /**
   * When true, the special "All" option should render as checked.
   * Used together with multiSelectSelectedValues when all items are selected
   * but we intentionally send a null filter to the API.
   */
  allSelected?: boolean;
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
  multiSelectSelectedValues: multiSelectSelectedValues,
  allSelected,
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
        {menuItems.map((item, index) => (
          <MenuItem key={item.value || item.title || index}>
            <Stack
              direction='column'
              display='flex'
              justifyContent='center'
              alignContent='flex-start'
              alignItems='flex-start'
            >
              <FormControlLabel
                sx={{
                  mr: 0,
                }}
                control={
                  <Checkbox
                    onClick={event => {
                      // Ensure clicking on checkbox (directly or via label) toggles selection
                      // without propagating up and closing the menu.
                      event.stopPropagation();
                      item.onClick();
                    }}
                    checked={
                      // Special case: "All" option should reflect full-selection state
                      item.value === 'All' && allSelected
                        ? true
                        : // Multi-select takes precedence when provided
                          Array.isArray(multiSelectSelectedValues) && item.value
                          ? multiSelectSelectedValues.includes(item.value)
                          : selectedValue === item.value
                    }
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
