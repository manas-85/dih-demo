import { forwardRef } from 'react';
import {
  Button as MUIButton,
  ButtonProps as MUIButtonProps,
  CircularProgress,
} from '@mui/material';

export interface ButtonProps extends Omit<MUIButtonProps, 'loading'> {
  loading?: boolean;
  loadingText?: string;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ loading, loadingText, children, disabled, ...props }, ref) => {
    return (
      <MUIButton
        ref={ref}
        disabled={disabled || loading}
        startIcon={
          loading ? (
            <CircularProgress size={16} color="inherit" />
          ) : (
            props.startIcon
          )
        }
        {...props}
      >
        {loading && loadingText ? loadingText : children}
      </MUIButton>
    );
  }
);

Button.displayName = 'Button';
