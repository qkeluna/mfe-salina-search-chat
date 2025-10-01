/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable import/no-named-as-default */
/* eslint-disable no-underscore-dangle */
/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
import { Button } from '@/components/ui';
import useMediaQuery from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { AnimatePresence, motion } from 'framer-motion';
import { memo } from 'react';
import { FiX } from 'react-icons/fi';
import { useLocation } from 'react-router-dom';
import ActivityTrackerItem from './ActivityTrackerItem';

interface SourcesSidebarProps {
  parentClassname?: string;
}

const SourcesSidebar = ({ parentClassname }: SourcesSidebarProps) => {
  const isPortrait = useMediaQuery('(orientation: portrait)');
  const isDesktopView = useMediaQuery('(min-width: 1024px)');

  const { pathname } = useLocation();
  const isInDocument = pathname.includes('document');

  const { showPdfViewer, showAgentSidebar, setActiveIcon, activeIcon } =
    useMainStore([
      'showFilesSidebar',
      'showPdfViewer',
      'showAgentSidebar',
      'setActiveIcon',
      'activeIcon',
    ]);
  const { selectedSources, setSelectedSources } = useChatStore([
    'selectedSources',
    'setSelectedSources',
  ]);

  return (
    <AnimatePresence mode="popLayout">
      {activeIcon.includes('sources') && (
        <motion.div
          className={cn(
            'relative right-0 flex h-full w-[450px] min-w-0 flex-col gap-2 rounded-lg bg-background-main text-text-paragraph',
            parentClassname,
            (showAgentSidebar || (!isInDocument && showPdfViewer)) && 'hidden',
            (isPortrait || !isDesktopView) && 'absolute right-0 z-10',
          )}
          initial={{ opacity: 0, x: '100%' }}
          animate={{ opacity: 1, x: '0%' }}
          exit={{ opacity: 0, x: '100%' }}
          transition={{
            duration: 0.5,
            type: 'spring',
            ease: 'easeOut',
            delay: 0,
          }}
        >
          <div className="flex justify-between px-6 pt-6">
            <h3 className="text-xl font-semibold">Sources</h3>
            <Button
              variant="ghost"
              size="sm"
              icon={<FiX size={24} />}
              onClick={() => {
                setActiveIcon([]);
                setSelectedSources([]);
              }}
              className="flex size-8 items-center justify-center p-0 hover:bg-hover-main hover:text-text-paragraph"
            />
          </div>

          <div className="scrollbar flex flex-col gap-4 overflow-y-auto p-4">
            {selectedSources &&
              selectedSources.length > 0 &&
              selectedSources.map((source, index) => (
                <ActivityTrackerItem
                  key={`source-${index}`}
                  source={source}
                  isSourceCard
                />
              ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default memo(SourcesSidebar);
