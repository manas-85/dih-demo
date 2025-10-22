'use client';

import React from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLightbulb } from '@fortawesome/pro-light-svg-icons';

interface SuggestedQuestionsProps {
  questions: string[];
  onSelect: (question: string) => void;
}

export const SuggestedQuestions: React.FC<SuggestedQuestionsProps> = ({ questions, onSelect }) => {
  return (
    <Box sx={{ mt: 4, maxWidth: '900px', margin: '0 auto' }}>
      <Typography variant='h6' sx={{ mb: 2, textAlign: 'center', color: 'text.secondary' }}>
        Suggested Questions
      </Typography>
      <Grid container spacing={2}>
        {questions.map((question, index) => (
          <Grid item xs={12} sm={6} key={index}>
            <Paper
              onClick={() => onSelect(question)}
              sx={{
                p: 2,
                cursor: 'pointer',
                transition: 'all 0.2s',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: 3,
                  borderColor: 'primary.main',
                },
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
                <FontAwesomeIcon icon={faLightbulb} style={{ marginTop: '4px', color: '#820263' }} />
                <Typography variant='body2' sx={{ flex: 1 }}>
                  {question}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
