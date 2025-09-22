import React, { useEffect } from 'react';
import {
    Checkbox,
    FormControlLabel,
} from '@mui/material';
import { PermissionItem } from 'src/sections/dashboard/role-permission/create-role/permission/role-permission-table';

// GenericCheckboxGroup renders a group of checkboxes within each individual AccordionItem.
const GenericCheckboxGroup: React.FC<{
    items: PermissionItem[];
    selectedItems: string[];
    disabled?: boolean;
}> = ({ items, selectedItems, disabled }) => (
    <>
      {items.map((item, index) => (
        <FormControlLabel
          key={index}
          label={item.label}
          control={
            <Checkbox
              checked={selectedItems.includes(item.label)}
              onChange={(event) => {
                item.onChange(event);
              }}
              disabled={disabled}
            />
          }
        />
      ))}
    </>
  );
  export default GenericCheckboxGroup;