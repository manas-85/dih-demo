'use client';

import { useState } from 'react';
import {
  CookieConsent,
  CookieConsentDark,
  CookieConsentAuto,
} from '@/components/ui/cookie-consent';
import { Button } from '@/components/ui/button';

export function CookieConsentDemo() {
  const [showDemo, setShowDemo] = useState(false);

  const resetConsent = () => {
    localStorage.removeItem('cookieConsent');
    localStorage.removeItem('cookieConsentDemo');
    localStorage.removeItem('cookieConsentDark');
    window.location.reload();
  };

  return (
    <div className='cookie-demo-container'>
      <h1 className='cookie-demo-title'>Cookie Consent Banner Demo</h1>

      <div className='cookie-demo-sections'>
        <div className='cookie-demo-section cookie-demo-section--gray'>
          <h2 className='cookie-demo-section-title'>Component Variants</h2>
          <p className='cookie-demo-section-text'>
            This demo showcases the different cookie consent banner variants available. Each variant
            handles localStorage independently, so you can test them separately.
          </p>

          <div className='cookie-demo-variants'>
            <div className='cookie-demo-variant'>
              <h3 className='cookie-demo-variant-title'>1. Light Theme Version</h3>
              <p className='cookie-demo-variant-description'>
                Standard light theme with white background and dark text.
              </p>
              <CookieConsent
                storageKey='cookieConsentDemo'
                message='This is the light theme version of the cookie consent banner.'
              />
            </div>

            <div className='cookie-demo-variant'>
              <h3 className='cookie-demo-variant-title'>2. Dark Theme Version</h3>
              <p className='cookie-demo-variant-description'>
                Dark theme with dark background and light text.
              </p>
              <CookieConsentDark
                storageKey='cookieConsentDark'
                message='This is the dark theme version of the cookie consent banner.'
              />
            </div>

            <div className='cookie-demo-variant'>
              <h3 className='cookie-demo-variant-title'>3. Auto Theme Version (Default)</h3>
              <p className='cookie-demo-variant-description'>
                Automatically detects system theme preference and adapts accordingly.
              </p>
              <CookieConsentAuto
                storageKey='cookieConsent'
                message='This version automatically adapts to your system theme preference.'
              />
            </div>
          </div>
        </div>

        <div className='cookie-demo-section cookie-demo-section--blue'>
          <h2 className='cookie-demo-section-title'>Testing Instructions</h2>
          <ol className='cookie-demo-instructions'>
            <li>Open your browser's Developer Tools (F12)</li>
            <li>Go to the Application/Storage tab</li>
            <li>Navigate to Local Storage</li>
            <li>
              Look for the keys: <code className='cookie-demo-code'>cookieConsent</code>,{' '}
              <code className='cookie-demo-code'>cookieConsentDemo</code>,{' '}
              <code className='cookie-demo-code'>cookieConsentDark</code>
            </li>
            <li>Click "Accept" on any banner to see the value change to "true"</li>
            <li>Refresh the page - the banner should not appear again</li>
            <li>Use the "Reset All Consent" button below to test again</li>
          </ol>
        </div>

        <div className='cookie-demo-section cookie-demo-section--green'>
          <h2 className='cookie-demo-section-title'>Features</h2>
          <ul className='cookie-demo-features'>
            <li>✅ Displays only for first-time visitors</li>
            <li>✅ Stores consent in localStorage</li>
            <li>✅ Hides permanently after acceptance</li>
            <li>✅ Responsive design (mobile-friendly)</li>
            <li>✅ Accessibility features (ARIA labels, keyboard navigation)</li>
            <li>✅ Multiple theme variants</li>
            <li>✅ Customizable message and button text</li>
            <li>✅ SSR-safe (no hydration mismatch)</li>
            <li>✅ Modern styling with shadows and animations</li>
          </ul>
        </div>

        <div className='cookie-demo-actions'>
          <Button onClick={resetConsent} className='cookie-demo-button cookie-demo-button--red'>
            Reset All Consent
          </Button>
          <Button
            onClick={() => setShowDemo(!showDemo)}
            className='cookie-demo-button cookie-demo-button--blue'
          >
            {showDemo ? 'Hide' : 'Show'} Demo Info
          </Button>
        </div>

        {showDemo && (
          <div className='cookie-demo-section cookie-demo-section--yellow'>
            <h2 className='cookie-demo-section-title'>Usage Example</h2>
            <pre className='cookie-demo-code-block'>
              {`import { CookieConsentAuto } from '@/components/ui/cookie-consent';

// In your layout or page component
<CookieConsentAuto 
  message="Custom message here"
  acceptButtonText="I Agree"
  storageKey="myAppConsent"
/>`}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
