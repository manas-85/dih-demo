import type { FC } from 'react';
import { useCallback, useState } from 'react';
import ArrowRightIcon from '@untitled-ui/icons-react/build/esm/ArrowRight';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Radio from '@mui/material/Radio';
import Stack from '@mui/material/Stack';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

interface CategoryOption {
  description: string;
  title: string;
  value: string;
}

const projectLocations: CategoryOption[] = [
  {
    description: 'Select and Add locations into the project',
    title: 'Add Locations',
    value: 'addLocations',
  },
  {
    description: 'Duplicate locations from another project by cloning it into this project',
    title: 'Clone Locations from another Project',
    value: 'cloneLocation',
  },
  {
    description: 'Prepare and Upload the template for adding locations to the project',
    title: 'Bulk Locations Upload',
    value: 'bulkLocations',
  },
];

interface JobCategoryStepProps {
  onNext?: () => void;
  onBack?: () => void;
}

export const JobCategoryStep: FC<JobCategoryStepProps> = (props) => {
  const { onBack, onNext, ...other } = props;
  const [category, setCategory] = useState<string>(projectLocations[1].value);

  const handleCategoryChange = useCallback((category: string): void => {
    setCategory(category);
  }, []);

  return (
    <Stack
      spacing={3}
      {...other}
    >
      <div>
        <Typography variant="h6">I’m looking for...</Typography>
      </div>
      <Stack spacing={2}>
        {projectLocations.map((option) => (
          <Card
            key={option.value}
            sx={{
              alignItems: 'center',
              cursor: 'pointer',
              display: 'flex',
              p: 2,
              ...(category === option.value && {
                backgroundColor: 'primary.alpha12',
                boxShadow: (theme) => `${theme.palette.primary.main} 0 0 0 1px`,
              }),
            }}
            onClick={(): void => handleCategoryChange(option.value)}
            variant="outlined"
          >
            <Stack
              direction="row"
              spacing={2}
            >
              <Radio
                checked={category === option.value}
                color="primary"
              />
              <div>
                <Typography variant="subtitle1">{option.title}</Typography>
                <Typography
                  color="text.secondary"
                  variant="body2"
                >
                  {option.description}
                </Typography>
              </div>
            </Stack>
          </Card>
        ))}
      </Stack>
      <div>
        <Button
          endIcon={
            <SvgIcon>
              <ArrowRightIcon />
            </SvgIcon>
          }
          onClick={onNext}
          variant="contained"
        >
          Continue
        </Button>
      </div>
    </Stack>
  );
};
