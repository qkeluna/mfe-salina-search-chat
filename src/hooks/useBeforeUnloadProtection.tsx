import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { useCallback, useEffect } from 'react';

interface UseBeforeUnloadProtectionOptions {
  enabled?: boolean;
  customMessage?: string;
  onBeforeUnload?: () => Promise<void> | void;
}

/**
 * Hook to protect against accidental page navigation during critical operations
 *
 * @param options - Configuration options
 * @returns Object with helper functions
 */
export const useBeforeUnloadProtection = (
  options: UseBeforeUnloadProtectionOptions = {},
) => {
  const { enabled = true, customMessage, onBeforeUnload } = options;
  const { hasCriticalOperations, operations } = useCriticalOperationsStore();

  const handleBeforeUnload = useCallback(
    async (event: BeforeUnloadEvent) => {
      // Check if there are any critical operations in progress
      const hasOperations = hasCriticalOperations();

      if (!hasOperations && !enabled) {
        return undefined;
      }

      // Execute custom cleanup if provided
      if (onBeforeUnload) {
        try {
          await onBeforeUnload();
        } catch (error) {
          console.error('Error in onBeforeUnload handler:', error);
        }
      }

      // Execute abort handlers for all operations
      if (hasOperations) {
        const abortPromises = operations
          .filter((op) => op.abortHandler)
          .map((op) => op.abortHandler!());

        try {
          await Promise.allSettled(abortPromises);
        } catch (error) {
          console.error('Error aborting operations:', error);
        }
      }

      // Standard way to trigger browser confirmation dialog
      event.preventDefault();
      // eslint-disable-next-line no-param-reassign
      event.returnValue = customMessage || '';

      return customMessage || '';
    },
    [hasCriticalOperations, operations, enabled, customMessage, onBeforeUnload],
  );

  useEffect(() => {
    if (!enabled) {
      return undefined;
    }

    const hasOperations = hasCriticalOperations();

    if (hasOperations) {
      window.addEventListener('beforeunload', handleBeforeUnload);

      return () => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
      };
    }

    return undefined;
  }, [enabled, handleBeforeUnload, hasCriticalOperations]);

  return {
    isProtected: hasCriticalOperations(),
    operationsCount: operations.length,
    operations,
  };
};
