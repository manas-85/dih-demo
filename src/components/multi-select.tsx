import type { ChangeEvent, FC } from 'react';
import { useCallback } from 'react';
import ChevronDownIcon from '@untitled-ui/icons-react/build/esm/ChevronDown';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import SvgIcon from '@mui/material/SvgIcon';

import { usePopover } from 'src/lib/hooks/use-popover';

interface MultiSelectProps {
  label: string;
  // Same as type as the value received above
  onChange?: (value: any[]) => void;
  options: { label: string; value: unknown }[];
  // This should accept string[], number[] or boolean[]
  value: any[];
  disabled?: boolean;
}

export const MultiSelect: FC<MultiSelectProps> = props => {
  const { label, onChange, options, value = [], disabled = false, ...other } = props;
  const popover = usePopover<HTMLButtonElement>();

  const handleValueChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>): void => {
      let newValue = [...value];
      const targetValue = event.target.value;

      console.log('MultiSelect handleValueChange:', {
        checked: event.target.checked,
        targetValue,
        currentValue: value,
        newValue: newValue,
      });

      if (event.target.checked) {
        // Convert string to number if the value is numeric
        const numericValue = isNaN(Number(targetValue)) ? targetValue : Number(targetValue);
        newValue.push(numericValue);
      } else {
        // Convert string to number for comparison if the value is numeric
        const numericValue = isNaN(Number(targetValue)) ? targetValue : Number(targetValue);
        newValue = newValue.filter(item => item !== numericValue);
      }

      console.log('MultiSelect newValue after change:', newValue);
      onChange?.(newValue);
    },
    [onChange, value]
  );

  return (
    <>
      <Button
        color='inherit'
        disabled={disabled}
        endIcon={
          <SvgIcon>
            <ChevronDownIcon />
          </SvgIcon>
        }
        onClick={popover.handleOpen}
        ref={popover.anchorRef}
        {...other}
      >
        {label}
      </Button>
      <Menu anchorEl={popover.anchorRef.current} onClose={popover.handleClose} open={popover.open} PaperProps={{ style: { width: 250 } }}>
        {options.map(option => (
          <MenuItem key={option.label}>
            <FormControlLabel
              control={<Checkbox checked={value.includes(option.value)} onChange={handleValueChange} value={String(option.value)} />}
              label={option.label}
              sx={{
                flexGrow: 1,
                mr: 0,
              }}
            />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};
