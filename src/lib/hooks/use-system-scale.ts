import { useState, useEffect } from 'react';

/**
 * Custom hook to detect system display scale
 * @returns {number} The detected system scale (100, 125, 150, etc.)
 */
export const useSystemScale = (): number => {
  const [systemScale, setSystemScale] = useState(100);

  useEffect(() => {
    const detectSystemScale = () => {
      if (typeof window !== 'undefined') {
        // Method 1: Using devicePixelRatio (most reliable)
        const dpr = window.devicePixelRatio;
        
        // Method 2: Using screen dimensions vs window dimensions as fallback
        const screenWidth = window.screen.width;
        const windowWidth = window.innerWidth;
        const calculatedScale = Math.round((screenWidth / windowWidth) * 100);
        
        // Determine scale based on devicePixelRatio
        let detectedScale = 100;
        if (dpr >= 2.0) {
          detectedScale = 200;
        } else if (dpr >= 1.75) {
          detectedScale = 175;
        } else if (dpr >= 1.5) {
          detectedScale = 150;
        } else if (dpr >= 1.25) {
          detectedScale = 125;
        } else if (dpr >= 1.1) {
          detectedScale = 110;
        } else {
          // Fallback to calculated scale if devicePixelRatio doesn't match common scales
          detectedScale = calculatedScale > 100 ? calculatedScale : 100;
        }
        
        setSystemScale(detectedScale);
      }
    };

    // Initial detection
    detectSystemScale();
    
    // Listen for scale changes (resize events can indicate scale changes)
    window.addEventListener('resize', detectSystemScale);
    
    // Also listen for orientation changes on mobile devices
    window.addEventListener('orientationchange', detectSystemScale);
    
    // Cleanup event listeners
    return () => {
      window.removeEventListener('resize', detectSystemScale);
      window.removeEventListener('orientationchange', detectSystemScale);
    };
  }, []);

  return systemScale;
};

/**
 * Utility function to check if system scale is at or above a certain threshold
 * @param scale - The scale to check against
 * @param threshold - The threshold scale (default: 125)
 * @returns {boolean} True if scale is at or above threshold
 */
export const isScaleAtLeast = (scale: number, threshold: number = 125): boolean => {
  return scale >= threshold;
};

export default useSystemScale;