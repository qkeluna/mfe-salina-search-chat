/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { CONTENT_ITEMS } from '@/lib/lang/focusContentLang';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { PopoverClose } from '@radix-ui/react-popover';
import { useLocation, useSearchParams } from 'react-router-dom';
import SubHeading from '../Typography/SubHeading';

const SearchContent = () => {
  const {
    setSelectedSearchSource,
    setSearchPopoverOpen,
    selectedSearchSource,
  } = useMainStore([
    'setSelectedSearchSource',
    'setSearchPopoverOpen',
    'selectedSearchSource',
  ]);
  const { payloads, setPayloads } = useChatStore(['payloads', 'setPayloads']);
  const [, setSearchParams] = useSearchParams();
  const { pathname } = useLocation();

  return (
    <div className="grid gap-2 md:grid-cols-3">
      {CONTENT_ITEMS.map((item) => (
        <PopoverClose asChild id={`${item.key}-search-content`}>
          <div
            className={cn(
              'flex max-w-[150px] cursor-pointer flex-col items-start justify-start gap-1 rounded-md px-4 py-2 hover:bg-hover-source-option',
              item.disabled && 'cursor-not-allowed bg-card-hover/40',
              selectedSearchSource &&
                selectedSearchSource.key === item.key &&
                'bg-hover-source-option',
            )}
            key={item.key}
            onClick={() => {
              if (!item.disabled) {
                setSelectedSearchSource(item);

                if (!pathname.includes('home')) {
                  setSearchParams(
                    (prev) => {
                      prev.set('source', `${item.key}`);
                      return prev;
                    },
                    { replace: true },
                  );
                }

                setSearchPopoverOpen(false);
                setPayloads({
                  ...payloads,
                  selected_focus: item.key,
                  is_ai_search: item.key !== 'salina',
                });
              }
            }}
          >
            <div className="mb-2 flex flex-col gap-2">
              {item.icon}
              <SubHeading level={5} className="font-semibold">
                {item.title}
              </SubHeading>
            </div>

            <SubHeading level={6} className="font-normal text-placeholder-dark">
              {item.description}
            </SubHeading>
          </div>
        </PopoverClose>
      ))}
    </div>
  );
};

export default SearchContent;
