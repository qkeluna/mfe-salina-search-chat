/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { cn } from '@/lib/utils';

interface Props {
  scrollToElement: () => void;
  classname?: string;
  scrollType?: 'top' | 'bottom';
}

const ScrollToElement = ({ scrollToElement, classname, scrollType }: Props) => {
  return (
    <div
      onClick={scrollToElement}
      className={cn(
        'absolute right-10 z-50 h-10 w-10 cursor-pointer rounded-full border border-stroke-main bg-background-main shadow hover:bg-hover-dropdown',
        scrollType === 'top' && 'top-10',
        scrollType === 'bottom' && 'bottom-10',
        classname,
      )}
    >
      <div className="group flex h-full w-full items-center justify-center">
        <Icon.CaretDown
          className={cn(
            'h-6 stroke-primary-500',
            scrollType === 'top' && 'rotate-180',
          )}
        />
      </div>
    </div>
  );
};

export default ScrollToElement;
