import type { FC } from 'react';
import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import * as Yup from 'yup';
import { useFormik } from 'formik';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Unstable_Grid2';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Autocomplete from '@mui/material/Autocomplete';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import Visibility from '@mui/icons-material/Visibility';

import type { File } from 'src/components/file-dropzone';
import { FileDropzone } from 'src/components/file-dropzone';
import { QuillEditor } from 'src/components/quill-editor';
import { useRouter } from 'src/lib/hooks/use-router';
import { paths } from 'src/paths';
import { IconButton, InputAdornment, SvgIcon, Tooltip } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/pro-regular-svg-icons';
import { faCirclePlus, faFloppyDisk, faXmark } from '@fortawesome/pro-light-svg-icons';

interface CategoryOption {
  label: string;
  value: string;
}

const categoryOptions: CategoryOption[] = [
  {
    label: 'Healthcare',
    value: 'healthcare',
  },
  {
    label: 'Makeup',
    value: 'makeup',
  },
  {
    label: 'Dress',
    value: 'dress',
  },
  {
    label: 'Skincare',
    value: 'skincare',
  },
  {
    label: 'Jewelry',
    value: 'jewelry',
  },
  {
    label: 'Blouse',
    value: 'blouse',
  },
];

const projects = [
  {
    id: 0,
    name: 'Testing 22',
  },
  {
    id: 1,
    name: 'Project 1',
  },
  {
    id: 2,
    name: 'Project 2',
  },
  {
    id: 3,
    name: 'Project 3',
  },
  {
    id: 4,
    name: 'Project 4',
  },
];

interface Values {
  barcode: string;
  category: string;
  description: string;
  images: string[];
  name: string;
  newPrice: number;
  oldPrice: number;
  sku: string;
  submit: null;
}

interface ProjectCreateForm {
  handleCancel?: () => void;
}

const initialValues: Values = {
  barcode: '925487986526',
  category: '',
  description: '',
  images: [],
  name: '',
  newPrice: 0,
  oldPrice: 0,
  sku: 'IYV-8745',
  submit: null,
};

const validationSchema = Yup.object({
  barcode: Yup.string().max(255),
  category: Yup.string().max(255),
  description: Yup.string().max(5000),
  images: Yup.array(),
  name: Yup.string().max(255).required(),
  newPrice: Yup.number().min(0).required(),
  oldPrice: Yup.number().min(0),
  sku: Yup.string().max(255),
});

export const ProjectCreateForm: FC<ProjectCreateForm> = (props) => {
  const { handleCancel } = props;
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const formik = useFormik({
    initialValues,
    validationSchema,
    onSubmit: async (values, helpers): Promise<void> => {
      try {
        // NOTE: Make API request
        toast.success('Product created');
        router.push(paths.dashboard.products.index);
      } catch (err: any) {
        console.error(err);
        toast.error('Something went wrong!');
        helpers.setStatus({ success: false });
        helpers.setErrors({ submit: err.message });
        helpers.setSubmitting(false);
      }
    },
  });

  const handleFilesDrop = useCallback((newFiles: File[]): void => {
    setFiles((prevFiles) => {
      return [...prevFiles, ...newFiles];
    });
  }, []);

  const handleFileRemove = useCallback((file: File): void => {
    setFiles((prevFiles) => {
      return prevFiles.filter((_file) => _file.path !== file.path);
    });
  }, []);

  const handleFilesRemoveAll = useCallback((): void => {
    setFiles([]);
  }, []);

  return (
    <form
      onSubmit={formik.handleSubmit}
      {...props}
    >
      <Stack
        spacing={4}
        sx={{ mt: 4 }}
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
                <Typography variant="h6">Project Info</Typography>
              </Grid>
              <Grid
                xs={12}
                md={8}
              >
                <Stack spacing={3}>
                  <TextField
                    error={!!(formik.touched.name && formik.errors.name)}
                    fullWidth
                    helperText={formik.touched.name && formik.errors.name}
                    label="Project Name *"
                    name="name"
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.name}
                  />
                  <Stack
                    direction="row"
                    gap={2}
                  >
                    <TextField
                      error={!!(formik.touched.name && formik.errors.name)}
                      fullWidth
                      helperText={formik.touched.name && formik.errors.name}
                      label="Type *"
                      name="name"
                      onBlur={formik.handleBlur}
                      onChange={formik.handleChange}
                      value={formik.values.name}
                    />
                    <Tooltip title="Add">
                      <IconButton>
                        <SvgIcon
                          sx={{
                            color: (theme) => theme.palette.success.light,
                          }}
                        >
                          <FontAwesomeIcon icon={faCirclePlus} />
                        </SvgIcon>
                      </IconButton>
                    </Tooltip>
                  </Stack>
                  <TextField
                    error={!!(formik.touched.name && formik.errors.name)}
                    fullWidth
                    helperText={formik.touched.name && formik.errors.name}
                    label="Project Plan"
                    name="name"
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.name}
                  />
                  <Autocomplete
                    multiple
                    id="projects"
                    options={projects}
                    getOptionLabel={(project) => project.name}
                    filterSelectedOptions
                    sx={{
                      '& .MuiFilledInput-root': {
                        pt: 1,
                        pb: 1,
                        background: (theme) => theme.palette.info.contrastText,
                      },
                    }}
                    ChipProps={{
                      size: 'small',
                      deleteIcon: (
                        <SvgIcon fontSize="small">
                          <CloseRoundedIcon fontSize="large" />
                        </SvgIcon>
                      ),
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Project owner(s)"
                      />
                    )}
                  />
                  <Autocomplete
                    multiple
                    id="projects"
                    options={projects}
                    getOptionLabel={(project) => project.name}
                    filterSelectedOptions
                    sx={{
                      '& .MuiFilledInput-root': {
                        pt: 1,
                        pb: 1,
                        background: (theme) => theme.palette.info.contrastText,
                      },
                    }}
                    ChipProps={{
                      size: 'small',
                      deleteIcon: (
                        <SvgIcon fontSize="small">
                          <CloseRoundedIcon fontSize="large" />
                        </SvgIcon>
                      ),
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        placeholder="Max of 15 total assignments"
                      />
                    )}
                  />
                  <TextField
                    multiline
                    rows={3}
                    error={!!(formik.touched.name && formik.errors.name)}
                    fullWidth
                    helperText={formik.touched.name && formik.errors.name}
                    label="Description"
                    name="name"
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    value={formik.values.name}
                  />
                  <DatePicker
                    format="dd/MM/yyyy"
                    label="Planned Date"
                    value={null}
                    sx={{ width: '100%', background: (theme) => theme.palette.info.contrastText }}
                  />
                </Stack>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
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
                <Stack spacing={1}>
                  <Typography variant="h6">Upload Documents</Typography>
                </Stack>
              </Grid>
              <Grid
                xs={12}
                md={8}
              >
                <FileDropzone
                  accept={{ 'image/*': [] }}
                  caption="(SVG, JPG, PNG, or gif maximum 900x400)"
                  files={files}
                  onDrop={handleFilesDrop}
                  onRemove={handleFileRemove}
                  onRemoveAll={handleFilesRemoveAll}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Stack>
    </form>
  );
};
