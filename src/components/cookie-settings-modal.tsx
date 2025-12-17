'use client';

import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Stack,
  Switch,
  FormControlLabel,
  Divider,
  Link,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import {
  getConsent,
  saveConsent,
  acceptAllCookies,
  getCookiePolicyUrl,
  type CookieCategory,
} from 'src/lib/utils/cookie-consent';

interface CookieSettingsModalProps {
  open: boolean;
  onClose: () => void;
}

interface CookieCategoryInfo {
  id: CookieCategory;
  title: string;
  description: string;
  required: boolean;
}

const cookieCategories: CookieCategoryInfo[] = [
  {
    id: 'necessary',
    title: 'Necessary Cookies',
    description:
      'These cookies are essential for the website to function properly. They cannot be disabled as they are required for core functionality such as authentication and security.',
    required: true,
  },
  {
    id: 'functional',
    title: 'Functional Cookies',
    description:
      'These cookies enable enhanced functionality and personalization, such as remembering your preferences and settings.',
    required: false,
  },
  {
    id: 'analytics',
    title: 'Analytics Cookies',
    description:
      'These cookies help us understand how visitors interact with our website by collecting and reporting information anonymously.',
    required: false,
  },
  {
    id: 'marketing',
    title: 'Marketing Cookies',
    description:
      'These cookies are used to deliver personalized advertisements and track the effectiveness of our marketing campaigns.',
    required: false,
  },
];

export const CookieSettingsModal: React.FC<CookieSettingsModalProps> = ({ open, onClose }) => {
  const theme = useTheme();
  const [preferences, setPreferences] = useState<Record<CookieCategory, boolean>>({
    necessary: true,
    functional: false,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    if (open) {
      // Load current consent preferences when modal opens
      const consent = getConsent();
      if (consent) {
        setPreferences(consent.categories);
      } else {
        // Default state: only necessary cookies enabled
        setPreferences({
          necessary: true,
          functional: false,
          analytics: false,
          marketing: false,
        });
      }
    }
  }, [open]);

  const handleToggle = (category: CookieCategory) => {
    if (category === 'necessary') {
      // Necessary cookies cannot be disabled
      return;
    }
    setPreferences(prev => ({
      ...prev,
      [category]: !prev[category],
    }));
  };

  const handleSave = () => {
    saveConsent(preferences);
    onClose();
  };

  const handleAcceptAll = () => {
    acceptAllCookies();
    onClose();
  };

  const cookiePolicyUrl = getCookiePolicyUrl();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      sx={{
        zIndex: 10000,
        '& .MuiBackdrop-root': {
          zIndex: 10000,
        },
      }}
      PaperProps={{
        sx: {
          borderRadius: 2,
          zIndex: 10001,
        },
      }}
    >
      <DialogTitle
        sx={{
          fontWeight: 600,
          fontSize: '1.5rem',
          pb: 1,
        }}
      >
        Cookie Settings
        <Typography
          component="div"
          variant="body2"
          sx={{ color: 'text.secondary', mt: 1, fontWeight: 400 }}
        >
          Manage your cookie preferences. You can enable or disable different types of cookies below.
          For more information, see our{' '}
          <Link
            href={cookiePolicyUrl}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ color: theme.palette.primary.main }}
          >
            cookie policy
          </Link>
          .
        </Typography>
      </DialogTitle>

      <DialogContent>
        <Stack spacing={3}>
          {cookieCategories.map((category, index) => (
            <Box key={category.id}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" alignItems="center" gap={1} mb={0.5}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {category.title}
                    </Typography>
                    {category.required && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                          fontStyle: 'italic',
                        }}
                      >
                        (Required)
                      </Typography>
                    )}
                  </Stack>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {category.description}
                  </Typography>
                </Box>
                <FormControlLabel
                  control={
                    <Switch
                      checked={preferences[category.id]}
                      onChange={() => handleToggle(category.id)}
                      disabled={category.required}
                      color="primary"
                    />
                  }
                  label=""
                  sx={{ m: 0 }}
                />
              </Box>
              {index < cookieCategories.length - 1 && <Divider sx={{ mt: 2 }} />}
            </Box>
          ))}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 2 }}>
        <Stack direction="row" spacing={2} width="100%" justifyContent="flex-end">
          <Button onClick={onClose} variant="outlined" sx={{ textTransform: 'none' }}>
            Cancel
          </Button>
          <Button onClick={handleSave} variant="contained" sx={{ textTransform: 'none' }}>
            Save Preferences
          </Button>
          <Button onClick={handleAcceptAll} variant="contained" sx={{ textTransform: 'none' }}>
            Accept All
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
};

