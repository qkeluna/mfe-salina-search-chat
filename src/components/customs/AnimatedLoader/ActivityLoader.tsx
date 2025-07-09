import React from 'react';
import LogoLoader from '@/assets/lottie-files/animation-logo-30x30.json';
import { cn } from '@/lib/utils';
import LottieReact from './LottieReact';

const ActivityLoader = () => {
  return (
    <div
      className={cn(
        'rounded-lg py-[1.5rem] pl-[3.4rem] pr-10 rotate-[var(--rotateVal)] relative',
        'before:content-[""] before:absolute before:w-[150%] before:h-full  before:top-0 before:left-0 before:rounded-lg before:border-2 before:border-stroke-main before:translate-x-[1%] before:pr-10',
      )}
      style={
        {
          '--rotateVal': '5deg',
        } as React.CSSProperties
      }
    >
      <div className="flex items-center gap-2 w-[2rem]">
        <LottieReact animationData={LogoLoader} />
      </div>
    </div>
  );
};

export default ActivityLoader;
