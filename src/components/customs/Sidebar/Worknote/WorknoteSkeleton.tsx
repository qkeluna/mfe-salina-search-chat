import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { useMemo } from 'react';

const WorknoteSkeleton = () => {
  // Pool of possible widths
  const widths = ['50%', '65%', '73%', '85%', '95%'];

  // Generate random start and end widths for each skeleton
  const skeletons = useMemo(
    () =>
      Array.from({ length: 28 }).map(() => {
        const start = widths[Math.floor(Math.random() * widths.length)];
        let end = widths[Math.floor(Math.random() * widths.length)];
        // Ensure start and end are not the same
        while (end === start) {
          end = widths[Math.floor(Math.random() * widths.length)];
        }
        return { start, end };
      }),
    [],
  );

  return (
    <div className="space-y-3 p-4">
      <div className="space-y-2">
        {skeletons.map((s, i) => (
          <motion.div
            // eslint-disable-next-line react/no-array-index-key
            key={i}
            animate={{ width: [s.start, s.end, s.start] }}
            transition={{
              duration: 2, // slightly slower for smoother feel
              repeat: Infinity,
              ease: 'easeInOut',
              delay: i * 0.1, // staggered animation
            }}
          >
            <Skeleton className="h-5 rounded-md" />
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default WorknoteSkeleton;
