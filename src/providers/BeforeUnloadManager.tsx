import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { useEffect } from 'react';

/**
 * Global component that manages beforeunload event for all critical operations
 * Mount this at the app root level
 */
const BeforeUnloadManager = () => {
  const { hasCriticalOperations, operations } = useCriticalOperationsStore();

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!hasCriticalOperations()) {
        return undefined;
      }
      sessionStorage.setItem('criticalOpsOnUnload', Date.now().toString());

      event.preventDefault();
      // eslint-disable-next-line no-param-reassign
      event.returnValue = '';
      return '';
    };

    if (hasCriticalOperations()) {
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () =>
        window.removeEventListener('beforeunload', handleBeforeUnload);
    }

    return undefined;
  }, [hasCriticalOperations, operations]);

  // Separate effect to handle abort on reload
  useEffect(() => {
    const lastUnload = sessionStorage.getItem('criticalOpsOnUnload');

    if (lastUnload) {
      const navigationType = (
        performance.getEntriesByType(
          'navigation',
        )[0] as PerformanceNavigationTiming
      )?.type;

      if (navigationType === 'reload') {
        const abortPromises = operations
          .filter((op) => op.abortHandler)
          .map((op) => {
            try {
              const result = op.abortHandler!();
              return result instanceof Promise ? result : Promise.resolve();
            } catch (error) {
              console.error(`Error aborting operation ${op.id}:`, error);
              return Promise.resolve();
            }
          });

        Promise.allSettled(abortPromises).catch((error) => {
          console.error('Error in abort handlers:', error);
        });
      }

      sessionStorage.removeItem('criticalOpsOnUnload');
    }
  }, [operations]);

  return null;
};

export default BeforeUnloadManager;
