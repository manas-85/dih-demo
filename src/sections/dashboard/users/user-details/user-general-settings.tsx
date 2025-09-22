import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { RouterLink } from 'src/components/router-link';
import ChevronDownIcon from '@untitled-ui/icons-react/build/esm/ChevronDown';
import { Chip, Menu, MenuItem, Skeleton } from '@mui/material';
import { paths } from 'src/paths';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPenToSquare } from '@fortawesome/pro-regular-svg-icons';
import { useState } from 'react';
import { Scrollbar } from 'src/components/scrollbar';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

export const UserGeneralSettings = () => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [isEdit, setEdit] = useState<Boolean>(false);
  const loading = useLoadingDelay(1000);
  const handleClose = () => {
    setAnchorEl(null);
  };
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };
  const handleEdit = () => {
    setEdit(true);
    handleClose();
  };

  const handleSave = () => {
    setEdit(false);
    handleClose();
  };

  return (
    <>
      <Grid
        container
        spacing={2}
      >
        <Grid
          xl={12}
          lg={12}
          sx={{ margin: '0 auto' }}
        >
          <Stack
            alignItems="flex-start"
            mb={2}
            direction={{
              xs: 'column',
              md: 'row',
            }}
            justifyContent="space-between"
            spacing={4}
          >
            <Stack
              alignItems="center"
              direction="row"
              spacing={2}
            >
              {loading ? (
                <Skeleton
                  width={60}
                  height={60}
                  animation="wave"
                  variant="circular"
                />
              ) : (
                <Avatar
                  sx={{
                    height: 60,
                    width: 60,
                    fontSize: 22,
                    fontWeight: 500,
                    backgroundColor: '#ECE3FF',
                  }}
                >
                  OT
                </Avatar>
              )}
              <Stack spacing={0}>
                <Typography variant="h6">
                  {' '}
                  {loading ? (
                    <Skeleton
                      width={150}
                      height={25}
                      animation="wave"
                      variant="rounded"
                    />
                  ) : (
                    'Olivia Thomas'
                  )}
                </Typography>
                <Stack
                  alignItems="center"
                  direction="row"
                  spacing={1}
                >
                  <Typography variant="subtitle2">
                    {' '}
                    {loading ? (
                      <Skeleton
                        width={120}
                        height={10}
                        animation="wave"
                        variant="rounded"
                        sx={{ marginTop: 1 }}
                      />
                    ) : (
                      'Project Manager'
                    )}
                  </Typography>
                </Stack>
              </Stack>
            </Stack>

            <Grid
              container
              spacing={0}
            >
              <Grid
                xl={12}
                lg={12}
                display="flex"
                justifyContent="flex-end"
              >
                <Stack
                  direction="row"
                  gap={2}
                  alignItems="center"
                  justifyContent="center"
                >
                  {loading ? (
                    <Skeleton
                      width={90}
                      height={42}
                      animation="wave"
                      variant="rounded"
                    />
                  ) : (
                    <Button
                      variant="outlined"
                      onClick={handleEdit}
                      disabled={isEdit ? true : false}
                      startIcon={
                        <SvgIcon sx={{ width: '18px', height: '18px' }}>
                          <FontAwesomeIcon icon={faPenToSquare} />
                        </SvgIcon>
                      }
                    >
                      Edit
                    </Button>
                  )}
                  {loading ? (
                    <Skeleton
                      width={117}
                      height={42}
                      animation="wave"
                      variant="rounded"
                    />
                  ) : (
                    <Button
                      aria-controls="simple-menu"
                      aria-haspopup="true"
                      endIcon={
                        <SvgIcon>
                          <ChevronDownIcon />
                        </SvgIcon>
                      }
                      variant="outlined"
                      onClick={handleClick}
                    >
                      Actions
                    </Button>
                  )}
                  <Menu
                    id="simple-menu"
                    anchorEl={anchorEl}
                    keepMounted
                    open={Boolean(anchorEl)}
                    onClose={handleClose}
                  >
                    <MenuItem onClick={handleClose}>Delete</MenuItem>
                  </Menu>
                </Stack>
              </Grid>
            </Grid>
          </Stack>
        </Grid>
      </Grid>
      <Scrollbar
        sx={{
          maxHeight: isEdit ? 'calc(100vh - 262px)' : 'calc(100vh - 204px)',
          overflowX: 'hidden',
        }}
        autoHide={true}
      >
        <Grid
          container
          spacing={2}
        >
          <Grid
            xl={12}
            lg={12}
            sx={{ margin: '0 auto' }}
          >
            <Card>
              <CardContent>
                <Grid
                  container
                  spacing={2}
                >
                  <Grid
                    xs={12}
                    md={4}
                  >
                    <Typography variant="h6">
                      {' '}
                      {loading ? (
                        <Skeleton
                          width={270}
                          height={25}
                          animation="wave"
                          variant="rounded"
                        />
                      ) : (
                        'Personal and Contact Information'
                      )}
                    </Typography>
                    <Typography variant="body2">
                      {' '}
                      {loading ? (
                        <Skeleton
                          height={10}
                          animation="wave"
                          variant="rounded"
                          sx={{ marginTop: 1, maxWidth: '430px' }}
                        />
                      ) : (
                        'Enter personal details and contact information for user creation'
                      )}
                    </Typography>
                  </Grid>
                  <Grid
                    xs={12}
                    md={8}
                  >
                    <Stack
                      spacing={2}
                      gap={3}
                    >
                      <Stack spacing={2}>
                        <Grid
                          container
                          spacing={3}
                        >
                          <Grid
                            lg={6}
                            md={12}
                            xs={12}
                          >
                            {!isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={53}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '495px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={'Olivia'}
                                    required
                                    label="First Name"
                                    name="fName"
                                    InputProps={{ readOnly: true }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiFormControl-root': {
                                        pointerEvents: isEdit ? 'auto' : 'none',
                                      },
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: isEdit ? 'solid' : 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: isEdit ? '' : 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                            {isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={53}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '495px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={'Olivia'}
                                    label="First Name"
                                    name="fName"
                                    InputProps={{ readOnly: false }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                          <Grid
                            lg={6}
                            md={12}
                            xs={12}
                          >
                            {!isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={53}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '495px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={'Thomas'}
                                    label="Last Name"
                                    name="lName"
                                    InputProps={{ readOnly: true }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiFormControl-root': {
                                        pointerEvents: isEdit ? 'auto' : 'none',
                                      },
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: isEdit ? 'solid' : 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: isEdit ? '' : 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                            {isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={53}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '495px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={'Thomas'}
                                    label="Last Name"
                                    name="lName"
                                    InputProps={{ readOnly: false }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                          <Grid
                            lg={6}
                            md={12}
                            xs={12}
                          >
                            {!isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={53}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '495px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={'olivia.thomas@netcom.com'}
                                    label="Email Address"
                                    name="email"
                                    InputProps={{ readOnly: true }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiFormControl-root': {
                                        pointerEvents: isEdit ? 'auto' : 'none',
                                      },
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: isEdit ? 'solid' : 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: isEdit ? '' : 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                            {isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={53}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '495px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={'olivia.thomas@netcom.com'}
                                    label="Email Address"
                                    name="email"
                                    InputProps={{ readOnly: false }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                          <Grid
                            lg={6}
                            md={12}
                            xs={12}
                          >
                            {!isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={53}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '495px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={'+1 (703) 989 - 3621'}
                                    label="Phone Number *"
                                    name="phone"
                                    InputProps={{ readOnly: true }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiFormControl-root': {
                                        pointerEvents: isEdit ? 'auto' : 'none',
                                      },
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: isEdit ? 'solid' : 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: isEdit ? '' : 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                            {isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={53}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '495px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    defaultValue={'+1 (703) 989 - 3621'}
                                    label="Phone Number *"
                                    name="phone"
                                    InputProps={{ readOnly: false }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                          <Grid
                            lg={12}
                            md={12}
                            xs={12}
                          >
                            {!isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={53}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '1023px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    multiline
                                    rows={2}
                                    defaultValue={'307 Lincoln Blvd, Hampton, VA 23661'}
                                    InputProps={{ readOnly: true }}
                                    sx={{
                                      flexGrow: 1,
                                      '&.MuiFormControl-root': {
                                        pointerEvents: isEdit ? 'auto' : 'none',
                                      },
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: isEdit ? 'solid' : 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root': {
                                        borderColor: isEdit ? '' : 'transparent',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                    label="Address"
                                    name="address"
                                  />
                                )}
                              </>
                            )}
                            {isEdit && (
                              <>
                                {loading ? (
                                  <Skeleton
                                    height={53}
                                    animation="wave"
                                    variant="rounded"
                                    sx={{ maxWidth: '1023px' }}
                                  />
                                ) : (
                                  <TextField
                                    fullWidth
                                    multiline
                                    rows={2}
                                    defaultValue={'307 Lincoln Blvd, Hampton, VA 23661'}
                                    InputProps={{ readOnly: false }}
                                    sx={{
                                      flexGrow: 1,
                                      '& .MuiOutlinedInput-notchedOutline': {
                                        borderStyle: 'dashed',
                                      },
                                      '&.MuiTextField-root .MuiInputBase-root:hover': {
                                        borderColor: 'neutral.200',
                                      },
                                    }}
                                    label="Address"
                                    name="address"
                                  />
                                )}
                              </>
                            )}
                          </Grid>
                        </Grid>
                      </Stack>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          <Grid
            xl={12}
            lg={12}
            sx={{ margin: '0 auto' }}
          >
            <Card>
              <CardContent>
                <Grid
                  container
                  spacing={3}
                >
                  <Grid
                    xs={12}
                    md={4}
                  >
                    <Typography variant="h6">
                      {' '}
                      {loading ? (
                        <Skeleton
                          width={270}
                          height={25}
                          animation="wave"
                          variant="rounded"
                        />
                      ) : (
                        'Employee details'
                      )}
                    </Typography>
                    <Typography variant="body2">
                      {loading ? (
                        <Skeleton
                          height={10}
                          animation="wave"
                          variant="rounded"
                          sx={{ marginTop: 1, maxWidth: '430px' }}
                        />
                      ) : (
                        'Provide essential employment details to complete the user profile'
                      )}
                    </Typography>
                  </Grid>
                  <Grid
                    xs={12}
                    md={8}
                  >
                    <Stack spacing={2}>
                      <Grid
                        container
                        spacing={3}
                      >
                        <Grid
                          lg={6}
                          md={12}
                          xs={12}
                        >
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton
                                  height={53}
                                  animation="wave"
                                  variant="rounded"
                                  sx={{ maxWidth: '495px' }}
                                />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={'NTC1001'}
                                  label="Employee ID"
                                  name="employeeID"
                                  InputProps={{ readOnly: true }}
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiFormControl-root': {
                                      pointerEvents: isEdit ? 'auto' : 'none',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: isEdit ? 'solid' : 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root': {
                                      borderColor: isEdit ? '' : 'transparent',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton
                                  height={53}
                                  animation="wave"
                                  variant="rounded"
                                  sx={{ maxWidth: '495px' }}
                                />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={'NTC1001'}
                                  label="Employee ID"
                                  name="employeeID"
                                  InputProps={{ readOnly: false }}
                                  sx={{
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                        </Grid>
                        <Grid
                          lg={6}
                          md={12}
                          xs={12}
                        >
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton
                                  height={53}
                                  animation="wave"
                                  variant="rounded"
                                  sx={{ maxWidth: '495px' }}
                                />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={'Project Manager'}
                                  label="Role"
                                  name="role"
                                  InputProps={{ readOnly: true }}
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiFormControl-root': {
                                      pointerEvents: isEdit ? 'auto' : 'none',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: isEdit ? 'solid' : 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root': {
                                      borderColor: isEdit ? '' : 'transparent',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton
                                  height={53}
                                  animation="wave"
                                  variant="rounded"
                                  sx={{ maxWidth: '495px' }}
                                />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={'Project Manager'}
                                  label="Role"
                                  name="role"
                                  InputProps={{ readOnly: false }}
                                  sx={{
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                        </Grid>
                        {/* <Grid
                      lg={6}
                      md={12}
                    >
                      <TextField
                        fullWidth
                        defaultValue={'Shaukat Sarwar'}
                        label="Supervisor"
                        name="supervisor"
                        InputProps={{ readOnly: true }}
                        sx={{
                          flexGrow: 1,
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderStyle: 'dashed',
                          },
                          '&.MuiTextField-root .MuiInputBase-root': {
                            borderColor: 'transparent',
                          },
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                        }}
                      />
                    </Grid>
                    <Grid
                      lg={6}
                      md={12}
                    >
                      <TextField
                        fullWidth
                        label="Director"
                        name="director"
                        defaultValue={'Basit Malik'}
                        InputProps={{ readOnly: true }}
                        sx={{
                          flexGrow: 1,
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderStyle: 'dashed',
                          },
                          '&.MuiTextField-root .MuiInputBase-root': {
                            borderColor: 'transparent',
                          },
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                        }}
                      />
                    </Grid> */}
                        <Grid
                          lg={6}
                          md={12}
                          xs={12}
                        >
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton
                                  height={53}
                                  animation="wave"
                                  variant="rounded"
                                  sx={{ maxWidth: '495px' }}
                                />
                              ) : (
                                <TextField
                                  fullWidth
                                  label="Department"
                                  name="department"
                                  defaultValue={'PMO'}
                                  InputProps={{ readOnly: true }}
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiFormControl-root': {
                                      pointerEvents: isEdit ? 'auto' : 'none',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: isEdit ? 'solid' : 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root': {
                                      borderColor: isEdit ? '' : 'transparent',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton
                                  height={53}
                                  animation="wave"
                                  variant="rounded"
                                  sx={{ maxWidth: '495px' }}
                                />
                              ) : (
                                <TextField
                                  fullWidth
                                  label="Department"
                                  name="department"
                                  defaultValue={'PMO'}
                                  InputProps={{ readOnly: false }}
                                  sx={{
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                        </Grid>
                        <Grid
                          lg={6}
                          md={12}
                          xs={12}
                        >
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton
                                  height={53}
                                  animation="wave"
                                  variant="rounded"
                                  sx={{ maxWidth: '495px' }}
                                />
                              ) : (
                                <TextField
                                  fullWidth
                                  label="Organization Name"
                                  name="organizationName"
                                  defaultValue={'Netcom'}
                                  InputProps={{ readOnly: true }}
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiFormControl-root': {
                                      pointerEvents: isEdit ? 'auto' : 'none',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: isEdit ? 'solid' : 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root': {
                                      borderColor: isEdit ? '' : 'transparent',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton
                                  height={53}
                                  animation="wave"
                                  variant="rounded"
                                  sx={{ maxWidth: '495px' }}
                                />
                              ) : (
                                <TextField
                                  fullWidth
                                  label="Organization Name"
                                  name="organizationName"
                                  defaultValue={'Netcom'}
                                  InputProps={{ readOnly: false }}
                                  sx={{
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                        </Grid>
                        {/* <Grid
                      lg={6}
                      md={12}
                    >
                      <TextField
                        fullWidth
                        label="Designation"
                        name="designation"
                        defaultValue={'Principal Software Engineer'}
                        InputProps={{ readOnly: true }}
                        sx={{
                          flexGrow: 1,
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderStyle: 'dashed',
                          },
                          '&.MuiTextField-root .MuiInputBase-root': {
                            borderColor: 'transparent',
                          },
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                        }}
                      />
                    </Grid>
                    <Grid
                      lg={6}
                      md={12}
                    >
                      <TextField
                        fullWidth
                        label="Employee Grade"
                        name="employeeGrade"
                        defaultValue={'Level 7'}
                        InputProps={{ readOnly: true }}
                        sx={{
                          flexGrow: 1,
                          '& .MuiOutlinedInput-notchedOutline': {
                            borderStyle: 'dashed',
                          },
                          '&.MuiTextField-root .MuiInputBase-root': {
                            borderColor: 'transparent',
                          },
                          '&.MuiTextField-root .MuiInputBase-root:hover': {
                            borderColor: 'neutral.200',
                          },
                        }}
                      />
                    </Grid> */}
                      </Grid>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
          <Grid
            xl={12}
            lg={12}
            sx={{ margin: '0 auto' }}
          >
            <Card>
              <CardContent>
                <Grid
                  container
                  spacing={3}
                >
                  <Grid
                    xs={12}
                    md={4}
                  >
                    <Typography variant="h6">
                      {' '}
                      {loading ? (
                        <Skeleton
                          width={270}
                          height={25}
                          animation="wave"
                          variant="rounded"
                        />
                      ) : (
                        'License details'
                      )}
                    </Typography>
                    <Typography variant="body2">
                      {loading ? (
                        <Skeleton
                          height={10}
                          animation="wave"
                          variant="rounded"
                          sx={{ marginTop: 1, maxWidth: '430px' }}
                        />
                      ) : (
                        'Specify licensing details for access to the user account'
                      )}
                    </Typography>
                  </Grid>
                  <Grid
                    xs={12}
                    md={8}
                  >
                    <Stack spacing={2}>
                      <Grid
                        container
                        spacing={3}
                      >
                        <Grid
                          lg={12}
                          md={12}
                          xs={12}
                        >
                          {!isEdit && (
                            <>
                              {loading ? (
                                <Skeleton
                                  height={53}
                                  animation="wave"
                                  variant="rounded"
                                  sx={{ maxWidth: '1023px' }}
                                />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={'Enterprise'}
                                  label="License"
                                  name="license"
                                  InputProps={{ readOnly: true }}
                                  sx={{
                                    flexGrow: 1,
                                    '&.MuiFormControl-root': {
                                      pointerEvents: isEdit ? 'auto' : 'none',
                                    },
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: isEdit ? 'solid' : 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root': {
                                      borderColor: isEdit ? '' : 'transparent',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                          {isEdit && (
                            <>
                              {loading ? (
                                <Skeleton
                                  height={53}
                                  animation="wave"
                                  variant="rounded"
                                  sx={{ maxWidth: '1023px' }}
                                />
                              ) : (
                                <TextField
                                  fullWidth
                                  defaultValue={'Enterprise'}
                                  label="License"
                                  name="license"
                                  InputProps={{ readOnly: false }}
                                  sx={{
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-notchedOutline': {
                                      borderStyle: 'dashed',
                                    },
                                    '&.MuiTextField-root .MuiInputBase-root:hover': {
                                      borderColor: 'neutral.200',
                                    },
                                  }}
                                />
                              )}
                            </>
                          )}
                        </Grid>
                      </Grid>
                    </Stack>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Scrollbar>
      {isEdit && (
        <Grid
          container
          spacing={0}
          sx={{
            paddingTop: 2,
            position: 'sticky',
            bottom: 0,
            width: '100%',
            backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#0B0F19' : 'neutral.50'),
            zIndex: 1,
          }}
        >
          <Grid
            xl={12}
            lg={12}
            xs={12}
            sx={{ margin: '0 auto' }}
            display="flex"
            gap={2}
            justifyContent="flex-end"
          >
            {loading ? (
              <Skeleton
                width={86}
                height={42}
                animation="wave"
                variant="rounded"
              />
            ) : (
              <Button
                variant="outlined"
                onClick={handleSave}
              >
                cancel
              </Button>
            )}
            {loading ? (
              <Skeleton
                width={73}
                height={42}
                animation="wave"
                variant="rounded"
              />
            ) : (
              <Button
                aria-controls="simple-menu"
                aria-haspopup="true"
                variant="contained"
                component={RouterLink}
                href={paths.dashboard.users.index}
                onClick={handleSave}
              >
                Save
              </Button>
            )}
          </Grid>
        </Grid>
      )}
    </>
  );
};
