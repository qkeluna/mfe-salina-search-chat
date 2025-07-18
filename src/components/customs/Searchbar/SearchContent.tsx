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
    <div className="grid md:grid-cols-3 gap-2">
      {CONTENT_ITEMS.map((item) => (
        <PopoverClose asChild id={`${item.key}-search-content`}>
          <div
            className={cn(
              'flex flex-col items-start justify-start gap-2 max-w-[145px] px-4 py-2 rounded-md cursor-pointer hover:bg-hover-source-option',
              item.disabled && 'cursor-not-allowed bg-home-card/40',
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
            {item.icon}
            <SubHeading level={5} className="font-semibold">
              {item.title}
            </SubHeading>
            <SubHeading level={6} className="text-placeholder-dark font-normal">
              {item.description}
            </SubHeading>
          </div>
        </PopoverClose>
      ))}
    </div>
  );
};

export default SearchContent;
