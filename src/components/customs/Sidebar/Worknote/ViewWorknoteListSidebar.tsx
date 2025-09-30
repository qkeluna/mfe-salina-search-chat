/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { Button } from '@/components/ui';
import { useInfiniteWorknotes } from '@/hooks/useWorknote';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useWorknoteUI } from '@/zustand/stores/worknoteEdit';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { FiX } from 'react-icons/fi';
import { useSearchParams } from 'react-router-dom';
import Searchbar from '../../Searchbar/Searchbar';
import CardHoverWrapper from '../../Wrappers/CardHoverWrapper';

interface ViewWorknoteListSidebarProps {
  parentClassname?: string;
}

const ViewWorknoteListSidebar = ({
  parentClassname,
}: ViewWorknoteListSidebarProps) => {
  const { activeIcon, setActiveIcon } = useMainStore([
    'activeIcon',
    'setActiveIcon',
  ]);

  const { selectWorknote } = useWorknoteUI();

  const {
    data: worknotePages,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteWorknotes({
    keyName: 'worknote_list_sidebar',
    isEnabled: activeIcon.includes('viewworknote'),
  });

  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('query') || '';

  const handleClose = () => {
    setActiveIcon(activeIcon.filter((icon) => icon !== 'viewworknote'));
  };

  const handleWorknoteSelect = (worknoteId: string) => {
    selectWorknote(worknoteId);
    // Switch to worknote sidebar
    setActiveIcon(
      activeIcon.filter((icon) => icon !== 'viewworknote').concat(['worknote']),
    );
  };

  const allWorknotes = worknotePages?.pages.flatMap((page) => page.data) || [];

  // Filter worknotes based on search query
  const filteredWorknotes = allWorknotes.filter(
    (worknote) =>
      worknote.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      worknote.content?.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <AnimatePresence mode="popLayout">
      {activeIcon.includes('viewworknote') && (
        <motion.aside
          className={cn(
            'relative flex h-full w-full flex-col rounded-lg bg-background-main text-text-paragraph',
            parentClassname,
          )}
          initial={{ x: '100%' }}
          animate={{ x: '0%' }}
          exit={{ x: '100%' }}
          transition={{
            duration: 0.5,
            type: 'spring',
            ease: 'easeOut',
            delay: 0,
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-4 px-6">
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-semibold">Worknotes</h3>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClose}
                className="flex h-8 w-8 items-center justify-center p-0"
              >
                <FiX className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Search */}
          <div className="mt-[-10px] px-6 py-2">
            <div className="relative">
              <Searchbar className="w-full" />
            </div>
          </div>

          {/* Worknotes List */}
          <div className="scrollbar flex-1 overflow-y-auto bg-background-main">
            <div className="p-4">
              {isLoading && (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <div
                      key={`worknote-skeleton-${idx}`}
                      className="animate-pulse rounded-lg border border-stroke-card p-3"
                    >
                      <div className="mb-2 h-4 w-3/4 rounded bg-gray-300" />
                      <div className="h-3 w-1/2 rounded bg-gray-300" />
                    </div>
                  ))}
                </div>
              )}

              {!isLoading && filteredWorknotes.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <FileText className="text-text-muted mb-2 h-12 w-12" />
                  <p className="text-text-muted text-sm">
                    {searchQuery ? 'No worknotes found' : 'No worknotes yet'}
                  </p>
                </div>
              )}

              {!isLoading && filteredWorknotes.length > 0 && (
                <div className="grid max-w-lg grid-cols-2 gap-3">
                  {filteredWorknotes.map((worknote) => (
                    <CardHoverWrapper
                      className="w-full rounded-lg"
                      key={`project-card-key-${worknote._id}`}
                      style={{ verticalAlign: 'bottom' }}
                    >
                      <div
                        key={worknote._id}
                        onClick={() => handleWorknoteSelect(worknote._id)}
                        className="h-32 cursor-pointer gap-4 rounded-lg bg-card-main p-4 shadow-sm transition-colors hover:border-primary-500 hover:bg-single-folder"
                      >
                        <div className="flex h-[100px] flex-col justify-between">
                          <div className="mb-1 flex flex-col gap-2">
                            <span className="line-clamp-2 text-sm font-medium">
                              {worknote.title || 'Untitled'}
                            </span>
                            <span className="text-text-muted mt-auto flex-shrink-0 text-xs text-placeholder-dark">
                              {worknote.total_versions > 1
                                ? `${worknote.total_versions} versions`
                                : '1 version'}
                            </span>
                          </div>
                          <div className="text-text-muted text-xs">
                            <span>
                              Last edited{' '}
                              {new Date(
                                worknote.updated_at || worknote.created_at,
                              ).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardHoverWrapper>
                  ))}

                  {/* Load More Button */}
                  {hasNextPage && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => fetchNextPage()}
                      disabled={isFetchingNextPage}
                      className="mt-4 w-full"
                    >
                      {isFetchingNextPage ? 'Loading...' : 'Load More'}
                    </Button>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default ViewWorknoteListSidebar;
