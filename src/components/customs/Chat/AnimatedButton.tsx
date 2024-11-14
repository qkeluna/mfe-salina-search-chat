// import { ellipseText } from '@/lib/helpers/ellipseText';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { Icon } from '@iconify/react';
import { useLocation } from 'react-router-dom';

interface Props {
  item: string;
  id: string;
  onClick: () => void;
}
const AnimatedButton = ({ item, onClick, id }: Props) => {
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const isInSentenceRoute = pathname.includes('/sentence');
  // useEffect(() => {
  //   const tl = gsap.timeline({
  //     defaults: { duration: 0.5, opacity: 0, x: -100 },
  //   });

  //   // Animation for each button
  //   tl.from(buttonRef.current, {
  //     delay: 0.2, // Adjust the delay as needed
  //   });

  //   // Optionally, you can reverse the animation when the component is unmounted
  //   return () => {
  //     tl.reverse();
  //   };
  // }, []);

  return (
    <Button
      id={`${id}`}
      variant="outline"
      className={cn(
        'rounded-md w-[min(36rem,100%)] whitespace-normal h-fit text-left text-xs font-medium px-4 py-2 bg-background-main border border-stroke-card hover:bg-hover-main',
        (makewithairoute || isInSentenceRoute) && 'w-full',
      )}
      onClick={onClick}
    >
      <div className="flex justify-between items-center w-full gap-4 text-text-paragraph">
        {item}

        <Icon
          icon="fluent:send-24-filled"
          className="h-4 w-4 flex-shrink-0 text-icon-main"
        />
      </div>
    </Button>
  );
};

export default AnimatedButton;
