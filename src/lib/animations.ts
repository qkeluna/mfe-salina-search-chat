/**
 * Centralized animation configuration for the application
 * Consolidates framer-motion variants and animations used throughout the project
 */

import { Variants } from 'framer-motion';

/**
 * Common animation durations used across the project
 */
export const ANIMATION_DURATION = {
  FAST: 0.15,
  NORMAL: 0.25,
  SLOW: 0.42,
  VERY_SLOW: 0.6,
} as const;

/**
 * Common animation easing functions
 */
export const ANIMATION_EASING = {
  EASE_OUT: 'easeOut',
  EASE_IN: 'easeIn',
  EASE_IN_OUT: 'easeInOut',
  BACK_OUT: 'backOut',
  POWER_1_IN: 'power1.in',
  POWER_1_OUT: 'power1.out',
} as const;

/**
 * Compute staggered delay for animations
 * Matches the existing computeDelay function from utils
 * @param index - Item index in list
 * @param baseDelay - Base delay multiplier (default: 0.06)
 * @param maxDelay - Maximum delay (default: 0.6)
 */
export const computeDelay = (index: number, baseDelay = 0.06, maxDelay = 0.6) =>
  Math.min(index * baseDelay, maxDelay);

// ===========================================
// FRAMER MOTION VARIANTS
// ===========================================

/**
 * Fade variants for simple opacity animations
 */
export const fadeVariants: Variants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_IN,
    },
  },
};

/**
 * Slide up variants - most common pattern used in the project
 * Based on CollectionSidebar animation pattern
 */
export const slideUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 12,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: ANIMATION_DURATION.SLOW,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    y: 12,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_IN,
    },
  },
};

/**
 * Scale variants for hover/click interactions
 */
export const scaleVariants: Variants = {
  initial: {
    scale: 1,
  },
  hover: {
    scale: 1.02,
    transition: {
      duration: 0.2,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  tap: {
    scale: 0.98,
    transition: {
      duration: 0.1,
    },
  },
};

/**
 * Container variants for staggered animations
 */
export const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
  exit: {
    transition: {
      staggerChildren: 0.05,
      staggerDirection: -1,
    },
  },
};

/**
 * Container variants for skeleton loading
 */
export const skeletonContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
};

/**
 * Empty state variants with icon rotation animation
 */
export const emptyStateVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.9,
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
};

/**
 * Icon variants for empty states
 */
export const iconVariants: Variants = {
  hidden: {
    scale: 0,
    rotate: -180,
  },
  visible: {
    scale: 1,
    rotate: 0,
    transition: {
      duration: 0.5,
      ease: ANIMATION_EASING.BACK_OUT,
      delay: 0.2,
    },
  },
};

/**
 * Text variants for empty state messages
 */
export const textVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.4,
      duration: ANIMATION_DURATION.NORMAL,
    },
  },
};

// ===========================================
// UNIFIED ANIMATION FUNCTIONS
// ===========================================

/**
 * Creates a slide-up animation with configurable delay
 * @param index - Index for staggered delay
 * @param customDelay - Optional custom delay override
 */
export const createSlideUpAnimation = (
  index: number,
  customDelay?: number,
) => ({
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      delay: customDelay || computeDelay(index),
      duration: ANIMATION_DURATION.SLOW,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    y: 12,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_IN,
    },
  },
});

/**
 * Creates a fade animation with configurable delay
 * @param delay - Animation delay
 */
export const createFadeAnimation = (delay = 0) => ({
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: {
      delay,
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_IN,
    },
  },
});

/**
 * Creates hover scale animation for interactive elements
 */
export const createHoverAnimation = () => ({
  whileHover: {
    scale: 1.02,
    transition: { duration: 0.2, ease: ANIMATION_EASING.EASE_OUT },
  },
  whileTap: {
    scale: 0.98,
    transition: { duration: 0.1 },
  },
});

// ===========================================
// PRE-BUILT ANIMATION OBJECTS
// ===========================================

/**
 * Pre-built animation objects that can be spread directly onto motion.div
 */

/**
 * Standard slide up animation - most common pattern used in the project
 */
export const slideUp = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: ANIMATION_DURATION.SLOW,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    y: 12,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_IN,
    },
  },
};

/**
 * Simple fade animation
 */
export const fade = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_IN,
    },
  },
};

/**
 * Fast fade animation for quick transitions
 */
export const fadeFast = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: {
      duration: ANIMATION_DURATION.FAST,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: ANIMATION_DURATION.FAST,
      ease: ANIMATION_EASING.EASE_IN,
    },
  },
};

/**
 * Scale in animation for cards/modals
 */
export const scaleIn = {
  initial: { opacity: 0, scale: 0.8 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.8,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_IN,
    },
  },
};

/**
 * Slide in from left animation
 */
export const slideInLeft = {
  initial: { opacity: 0, x: -20 },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    x: -20,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_IN,
    },
  },
};

/**
 * Slide in from right animation
 */
export const slideInRight = {
  initial: { opacity: 0, x: 20 },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    x: 20,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_IN,
    },
  },
};

/**
 * Empty state with scale and rotation
 */
export const emptyState = {
  initial: { opacity: 0, scale: 0.9 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.9,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
};

/**
 * Icon with rotation animation
 */
export const iconSpin = {
  initial: { scale: 0, rotate: -180 },
  animate: {
    scale: 1,
    rotate: 0,
    transition: {
      duration: 0.5,
      ease: ANIMATION_EASING.BACK_OUT,
      delay: 0.2,
    },
  },
};

/**
 * Text fade up animation
 */
export const textFadeUp = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.4,
      duration: ANIMATION_DURATION.NORMAL,
    },
  },
};

/**
 * Hover and tap interactions
 */
export const interactive = {
  whileHover: {
    scale: 1.02,
    transition: { duration: 0.2, ease: ANIMATION_EASING.EASE_OUT },
  },
  whileTap: {
    scale: 0.98,
    transition: { duration: 0.1 },
  },
};

/**
 * Bounce entrance animation
 */
export const bounceIn = {
  initial: { opacity: 0, scale: 0.3, y: -20 },
  animate: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 20,
      ease: ANIMATION_EASING.EASE_OUT,
    },
  },
};

/**
 * Smooth collapse animation for accordions
 */
export const collapse = {
  initial: { height: 0, opacity: 0 },
  animate: {
    height: 'auto',
    opacity: 1,
    transition: {
      height: {
        duration: ANIMATION_DURATION.NORMAL,
        ease: ANIMATION_EASING.EASE_OUT,
      },
      opacity: {
        duration: ANIMATION_DURATION.FAST,
        ease: ANIMATION_EASING.EASE_OUT,
        delay: ANIMATION_DURATION.FAST,
      },
    },
  },
  exit: {
    height: 0,
    opacity: 0,
    transition: {
      height: {
        duration: ANIMATION_DURATION.NORMAL,
        ease: ANIMATION_EASING.EASE_IN,
      },
      opacity: {
        duration: ANIMATION_DURATION.FAST,
        ease: ANIMATION_EASING.EASE_IN,
      },
    },
  },
};

/**
 * Fade right exit animation
 */
export const fadeRight = {
  exit: {
    opacity: 0,
    x: 20,
    transition: {
      duration: ANIMATION_DURATION.NORMAL,
      ease: ANIMATION_EASING.EASE_IN,
    },
  },
};

// ===========================================
// ANIMATION PRESETS WITH DELAY FUNCTIONS
// ===========================================

/**
 * Creates slideUp animation with staggered delay
 * @param index - Item index for staggered timing
 * @param customDelay - Optional custom delay override
 */
export const slideUpDelay = (index: number, customDelay?: number) => ({
  ...slideUp,
  animate: {
    ...slideUp.animate,
    transition: {
      ...slideUp.animate.transition,
      delay: customDelay || computeDelay(index),
    },
  },
});

/**
 * Creates fade animation with delay
 * @param delay - Delay in seconds
 */
export const fadeDelay = (delay: number) => ({
  ...fade,
  animate: {
    ...fade.animate,
    transition: {
      ...fade.animate.transition,
      delay,
    },
  },
});

/**
 * Creates scaleIn with delay
 * @param delay - Delay in seconds
 */
export const scaleInDelay = (delay: number) => ({
  ...scaleIn,
  animate: {
    ...scaleIn.animate,
    transition: {
      ...scaleIn.animate.transition,
      delay,
    },
  },
});

/**
 * Skeleton shimmer animation with custom widths
 * @param startWidth - Starting width
 * @param endWidth - Ending width
 * @param delay - Animation delay
 */
export const skeletonShimmerCustom = (
  startWidth: string,
  endWidth: string,
  delay: number,
) => ({
  animate: { width: [startWidth, endWidth, startWidth] },
  transition: {
    duration: 2,
    repeat: Infinity,
    ease: 'easeInOut',
    delay,
  },
});

/**
 * Standard skeleton shimmer animation
 */
export const skeletonShimmer = {
  animate: { width: ['50%', '85%', '50%'] },
  transition: {
    duration: 2,
    repeat: Infinity,
    ease: 'easeInOut',
  },
};

/**
 * Skeleton shimmer with staggered delay
 * @param delay - Delay in seconds
 */
export const skeletonShimmerDelay = (delay: number) => ({
  ...skeletonShimmer,
  transition: {
    ...skeletonShimmer.transition,
    delay,
  },
});

// ===========================================
// EXPORTS
// ===========================================

export default {
  duration: ANIMATION_DURATION,
  easing: ANIMATION_EASING,
  computeDelay,
  // Legacy variants (for backward compatibility)
  variants: {
    fade: fadeVariants,
    slideUp: slideUpVariants,
    scale: scaleVariants,
    container: containerVariants,
    skeletonContainer: skeletonContainerVariants,
    emptyState: emptyStateVariants,
    icon: iconVariants,
    text: textVariants,
  },
  // Legacy animation creators
  createAnimation: {
    slideUp: createSlideUpAnimation,
    fade: createFadeAnimation,
    hover: createHoverAnimation,
  },
  // New spreadable animation objects
  animations: {
    slideUp,
    fade,
    fadeFast,
    scaleIn,
    slideInLeft,
    slideInRight,
    emptyState,
    iconSpin,
    textFadeUp,
    interactive,
    bounceIn,
    collapse,
    fadeRight,
    skeletonShimmer,
    // Delay functions
    slideUpDelay,
    fadeDelay,
    scaleInDelay,
    skeletonShimmerDelay,
    skeletonShimmerCustom,
  },
};
