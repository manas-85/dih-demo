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

export const createLocationInputSx = {
  flexGrow: 1,
  '& .MuiFilledInput-root': {
    pb: 0,
    ...drawerFieldInputSx,
  },
  '& .MuiInputBase-input': { marginTop: '0' },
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
    ...drawerFieldInputSx,
  },
  '& .MuiInputBase-input': {
    marginTop: '11px',
  },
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
