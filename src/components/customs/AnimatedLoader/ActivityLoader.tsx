import LogoLoader from '@/assets/lottie-files/animation-logo-30x30.json';
import LottieReact from './LottieReact';

const ActivityLoader = () => {
  return (
    // <div
    //   className={cn(
    //     'relative rotate-[var(--rotateVal)] rounded-lg py-[1.5rem] pl-[3.4rem] pr-10',
    //     'before:absolute before:left-0 before:top-0 before:h-full before:w-[150%] before:translate-x-[1%] before:rounded-lg before:border-2 before:border-stroke-main before:pr-10 before:content-[""]',
    //   )}
    //   style={
    //     {
    //       '--rotateVal': '5deg',
    //     } as React.CSSProperties
    //   }
    // >
    //   <div className="flex w-[2rem] items-center gap-2">
    //     <LottieReact animationData={LogoLoader} />
    //   </div>
    // </div>
    <div className="size-[50px] overflow-hidden rounded-md p-1">
      <div className="flex h-full w-full items-center justify-center overflow-hidden">
        <LottieReact animationData={LogoLoader} className="size-full" />
      </div>
    </div>
  );
};

export default ActivityLoader;
