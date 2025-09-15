import { useEffect } from 'react';

export const usePageView = (): void => {
  useEffect(() => {
    // For now, just log the page view
    // In the future, this could integrate with analytics
    console.log('Page view tracked');
  }, []);
};
