export const drawerPanelSx = {
  bgcolor: 'grey.100',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: 2,
  p: 2,
};

export const drawerFieldInputSx = {
  backgroundColor: 'background.paper',
  '&:hover': {
    backgroundColor: 'background.paper',
  },
  '&.Mui-focused': {
    backgroundColor: 'background.paper',
  },
};

const DRAWER_FIELD_PADDING_X = 12;

const drawerFilledInputRootSx = {
  pb: 0,
  px: 0,
  ...drawerFieldInputSx,
  '& .MuiInputBase-input': {
    boxSizing: 'border-box',
    paddingLeft: `${DRAWER_FIELD_PADDING_X}px`,
    paddingRight: `${DRAWER_FIELD_PADDING_X}px`,
  },
};

const drawerLabelSx = {
  transformOrigin: 'top left',
  transform: `translate(${DRAWER_FIELD_PADDING_X}px, 16px) scale(1)`,
  '&.MuiInputLabel-shrink': {
    transform: `translate(${DRAWER_FIELD_PADDING_X}px, 8px) scale(0.77)`,
  },
};

export const createLocationInputSx = {
  flexGrow: 1,
  '& .MuiFilledInput-root': drawerFilledInputRootSx,
  '& .MuiInputLabel-root': drawerLabelSx,
  '& .MuiOutlinedInput-notchedOutline': {
    borderStyle: 'solid',
  },
  '&.MuiTextField-root .MuiInputBase-root:hover': {
    borderColor: 'neutral.200',
  },
  '& .MuiFormLabel-asterisk': {
    color: 'error.main',
  },
  '& .MuiInputBase-root': {
    overflow: 'hidden',
  },
};

export const createLocationAutocompleteSx = {
  '& .MuiFilledInput-root': {
    pt: 1,
    pb: 0,
    px: 0,
    ...drawerFieldInputSx,
    '& .MuiInputBase-input': {
      boxSizing: 'border-box',
      marginTop: '8px',
      paddingLeft: `${DRAWER_FIELD_PADDING_X}px`,
      paddingRight: `${DRAWER_FIELD_PADDING_X}px`,
    },
  },
  '& .MuiInputLabel-root': drawerLabelSx,
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': {
        color: 'primary.main',
      },
    },
  },
};

export const keywordsAutocompleteSx = {
  '& .MuiFilledInput-root': {
    paddingBottom: '9px !important',
    paddingTop: '9px !important',
    ...drawerFieldInputSx,
  },
  '&.MuiAutocomplete-root': {
    '&.Mui-focused': {
      '& .MuiFormLabel-root.Mui-focused': {
        color: 'primary.main',
      },
    },
  },
};
