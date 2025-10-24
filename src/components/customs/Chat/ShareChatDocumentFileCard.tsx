import Icon from '@/assets/icons/Icon';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import React from 'react';

interface DocumentBlock {
  id: string;
  title: string;
  content: string;
  filename?: string;
  messageId: string;
}

interface ShareChatDocumentFileCardProps {
  document: DocumentBlock;
  isSelected: boolean;
  onClick: () => void;
  className?: string;
}

const ShareChatDocumentFileCard: React.FC<ShareChatDocumentFileCardProps> = ({
  document,
  isSelected,
  onClick,
  className,
}) => {
  return (
    <div className={cn('mt-4 flex w-full flex-col gap-2', className)}>
      <div
        onClick={onClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onClick();
          }
        }}
        role="button"
        tabIndex={0}
        className={cn(
          'group mb-1 flex w-full cursor-pointer flex-col rounded-md bg-[rgb(var(--color-worknote-file-card))] text-text-paragraph transition-all duration-200 hover:shadow-md hover:dark:shadow-[0_1px_4px_rgba(0,0,0,0.5)]',
        )}
        style={{
          borderWidth: '1.5px',
          borderColor: 'transparent',
        }}
      >
        <div className="flex h-[72px] w-full items-center justify-start p-2">
          {/* Left icon */}
          <div
            className={cn(
              'flex h-full w-[64px] flex-col items-center justify-center gap-[2px] rounded-[4px] bg-white px-[5px] pb-[0px] pt-[5px] dark:bg-neutral-800',
            )}
          >
            <div className="h-[20px] w-[20px]">
              <Icon.File3
                className={cn('text-text-paragraph dark:text-neutral-200')}
              />
            </div>
            <span className="p-0 text-[12px] font-normal text-placeholder-dark dark:text-neutral-400">
              DOC
            </span>
          </div>

          {/* Right content */}
          <div className="flex w-full items-center justify-between">
            <div className="ml-2 flex w-full flex-col items-start justify-start gap-1 px-2 py-4 text-text-paragraph">
              <span className="w-full text-sm font-medium">
                {ellipseText(document.title || 'Untitled Document', 50)}
              </span>
              <span
                className={cn(
                  'text-xs font-light',
                  isSelected ? '' : 'text-placeholder-dark',
                )}
              >
                <span className="font-light">Click to open</span>
                <span className="px-1 text-xs font-light">•</span>
                <span className="text-xs font-light">Document</span>
              </span>
            </div>

            {/* Chevron container */}
            <div
              className={cn(
                'mr-3 flex h-[40px] w-[45px] items-center justify-center rounded-[20px] bg-white text-gray-600 transition-all duration-500 group-hover:shadow-md dark:bg-neutral-700 dark:text-neutral-200 group-hover:dark:shadow-[0_1px_4px_rgba(0,0,0,0.5)]',
              )}
            >
              <motion.div
                key={isSelected ? 'left' : 'right'} // triggers re-render on direction change
                initial={{ rotate: 180 }}
                animate={{ rotate: isSelected ? 0 : 360 }} // rotate full circle
                transition={{ duration: 0.5, ease: 'easeInOut' }} // slower rotation
                className="flex items-end justify-end"
              >
                {isSelected ? (
                  <ChevronLeft className="h-[20px] w-[20px]" />
                ) : (
                  <ChevronRight className="h-[20px] w-[20px]" />
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShareChatDocumentFileCard;
