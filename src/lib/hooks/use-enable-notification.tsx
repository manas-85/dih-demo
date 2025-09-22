import { useState, useEffect } from 'react';

const useEnableNotification = () => {
  const [enableNotification, setEnableNotification] = useState<boolean>(() => {
    const storedValue = localStorage.getItem('enableNotification');
    return storedValue === null ? true : storedValue === 'true';
  });

  useEffect(() => {
    localStorage.setItem('enableNotification', enableNotification ? 'true' : 'false');
  }, [enableNotification]);

  return {
    enableNotification,
    setEnableNotification,
  };
};

export default useEnableNotification;
