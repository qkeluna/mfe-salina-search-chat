import { gsap } from 'gsap/all';
import { CSSPlugin } from 'gsap';

export const useAnimation = () => {
  gsap.registerPlugin(CSSPlugin);
  const timeline = gsap.timeline();

  //  * FADING ANIMATION
  const fadeIn = (timings: string = '+=0', duration: number = 0.15) => {
    timeline
      .set(
        '.fade',
        {
          visibility: 'visible',
        },
        timings,
      )
      .to('.fade', {
        alpha: 1,
        duration,
        ease: 'power1.in',
      });
  };

  //   * FADING OUT ANIMATION
  const fadeOut = (timings: string = '+=0', duration: number = 0.15) => {
    timeline
      .to(
        '.fade',
        {
          alpha: 0,
          duration,
          ease: 'power1.out',
        },
        timings,
      )
      .set(
        '.fade',
        {
          visibility: 'hidden',
        },
        timings,
      );
  };

  // *  SCALING IN ANIMATION
  const scaleIn = (
    timings: string = '+=0',
    duration: number = 0.2,
    otherAtt?: any,
  ) => {
    timeline.to(
      '.scale',
      {
        ...otherAtt,
        scale: 1,
        duration,
        ease: 'power1,in',
      },
      timings,
    );
  };

  // *  SCALING IN ANIMATION
  const scaleOut = (
    timings: string = '+=0',
    duration: number = 0.2,
    otherAtt?: any,
  ) => {
    timeline.to(
      '.scale',
      {
        ...otherAtt,
        scale: 0,
        duration,
        ease: 'power1,in',
      },
      timings,
    );
  };

  return {
    scaleIn,
    scaleOut,
    fadeIn,
    fadeOut,
  };
};
