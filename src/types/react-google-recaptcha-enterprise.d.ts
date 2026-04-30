declare module 'react-google-recaptcha-enterprise' {
  import * as React from 'react';

  export interface ReCAPTCHAProps {
    sitekey: string;
    theme?: 'light' | 'dark';
    onChange?: (token: string | null) => void;
    onExpired?: () => void;
    onErrored?: () => void;
  }

  export default class ReCAPTCHA extends React.Component<ReCAPTCHAProps> {
    reset(): void;
  }
}
