'use client';

import React, { useState, useEffect } from 'react';

export const useLoadingDelay = (delay: number = 2000): boolean => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // console.log('Setting loading timeout');
    const timer = setTimeout(() => {
      setLoading(false);
    }, delay);

    return () => {
      clearTimeout(timer);
      console.log('Cleanup on unmount or delay change');
    };
  }, [delay]);

  return loading;
};
