import React, { FC, useRef, FormEvent, useCallback, useState } from 'react';
import {
  Box,
  Button,
  Checkbox,
  Divider,
  FormControlLabel,
  FormGroup,
  Grid,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  OutlinedInput,
  Slide,
  Stack,
  SvgIcon,
  Tooltip,
  Typography,
} from '@mui/material';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faBars,
  faBarsFilter,
  faFileExport,
  faTableColumns,
} from '@fortawesome/pro-light-svg-icons';
import { TransitionProps } from '@mui/material/transitions';
import {
  GridToolbarColumnsButton,
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton,
} from '@mui/x-data-grid';

interface RolePermissionFilterSearchProps {
  placeHolderText?: string;
  //   setDensity: React.Dispatch<React.SetStateAction<GridDensity | undefined>>;
  openUserDrawer: (isOpen: boolean) => void;
}

const RolePermissionUserFilterBar: FC<RolePermissionFilterSearchProps> = (props) => {
  const { placeHolderText, openUserDrawer } = props;

  const [anchorCreateBtn, setAnchorCreateBtn] = useState<null | HTMLElement>(null);
  const openCreateBtn = Boolean(anchorCreateBtn);
  const queryRef = useRef<HTMLInputElement | null>(null);

  const handleCreateBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorCreateBtn(event.currentTarget);
    props.openUserDrawer(true);
  };

  const [anchorExportBtn, setAnchorExportBtn] = useState<null | HTMLElement>(null);
  const openExportBtn = Boolean(anchorExportBtn);

  const handleExportBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorExportBtn(event.currentTarget);
  };

  const handleCloseExportBtn = () => {
    setAnchorExportBtn(null);
  };

  const [anchorGridBtn, setAnchorGridBtn] = useState<null | HTMLElement>(null);
  const openGridBtn = Boolean(anchorGridBtn);

  const handleGridBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorGridBtn(event.currentTarget);
  };

  const handleCloseGridBtn = () => {
    setAnchorGridBtn(null);
  };

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  // const handleClose = () => {
  //   setAnchorCreateBtn(null);
  //   setAnchorExportBtn(null);
  //   setAnchorEl(null);
  //   setAnchorGridBtn(null);
  //   setAnchorColumnBtn(null);
  //   setAnchorSortBtn(null);
  // };

  const [anchorColumnBtn, setAnchorColumnBtn] = useState<null | HTMLElement>(null);
  const openColumnBtn = Boolean(anchorColumnBtn);

  const handleColumnBtn = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorColumnBtn(event.currentTarget);
  };

  const handleCloseColumnBtn = () => {
    setAnchorColumnBtn(null);
  };

  //   const handleDensityChange = (newDensity: GridDensity) => {
  //     props.setDensity(newDensity);
  //   };

  const handleQueryChange = useCallback((event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    // Handle your query change logic here
  }, []);

  const Transition = React.forwardRef(function Transition(
    props: TransitionProps & {
      children: React.ReactElement;
    },
    ref: React.Ref<unknown>
  ) {
    return (
      <Slide
        direction="up"
        ref={ref}
        {...props}
      />
    );
  });

  const [anchorSortBtn, setAnchorSortBtn] = useState<null | HTMLElement>(null);
  const openSortBtn = Boolean(anchorSortBtn);

  const handleSortBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorSortBtn(event.currentTarget);
  };

  const handleCloseSortBtn = () => {
    setAnchorSortBtn(null);
  };

  return (
    <>
      <Grid
        container
        spacing={3}
      >
        <Grid
          xs={12}
          md={12}
          lg={8}
          xl={8}
          item
        >
          <Stack
            alignItems="center"
            direction="row"
            flexWrap="wrap"
            spacing={2}
          >
            <Button
              id="create-button"
              aria-controls={openCreateBtn ? 'create-button' : undefined}
              aria-haspopup="true"
              aria-expanded={openCreateBtn ? 'true' : undefined}
              variant="contained"
              size="medium"
              disableElevation
              onClick={handleCreateBtn}
            >
              Add User
            </Button>
            <Box
              component="form"
              onSubmit={handleQueryChange}
              sx={{ flexGrow: 1, backgroundColor: 'white', borderRadius: '8px' }}
            >
              <OutlinedInput
                defaultValue=""
                fullWidth
                inputProps={{ ref: queryRef, sx: { py: '12px' } }}
                placeholder={placeHolderText ? placeHolderText : 'Search'}
                startAdornment={
                  <InputAdornment position="start">
                    <SvgIcon>
                      <SearchMdIcon />
                    </SvgIcon>
                  </InputAdornment>
                }
              />
            </Box>
          </Stack>
        </Grid>
        <Grid
          xs={12}
          md={12}
          lg={4}
          xl={4}
          item
          sx={{ textAlign: 'right' }}
        >
          <Stack
            direction="row"
            justifyContent="flex-end"
            spacing={2}
          >
            {/* <GridToolbarFilterButton sx={{ color: 'common.black' }} />
            <GridToolbarColumnsButton
              sx={{
                color: 'common.black',
                fontSize: 0,
                minWidth: 52,
                '& .MuiButton-startIcon': {
                  mr: 0,
                },
              }}
              startIcon={<FontAwesomeIcon icon={faTableColumns} />}
            />
            <GridToolbarDensitySelector
              sx={{
                color: 'common.black',
                fontSize: 0,
                minWidth: 52,
                '& .MuiButton-startIcon': {
                  mr: 0,
                },
              }}
            />
            <GridToolbarExport
              sx={{
                color: 'common.black',
                fontSize: 0,
                minWidth: 52,
                '& .MuiButton-startIcon': {
                  mr: 0,
                },
              }}
              startIcon={<FontAwesomeIcon icon={faFileExport} />}
            /> */}
            <Button
              onClick={handleClick}
              variant="text"
              color="inherit"
              sx={{ fontSize: '15px' }}
              startIcon={
                <SvgIcon>
                  <FontAwesomeIcon icon={faBarsFilter} />
                </SvgIcon>
              }
            >
              Filter
            </Button>
            <Menu
              id="export-menu"
              anchorEl={anchorSortBtn}
              open={openSortBtn}
              onClose={handleCloseSortBtn}
              MenuListProps={{
                'aria-labelledby': 'export-menu',
              }}
            >
              <MenuItem onClick={handleCloseSortBtn}>Date</MenuItem>
              <MenuItem onClick={handleCloseSortBtn}>Last update (oldest)</MenuItem>
              <MenuItem onClick={handleCloseSortBtn}>Total orders (highest)</MenuItem>
              <MenuItem onClick={handleCloseSortBtn}>Total orders (lowest)</MenuItem>
            </Menu>
            <Tooltip title="Configurable Columns">
              <IconButton
                onClick={handleColumnBtn}
                aria-controls={openColumnBtn ? 'columns-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={openColumnBtn ? 'true' : undefined}
              >
                <SvgIcon sx={{ fontSize: 18 }}>
                  <FontAwesomeIcon icon={faTableColumns} />
                </SvgIcon>
              </IconButton>
            </Tooltip>
            <Menu
              anchorEl={anchorColumnBtn}
              id="columns-menu"
              open={openColumnBtn}
              onClose={handleCloseColumnBtn}
              PaperProps={{
                elevation: 0,
                sx: {
                  overflow: 'visible',
                  filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                  mt: 1.5,
                  '& .MuiAvatar-root': {
                    width: 32,
                    height: 32,
                    ml: -0.5,
                    mr: 1,
                  },
                  '&:before': {
                    content: '""',
                    display: 'block',
                    position: 'absolute',
                    top: 0,
                    right: 14,
                    width: 10,
                    height: 10,
                    bgcolor: 'background.paper',
                    transform: 'translateY(-50%) rotate(45deg)',
                    zIndex: 0,
                  },
                },
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <Box
                sx={{
                  width: '100%',
                  padding: 1.4,
                  marginTop: -1,
                  borderTopLeftRadius: 8,
                  borderTopRightRadius: 8,
                  backgroundColor: (theme) => theme.palette.primary.main,
                }}
              >
                <Typography
                  sx={{
                    color: (theme) => theme.palette.common.white,
                  }}
                >
                  Configurable Columns
                </Typography>
              </Box>
              <Box sx={{ width: '100%', padding: 1.4 }}>
                <FormGroup>
                  <OutlinedInput
                    placeholder="Search"
                    fullWidth
                    inputProps={{ sx: { py: '12px' } }}
                  />
                  <FormControlLabel
                    control={<Checkbox defaultChecked />}
                    label="Column 1"
                  />
                  <FormControlLabel
                    control={<Checkbox />}
                    label="Column 2"
                  />
                  <FormControlLabel
                    control={<Checkbox />}
                    label="Column 3"
                  />
                </FormGroup>
              </Box>
              <Divider />
              <Stack
                alignItems="center"
                direction="row"
                justifyContent="space-between"
                padding={1.4}
              >
                <Button
                  size="small"
                  color="primary"
                  variant="contained"
                  onClick={handleCloseColumnBtn}
                >
                  Apply
                </Button>
                <Button
                  size="small"
                  color="inherit"
                  variant="contained"
                  onClick={handleCloseColumnBtn}
                >
                  Cancel
                </Button>
              </Stack>
            </Menu>
            <IconButton
              id="grid-varient"
              aria-controls={openGridBtn ? 'export-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={openGridBtn ? 'true' : undefined}
              onClick={handleGridBtn}
            >
              <SvgIcon>
                <FontAwesomeIcon icon={faBars} />
              </SvgIcon>
            </IconButton>
            <Menu
              id="grid-varient"
              anchorEl={anchorGridBtn}
              open={openGridBtn}
              onClose={handleCloseGridBtn}
              MenuListProps={{
                'aria-labelledby': 'export-menu',
              }}
            >
              <MenuItem
                onClick={() => {
                  //   handleDensityChange('comfortable');
                  handleCloseGridBtn();
                }}
              >
                Comfortable
              </MenuItem>
              <MenuItem
                onClick={() => {
                  //   handleDensityChange('compact');
                  handleCloseGridBtn();
                }}
              >
                Compact
              </MenuItem>
              <MenuItem
                onClick={() => {
                  //   handleDensityChange('standard');
                  handleCloseGridBtn();
                }}
              >
                Standard
              </MenuItem>
            </Menu>
            <IconButton
              id="export-menu"
              aria-controls={openExportBtn ? 'export-menu' : undefined}
              aria-haspopup="true"
              aria-expanded={openExportBtn ? 'true' : undefined}
              onClick={handleExportBtn}
            >
              <SvgIcon>
                <FontAwesomeIcon icon={faFileExport} />
              </SvgIcon>
            </IconButton>
            <Menu
              id="export-menu"
              anchorEl={anchorExportBtn}
              open={openExportBtn}
              onClose={handleCloseExportBtn}
              MenuListProps={{
                'aria-labelledby': 'export-menu',
              }}
            >
              <MenuItem onClick={handleCloseExportBtn}>Export</MenuItem>
            </Menu>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};

export default RolePermissionUserFilterBar;
