import * as React from 'react';
import { Autocomplete, Avatar, AvatarGroup, Stack, TextField } from '@mui/material';
import { useGridApiContext, GridRenderEditCellParams } from '@mui/x-data-grid-premium';

interface CustomAssigneeEditComponentProps extends GridRenderEditCellParams {
  assignedRows: any[];
  setAssignedRows: (updatedRows: any[]) => void;
  setEditedCells: (editedCells: any) => void;
  rowDataset: any[];
  avatarBackgroundColors: { id: number|string; color: string }[];
  isSingleSelect?: boolean;
}

const CustomAssigneeEditComponent: React.FC<CustomAssigneeEditComponentProps> = ({
  id,
  value,
  field,
  row,
  assignedRows,
  setAssignedRows,
  setEditedCells,
  rowDataset,
  avatarBackgroundColors,
  isSingleSelect = false, // Default value as false
}) => {
  const apiRef = useGridApiContext();
  const [selectedValues, setSelectedValues] = React.useState<any>(row);

  const handleValueChange = (event: any, newValue: any) => {
    const updatedValue = isSingleSelect ? newValue : newValue.map((item: any) => item);

    row[field] = updatedValue;
    const updatedRowAssign = assignedRows.map((item) => {
      if (item.id === id) {
        return row; // Replace the object with the updated row where id matches
      } else {
        return item; // Keep the other objects unchanged
      }
    });

    setAssignedRows(updatedRowAssign);
    setSelectedValues(row);
    apiRef.current.setEditCellValue({
      id,
      field,
      value: isSingleSelect ? newValue : newValue ? newValue.map((item: any) => item) : '',
    });

    setEditedCells((prev: any) => ({
      ...prev,
      [id as string]: {
        ...prev[id as string],
        [field]: true,
      },
    }));
  };

  const uniqueOptions = new Set();
  // const flattenedOptions = rowDataset.flatMap((row: any) =>
  //   row[field].filter((option: string) => {
  //     if (!uniqueOptions.has(option)) {
  //       uniqueOptions.add(option);
  //       return true;
  //     }
  //     return false;
  //   })
  // );
  const flattenedOptions = rowDataset.flatMap((row: any) => {
    const fieldValue = row[field];

    // If the value is an array, filter it to remove duplicates
    if (Array.isArray(fieldValue)) {
      return fieldValue.filter((option: string) => {
        if (!uniqueOptions.has(option)) {
          uniqueOptions.add(option);
          return true;
        }
        return false;
      });
    }

    // If it's a single value, check for duplicates and return as an array
    if (!uniqueOptions.has(fieldValue)) {
      uniqueOptions.add(fieldValue);
      return [fieldValue];
    }

    return [];
  });

  const generateAvatarInitials = (name: string) => {
    const initials = name
      .split(' ')
      .map((word) => word[0])
      .join('');
    return initials.toUpperCase();
  };

  const renderOptionForAutoComplete = ({ key, ...props }: any, id: any) => {
    const colorNum: string = props.id;
    const lastChar: any = colorNum.substring(colorNum.length - 1);
    const intoNum: any = Number(lastChar);

    return (
      <li
        key={key}
        {...props}
      >
        <Stack
          direction="row"
          alignItems="center"
          spacing={1}
        >
          <Avatar
            sx={{
              width: 24,
              height: 24,
              backgroundColor:
                avatarBackgroundColors.find((color) => color.id === intoNum)?.color || '#FFFFFF',
            }}
          >
            {generateAvatarInitials(key)}
          </Avatar>
          <span>{key}</span>
        </Stack>
      </li>
    );
  };

  return isSingleSelect ? (
    // Single selection Autocomplete
    <Autocomplete
      className="editableDrawerAutocomplete"
      value={value ? value : null} // Single value instead of array
      onChange={handleValueChange} // Handle selection
      sx={{ width: '100%' }}
      options={flattenedOptions}
      getOptionLabel={(option) => option} // Assuming each option is a string
      isOptionEqualToValue={(option, value) => option === value}
      renderOption={(option) => renderOptionForAutoComplete(option, id)} // Render options
      renderInput={(params) => (
        <TextField
          {...params}
          variant="standard"
          InputProps={{
            ...params.InputProps,
            startAdornment: value ? (
              <Avatar
                sx={{
                  width: 24,
                  height: 24,
                  backgroundColor:
                    avatarBackgroundColors.find((color) => color.id === id)?.color || '#F9EBB2',
                  marginRight: '8px',
                }}
              >
                {generateAvatarInitials(value)}
              </Avatar>
            ) : null,
          }}
        />
      )}
      renderTags={() => null} // No tags in single selection
    />
  ) : (
    // Multiple selection Autocomplete
    <Autocomplete
      className="editableDrawerAutocomplete"
      multiple
      value={Array.isArray(value) ? value.map((item: any) => item) : []}
      onChange={handleValueChange}
      sx={{ width: '100%' }}
      options={flattenedOptions}
      getOptionLabel={(option) => option}
      isOptionEqualToValue={(option, value) => option === value}
      renderOption={(option) => renderOptionForAutoComplete(option, id)}
      renderInput={(params) => (
        <TextField
          {...params}
          variant="standard"
        />
      )}
      renderTags={(value, getTagProps) => (
        <div
          style={{ display: 'flex', alignItems: 'center' }}
          className="avatarContainer"
        >
          {selectedValues[field].length > 1 ? (
            <Stack
              direction="row"
              gap={0.5}
              alignItems="center"
              sx={{
                '& .MuiAvatar-circular.MuiAvatar-colorDefault': {
                  width: 24,
                  height: 24,
                  marginLeft: 0,
                },
              }}
            >
              <AvatarGroup max={3}>
                {selectedValues[field].map((item: any, index: number) => (
                  <Avatar
                    key={index}
                    sx={{
                      width: '25px',
                      height: '25px',
                      fontSize: '12px',
                      backgroundColor:
                        avatarBackgroundColors.find((color) => color.id === index)?.color ||
                        '#F9EBB2',
                    }}
                  >
                    {generateAvatarInitials(item)}
                  </Avatar>
                ))}
              </AvatarGroup>
            </Stack>
          ) : (
            <Stack
              direction="row"
              alignItems="center"
              gap={1}
            >
              {selectedValues[field].map((item: any, index: number) => (
                <React.Fragment key={index}>
                  <Avatar
                    sx={{
                      width: '25px',
                      height: '25px',
                      fontSize: '12px',
                      backgroundColor:
                        avatarBackgroundColors.find((color: any) => color.id === index)?.color ||
                        '#F9EBB2',
                    }}
                  >
                    {generateAvatarInitials(item)}
                  </Avatar>
                  {item}
                </React.Fragment>
              ))}
            </Stack>
          )}
        </div>
      )}
    />
  );
};

export default CustomAssigneeEditComponent;
