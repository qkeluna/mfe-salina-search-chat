import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

interface ScaleProperties {
  scale: number;
  boxShadow: string;
  zIndex: number;
}

interface Props extends React.ComponentProps<typeof motion.div> {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
  scaleProperties?: ScaleProperties;
}

const CardHoverWrapper = ({
  children,
  className,
  style,
  onClick,
  scaleProperties = {
    scale: 1.02,
    boxShadow:
      '0 4px 6px -1px rgb(var(--color-shadow-main)/0.08), 0 2px 4px -1px rgb(var(--color-shadow-main)/0.06)',
    zIndex: 45,
  },
  ...otherProps
}: Props) => {
  return (
    <motion.div
      whileHover={{
        scale: scaleProperties.scale,
        boxShadow: scaleProperties.boxShadow,
        zIndex: scaleProperties.zIndex,
      }}
      transition={{
        type: 'tween',
        duration: 0.15,
        ease: 'easeOut',
      }}
      style={{
        transformOrigin: 'center center',
        ...style,
      }}
      onClick={onClick}
      className={cn('', className)}
      {...otherProps}
    >
      {children}
    </motion.div>
  );
};

export default CardHoverWrapper;
