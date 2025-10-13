import { Input } from '@/components/ui';
import { useLocation, useSearchParams } from 'react-router-dom';

import { cn } from '@/lib/utils';
import _ from 'lodash';
import { SearchIcon } from 'lucide-react';
import { useCallback, useEffect } from 'react';

interface SearchbarProps {
  className?: string;
}

const Searchbar = ({ className }: SearchbarProps) => {
  const [, setSearchParams] = useSearchParams();
  // const queryValue = searchParams.get('query');
  const { pathname } = useLocation();
  const myAgents = pathname.includes('/my-agents');

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { value } = e.target;

      if (value) {
        setSearchParams(
          (prevParams) => {
            prevParams.set('query', value);
            return prevParams;
          },
          { replace: true },
        );

        return;
      }

      setSearchParams(
        (prevParams) => {
          prevParams.delete('query');
          return prevParams;
        },
        { replace: true },
      );
    },
    [pathname],
  );

  const debounceHandler = useCallback(_.debounce(handleInputChange, 800), [
    handleInputChange,
  ]);

  useEffect(() => {
    return () => {
      debounceHandler.cancel(); // Cancel the debounced function on unmount
    };
  }, [debounceHandler]);

  return (
    <Input
      id="search-input-searchbar"
      icon={
        <SearchIcon size={20} className="aspect-square text-placeholder-main" />
      }
      searchTextOffset="pl-[2.5rem]"
      // defaultValue={queryValue!}
      placeholder={`${myAgents ? 'Search' : 'Search'}`}
      className={cn(
        'w-[320px] truncate bg-message-bar-main text-text-paragraph focus:shadow-inputFieldFocused',
        className,
      )}
      onChange={debounceHandler}
    />
  );
};

export default Searchbar;
