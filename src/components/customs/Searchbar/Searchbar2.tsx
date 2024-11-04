import { SearchThinIcon } from '@/assets/icons';
import { Input } from '@/components/ui';
import { useSearchParams } from 'react-router-dom';

import _ from 'lodash';
import { cn } from '@/lib/utils';
import { useEffect } from 'react';

interface SearchbarProps {
  className?: string;
}

const SearchBar2 = ({ className }: SearchbarProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryValue = searchParams.get('ai-query');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;

    if (value) {
      setSearchParams(
        (prevParams) => {
          prevParams.set('ai-query', value);
          return prevParams;
        },
        { replace: true }
      );

      return;
    }

    setSearchParams(
      (prevParams) => {
        prevParams.delete('ai-query');
        return prevParams;
      },
      { replace: true }
    );
  };

  const debounceHandler = _.debounce(handleInputChange, 900);

  useEffect(() => {
    return () => {
      debounceHandler.cancel(); // Cancel the debounced function on unmount
    };
  }, [debounceHandler]);

  return (
    <Input
      id="search-input-search-bar"
      icon={
        <SearchThinIcon className="w-[1.5rem] aspect-square text-text-paragraph" />
      }
      searchTextOffset="pl-[2.5rem]"
      defaultValue={queryValue!}
      placeholder="Search"
      className={cn('w-[320px] truncate', className)}
      onChange={debounceHandler}
    />
  );
};

export default SearchBar2;
