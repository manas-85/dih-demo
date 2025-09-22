import React, { FC, useEffect, useState } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  FormControlLabel,
  Checkbox,
  Stack,
  Chip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import GenericCheckboxGroup from './GenericCheckboxGroup';
import { PermissionItem } from 'src/sections/dashboard/role-permission/create-role/permission/role-permission-table';

import { Scrollbar } from 'src/components/scrollbar';

export interface AccordionItemData {
  title: string;
  checked: boolean;
  indeterminate: boolean;
  disabled?: boolean;
  expanded: boolean;
  onChange: () => void; // Consider passing an event or specific data if needed
  onAllChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  selectedItemsData?: string[] | null; // Make it optional
  childArrayss?: PermissionItem[] | null; // Make it optional
  expandIcon?: React.ReactNode;
}

interface AccordionItemProps {
  accordionItem: AccordionItemData;
  index: number;
  toggleChecked: boolean;
  filteredItems?: PermissionItem[];
}
// AccordionItem represents each individual item within the accordion.
const AccordionItem: FC<AccordionItemProps> = ({
  accordionItem,
  index,
  toggleChecked,
  filteredItems,
}) => {
  return (
    <Accordion
      expanded={accordionItem.expanded}
      onChange={accordionItem.onChange}
      sx={{ '&.MuiAccordion-root': { border: '0px', boxShadow: 'none' } }}
    >
      <AccordionSummary
        expandIcon={accordionItem.expandIcon || undefined} // Set to undefined if null
        aria-controls={`panel-content`}
        id={`panel-header`}
        sx={{
          height: '30px',
          '&.MuiAccordionSummary-root.Mui-expanded': { minHeight: '48px' },
        }}
      >
        <FormControlLabel
          control={
            <Checkbox
              checked={accordionItem.checked}
              indeterminate={toggleChecked ? accordionItem.indeterminate : false}
              onChange={(event) => accordionItem.onAllChange(event)}
              disabled={!toggleChecked}
            />
          }
          label={
            <Typography
              variant="body1"
              sx={{ fontWeight: 600, color: accordionItem.checked ? 'inherit' : 'GrayText' }}
            >
              {accordionItem.title}
            </Typography>
          }
        />
        <Scrollbar sx={{ width: '400px' }}>
          <Stack
            height="34px"
            direction="row"
            alignItems="center"
          >
            {accordionItem.selectedItemsData &&
              accordionItem.selectedItemsData.slice(0, 3).map((item, index) => (
                <Chip
                  key={index}
                  label={item}
                  variant="outlined"
                  color="primary"
                  sx={{
                    backgroundColor: 'primary.light',
                    width: 'auto',
                    ml: 1,
                    height: '24px',
                    color: 'primary.main',
                  }}
                />
              ))}
            {accordionItem.selectedItemsData && accordionItem.selectedItemsData.length > 3 && (
              <Chip
                key="more"
                label={`+${accordionItem.selectedItemsData.length - 3} more`}
                variant="outlined"
                color="primary"
                sx={{
                  backgroundColor: 'primary.light',
                  width: 'auto',
                  ml: 1,
                  height: '24px',
                  color: 'primary.main',
                }}
              />
            )}
          </Stack>
        </Scrollbar>
      </AccordionSummary>
      {accordionItem.selectedItemsData && accordionItem.childArrayss && filteredItems && (
        <AccordionDetails sx={{ padding: '0px 16px' }}>
          <Stack gap={0}>
            <>
              <GenericCheckboxGroup
                items={filteredItems.length > 0 ? filteredItems : accordionItem.childArrayss}
                selectedItems={accordionItem.selectedItemsData}
                disabled={!toggleChecked}
              />
            </>
          </Stack>
        </AccordionDetails>
      )}
    </Accordion>
  );
};
export default AccordionItem;
