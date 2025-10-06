import Icon from '@/assets/icons/Icon';
import { Input } from '@/components/ui';
import { useSearchParams } from 'react-router-dom';

import { cn } from '@/lib/utils';
import _ from 'lodash';
import { useEffect } from 'react';

interface SearchbarProps {
  className?: string;
}

const SearchBar = ({ className }: SearchbarProps) => {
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
        { replace: true },
      );

      return;
    }

    setSearchParams(
      (prevParams) => {
        prevParams.delete('ai-query');
        return prevParams;
      },
      { replace: true },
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
        <Icon.SearchThinIcon className="aspect-square w-[1.5rem] text-placeholder-main" />
      }
      searchTextOffset="pl-[2.5rem]"
      defaultValue={queryValue!}
      placeholder="Search"
      className={cn(
        'w-[320px] truncate bg-message-bar-main text-sm focus:shadow-inputFieldFocused',
        className,
      )}
      onChange={debounceHandler}
    />
  );
};

export default SearchBar;
