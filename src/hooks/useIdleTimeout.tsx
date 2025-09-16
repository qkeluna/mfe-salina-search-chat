import { useEffect, useRef } from 'react';

const useIdleTimeout = (
  idleTimeoutDuration: number,
  onTimeout: () => void,
): void => {
  const idleTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const resetIdleTimer = (): void => {
      if (idleTimer.current) {
        clearTimeout(idleTimer.current);
      }
      idleTimer.current = setTimeout(onTimeout, idleTimeoutDuration);
    };

    const clearIdleTimer = (): void => {
      if (idleTimer.current) {
        clearTimeout(idleTimer.current);
        idleTimer.current = null;
      }
    };

    const handleUserActivity = (): void => {
      resetIdleTimer();
    };

    document.addEventListener('mouseup', handleUserActivity);
    document.addEventListener('keypress', handleUserActivity);

    resetIdleTimer();

    return () => {
      document.removeEventListener('mouseup', handleUserActivity);
      document.removeEventListener('keypress', handleUserActivity);
      clearIdleTimer();
    };
  }, [idleTimeoutDuration, onTimeout]);
};

export default useIdleTimeout;
