/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { cn } from '@/lib/utils';

interface Props {
  scrollToBottom: () => void;
  classname?: string;
}

const ScrollToBottom = ({ scrollToBottom, classname }: Props) => {
  return (
    <div
      onClick={scrollToBottom}
      className={cn(
        'cursor-pointer shadow w-10 h-10 right-20 bottom-20 z-50 absolute bg-background-main hover:bg-hover-dropdown rounded-full border border-stroke-main',
        classname,
      )}
    >
      <div className="h-full w-full flex items-center justify-center group">
        <Icon.CaretDown className="h-6 stroke-primary-500 " />
      </div>
    </div>
  );
};

export default ScrollToBottom;
