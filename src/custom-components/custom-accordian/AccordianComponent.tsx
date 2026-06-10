import React, { useEffect } from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Switch,
  FormControlLabel,
  Checkbox,
  Stack,
  Skeleton,
  Card,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Scrollbar } from 'src/components/scrollbar';
import { AccordionItemData } from './AccordionItem';

interface AccordianComponentProps {
  title: string;
  subtitle: string;
  switchToggle: string;
  toggleChecked: boolean;
  accordionOrder: number;
  content?: React.ReactNode;
  loadingState?: boolean;
  handleToggleChange: (event: any) => void;

  checked: boolean;
  indeterminate: boolean;
  handleAllCheckboxChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  totalPermissions: number;
  totalSelectedItems: number;
  isExpanded: boolean;
  expandOnChange: () => void; // Consider passing an event or specific data if needed
}
// AccordionComponent renders the parent container for accordion items.
const AccordianComponent: React.FC<AccordianComponentProps> = ({
  title,
  subtitle,
  switchToggle,
  toggleChecked,
  content,
  accordionOrder,
  loadingState = true,
  handleToggleChange,

  checked,
  indeterminate,
  handleAllCheckboxChange,
  totalPermissions,
  totalSelectedItems,
  isExpanded,
  expandOnChange,
}) => {
  return (
    <Card sx={{ order: accordionOrder }}>
      <Accordion
        expanded={isExpanded}
        onChange={expandOnChange}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            height: '70px',
            pr: 4,
          }}
        >
          <div>
            <Typography
              variant="h6"
              color="text.primary"
              sx={{ fontSize: '16px !important' }}
            >
              {loadingState ? (
                <Skeleton
                  width={150}
                  height={25}
                  animation="wave"
                  variant="rounded"
                />
              ) : (
                title
              )}
            </Typography>
            <Typography
              variant="body2"
              color="text.primary"
            >
              {loadingState ? (
                <Skeleton
                  width={250}
                  height={10}
                  animation="wave"
                  variant="rounded"
                  sx={{ marginTop: 1 }}
                />
              ) : (
                subtitle
              )}
            </Typography>
          </div>
          {loadingState ? (
            <Skeleton
              width={40}
              height={25}
              animation="wave"
              variant="rounded"
              sx={{
                position: 'absolute',
                right: 50,
                top: '50%',
                transform: 'translateY(-50%)',
                mr: 2,
              }}
            />
          ) : (
            <Switch
              name={switchToggle}
              checked={toggleChecked}
              onClick={(event) => {
                event.stopPropagation(); // Stop event propagation
                handleToggleChange(event); // Your switch handler function
              }}
              sx={{
                position: 'absolute',
                right: 50,
                top: '50%',
                transform: 'translateY(-50%)',
                mr: 2,
              }}
            />
          )}
        </AccordionSummary>
        <AccordionDetails sx={{ padding: '0px 0px 16px 0px' }}>
          <Stack>
            <Stack sx={{ backgroundColor: 'rgba(99, 102, 241, .125)', padding: '0 15px' }}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={checked}
                    indeterminate={toggleChecked ? indeterminate : false}
                    onChange={handleAllCheckboxChange}
                    disabled={!toggleChecked}
                  />
                }
                label={
                  <Typography
                    variant="body1"
                    sx={{ fontWeight: 600 }}
                  >
                    {totalSelectedItems} of {totalPermissions} PERMISSIONS
                  </Typography>
                }
              />
            </Stack>
            {content && <Scrollbar sx={{ maxHeight: 'calc(100dvh - 400px)' }}>{content}</Scrollbar>}
          </Stack>
        </AccordionDetails>
      </Accordion>
    </Card>
  );
};

export default AccordianComponent;
