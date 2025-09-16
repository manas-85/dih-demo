import React, { useState } from 'react';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCaretRight } from '@fortawesome/pro-solid-svg-icons';

const RecursiveMenuItem = ({ menuItem, onClose }) => {
  const [subMenuAnchorEl, setSubMenuAnchorEl] = useState(null);

  // const handleClick = (event) => {
  //   setSubMenuAnchorEl(event.currentTarget);
  // };
  const handleClick = (event) => {
    if (menuItem.subMenu) {
      setSubMenuAnchorEl(event.currentTarget);
    } else {
      if (menuItem.onClick) {
        menuItem.onClick();
      }
      onClose();
    }
  };

  const handleClose = () => {
    setSubMenuAnchorEl(null);
    onClose();
  };

  return (
    <div>
      <MenuItem
        // onClick={menuItem.subMenu ? handleClick : handleClose}
        onClick={handleClick}
        className={menuItem.subMenu && 'subMenu'}
      >
        {!menuItem.subMenu ? (
          <>{menuItem.label}</>
        ) : (
          <>
            <span className="subMenuParent">{menuItem.label}</span>
            <span className="subMenuCaret">
              <FontAwesomeIcon icon={faCaretRight} />
            </span>
          </>
        )}
      </MenuItem>
      {menuItem.subMenu && (
        <Menu
          anchorEl={subMenuAnchorEl}
          open={Boolean(subMenuAnchorEl)}
          onClose={handleClose}
          anchorOrigin={{
            vertical: 'top',
            horizontal: 'left',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: 'right',
          }}
        >
          {menuItem.subMenu.map((subMenuItem, index) => (
            <RecursiveMenuItem
              key={index}
              menuItem={subMenuItem}
              onClose={handleClose}
            />
          ))}
        </Menu>
      )}
    </div>
  );
};

export default RecursiveMenuItem;
