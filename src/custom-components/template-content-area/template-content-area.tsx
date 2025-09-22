import React from 'react';
import { Box, Button, Stack, Typography } from '@mui/material';

export interface TemplateContentAreaProps {
  buttonText?: string | any;
  Title: string | any;
  Content: string | any;
  onButtonClick: () => void;
  Image: string;
}

const TemplateContentArea: React.FC<TemplateContentAreaProps> = ({
  buttonText,
  Title,
  Content,
  Image,
  onButtonClick,
}) => {
  return (
    <Box padding={2}>
      <Stack
        justifyContent={'space-between'}
        flexDirection={'row'}
        mb={1.5}
      >
        <Typography variant="h6">{Title}</Typography>
        {buttonText !== undefined && (
          <Button
            variant="contained"
            onClick={() => onButtonClick !== undefined && onButtonClick()}
          >
            {buttonText}
          </Button>
        )}
      </Stack>
      <Typography variant="body1">{Content}</Typography>
      <Box mt={4}>
        <img
          width={'100%'}
          height={'auto'}
          src={Image}
        />
      </Box>
    </Box>
  );
};

export default TemplateContentArea;
