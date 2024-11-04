import { useCallback, useEffect } from 'react';
import _ from 'lodash';

const useDebounceHandler = <T extends (...args: any[]) => void>({
  // Make it generic
  handleInputChange,
}: {
  handleInputChange: T;
}) => {
  const debounceHandler = useCallback(_.debounce(handleInputChange, 800), [
    handleInputChange,
  ]);

  useEffect(() => {
    return () => {
      debounceHandler.cancel(); // Cancel the debounced function on unmount
    };
  }, [debounceHandler]);

  return debounceHandler;
};

export default useDebounceHandler;
