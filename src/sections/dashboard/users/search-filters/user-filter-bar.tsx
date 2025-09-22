import {
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  Divider,
  FormControlLabel,
  FormGroup,
  Grid,
  IconButton,
  InputAdornment,
  Menu,
  MenuItem,
  OutlinedInput,
  Paper,
  Slide,
  Stack,
  SvgIcon,
  Tooltip,
  Typography,
  styled,
} from '@mui/material';
import React, { ChangeEvent, FC, FormEvent, useCallback, useRef } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import SearchMdIcon from '@untitled-ui/icons-react/build/esm/SearchMd';
import FilterFunnel01Icon from '@untitled-ui/icons-react/build/esm/FilterFunnel01';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowDown,
  faArrowUp,
  faCircleCheck,
  faFilter,
  faTableColumns,
} from '@fortawesome/pro-light-svg-icons';
import MoreVertSharpIcon from '@mui/icons-material/MoreVertSharp';
import { TransitionProps } from '@mui/material/transitions';
import { paths } from 'src/paths';
import { useRouter } from 'src/lib/hooks/use-router';
import { useDialog } from 'src/lib/hooks/use-dialog';

interface UserFilterSearchProps {
  placeHolderText?: string;
  openDrawer: any;
}

const UserFilterBar: FC<UserFilterSearchProps> = (props) => {
  const { placeHolderText, openDrawer } = props;
  const [anchorCreateBtn, setAnchorCreateBtn] = React.useState<null | HTMLElement>(null);
  const openCreateBtn = Boolean(anchorCreateBtn);
  const queryRef = useRef<HTMLInputElement | null>(null);

  const UserCreateDialog = useDialog();

  const handleCreateBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorCreateBtn(event.currentTarget);
  };

  const [anchorExportBtn, setAnchorExportBtn] = React.useState<null | HTMLElement>(null);
  const openExportBtn = Boolean(anchorExportBtn);

  const handleExportBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorExportBtn(event.currentTarget);
  };

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const [anchorColumnBtn, setAnchorColumnBtn] = React.useState<null | HTMLElement>(null);
  const openColumnBtn = Boolean(anchorColumnBtn);

  const handleColumnBtn = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorColumnBtn(event.currentTarget);
  };

  const router = useRouter();

  const handleClose = () => {
    setAnchorCreateBtn(null);
    setAnchorExportBtn(null);
    setAnchorEl(null);
    setAnchorColumnBtn(null);
    setAnchorSortBtn(null);
  };

  const handleQueryChange = useCallback((event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    setFilters((prevState) => ({
      ...prevState,
      query: queryRef.current?.value,
    }));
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

  const [isOpen, setIsOpen] = React.useState(false);

  const handleClickOpen = () => {
    setIsOpen(true);
  };
  const handleClickClose = () => {
    setIsOpen(false);
  };

  const [anchorSortBtn, setAnchorSortBtn] = React.useState<null | HTMLElement>(null);
  const openSortBtn = Boolean(anchorSortBtn);

  const handleSortBtn = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorSortBtn(event.currentTarget);
  };

  return (
    <>
      <Grid
        container
        spacing={2}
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
            spacing={1}
          >
            <Button
              id="create-button"
              aria-controls={openCreateBtn ? 'create-button' : undefined}
              aria-haspopup="true"
              aria-expanded={openCreateBtn ? 'true' : undefined}
              variant="contained"
              size="small"
              disableElevation
              onClick={handleCreateBtn}
              endIcon={<KeyboardArrowDownIcon />}
            >
              Add User
            </Button>
            <Menu
              id="create-button"
              anchorEl={anchorCreateBtn}
              open={openCreateBtn}
              onClose={handleClose}
              MenuListProps={{
                'aria-labelledby': 'create-button',
              }}
            >
              <MenuItem
                onClick={() => {
                  UserCreateDialog.handleOpen();
                  handleClose();
                }}
              >
                Bulk User Upload
              </MenuItem>
              <MenuItem
                onClick={() => {
                  router.push(paths.dashboard.users.createUser.index);
                  handleClose();
                }}
              >
                Manually
              </MenuItem>
              <MenuItem
                onClick={() => {
                  UserCreateDialog.handleOpen();
                  handleClose();
                }}
              >
                Import from CSV
              </MenuItem>
            </Menu>
            <Button
              variant="outlined"
              size="small"
              disableElevation
              onClick={openDrawer}
            >
              Invite Members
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
            <Button
              variant="contained"
              sx={{ backgroundColor: '#4B4C4D', color: 'white' }}
              startIcon={
                <SvgIcon>
                  <FilterFunnel01Icon />
                </SvgIcon>
              }
            >
              Filter
            </Button>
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
          <Button
            id="export-menu"
            aria-controls={openSortBtn ? 'Sort-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={openSortBtn ? 'true' : undefined}
            onClick={handleSortBtn}
            color="inherit"
            size="small"
            disableElevation
            startIcon={<FontAwesomeIcon icon={faArrowUp} />}
          >
            Sort
          </Button>
          <Menu
            id="export-menu"
            anchorEl={anchorSortBtn}
            open={openSortBtn}
            onClose={handleClose}
            MenuListProps={{
              'aria-labelledby': 'export-menu',
            }}
          >
            <MenuItem onClick={handleClose}>Date</MenuItem>
            <MenuItem onClick={handleClose}>Last update (oldest)</MenuItem>
            <MenuItem onClick={handleClose}>Total orders (highest)</MenuItem>
            <MenuItem onClick={handleClose}>Total orders (lowest)</MenuItem>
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
            onClose={handleClose}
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
            <Box
              sx={{
                width: '100%',
                padding: 1.4,
              }}
            >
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
                onClick={handleClose}
              >
                Apply
              </Button>
              <Button
                size="small"
                color="inherit"
                variant="contained"
                onClick={handleClose}
              >
                Cancel
              </Button>
            </Stack>
          </Menu>
          <IconButton
            id="export-menu"
            aria-controls={openExportBtn ? 'export-menu' : undefined}
            aria-haspopup="true"
            aria-expanded={openExportBtn ? 'true' : undefined}
            onClick={handleExportBtn}
          >
            <SvgIcon>
              <MoreVertSharpIcon />
            </SvgIcon>
          </IconButton>
          <Menu
            id="export-menu"
            anchorEl={anchorExportBtn}
            open={openExportBtn}
            onClose={handleClose}
            MenuListProps={{
              'aria-labelledby': 'export-menu',
            }}
          >
            <MenuItem onClick={handleClose}>Export</MenuItem>
          </Menu>
        </Grid>
      </Grid>
    </>
  );
};

export default UserFilterBar;

function setFilters(arg0: (prevState: any) => any) {
  throw new Error('Function not implemented.');
}
