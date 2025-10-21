/* eslint-disable react/no-array-index-key */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import { Button } from '@/components/ui';
import { worknoteService } from '@/dataServices/bebot/worknote';
import {
  emptyState,
  iconSpin,
  slideUpDelay,
  textFadeUp,
} from '@/lib/animations';
import { IChat } from '@/lib/typings/IBebotChatHistory';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useWorknoteUI } from '@/zustand/stores/worknoteEdit';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FiX } from 'react-icons/fi';
import { useSearchParams } from 'react-router-dom';
import Searchbar from '../../Searchbar/Searchbar';
import BasicContentSkeleton from '../../Skeletons/BasicContentSkeleton';
import CardHoverWrapper from '../../Wrappers/CardHoverWrapper';

interface ViewWorknoteListSidebarProps {
  parentClassname?: string;
  chatHistory: IChat[];
}

const ViewWorknoteListSidebar = ({
  parentClassname,
  chatHistory,
}: ViewWorknoteListSidebarProps) => {
  const { activeIcon, setActiveIcon } = useMainStore([
    'activeIcon',
    'setActiveIcon',
  ]);

  const { selectWorknote } = useWorknoteUI();

  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('query') || '';

  const handleClose = () => {
    setActiveIcon(activeIcon.filter((icon) => icon !== 'viewworknote'));
    setSearchParams(
      (prevParams) => {
        prevParams.delete('query');
        prevParams.delete('sort');
        return prevParams;
      },
      { replace: true },
    );
  };

  const handleWorknoteSelect = (worknoteId: string) => {
    selectWorknote(worknoteId);
    // Switch to worknote sidebar
    setActiveIcon(
      activeIcon.filter((icon) => icon !== 'viewworknote').concat(['worknote']),
    );
  };

  const perRoomWorknotes = useMemo(() => {
    const ids = chatHistory
      .filter((item) => item.worknote_id)
      .map((item) => item.worknote_id);

    return [...new Set(ids)];
  }, [chatHistory]);

  const [chatWorknotes, setChatWorknotes] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const getWorknotesByChat = async (worknoteIds: string[]) => {
    const worknotePromise = worknoteIds.map((id) =>
      worknoteService.getWorknoteById(id),
    );
    try {
      const worknotes = await Promise.all(worknotePromise);
      return worknotes.map((response) => response.data);
    } catch (error) {
      console.error('Error fetching worknotes:', error);
      throw error;
    }
  };

  useEffect(() => {
    const fetchChatWorknotes = async () => {
      if (perRoomWorknotes.length === 0) return;

      setIsLoading(true);

      try {
        const worknotes = await getWorknotesByChat(
          perRoomWorknotes.filter((id): id is string => id !== undefined),
        );
        setChatWorknotes(worknotes as any);
      } catch (error) {
        console.error('Error fetching worknotes:', error);
        throw error;
      } finally {
        setIsLoading(false);
      }
    };

    fetchChatWorknotes();
  }, [perRoomWorknotes]);

  const filteredWorknotes = useMemo(() => {
    if (!searchQuery) return chatWorknotes;

    const lowerCaseQuery = searchQuery.toLowerCase();
    return chatWorknotes.filter((worknote: any) => {
      return worknote.title?.toLowerCase().includes(lowerCaseQuery);
    });
  }, [chatWorknotes, searchQuery]);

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
                icon={<FiX size={24} />}
                onClick={handleClose}
                className="flex h-8 w-8 items-center justify-center p-0 hover:bg-hover-main hover:text-text-paragraph"
              />
            </div>
          </div>

          {/* Search */}
          <div className="mt-[-10px] px-6 py-2">
            <div className="relative">
              <Searchbar className="w-full" />
            </div>
          </div>

          {/* Worknotes List */}
          <motion.div
            className="scrollbar flex-1 overflow-y-auto rounded-b-lg bg-background-main"
            layout
          >
            <div className="p-4">
              {isLoading && (
                <div className="grid grid-cols-2 gap-4">
                  {Array.from({ length: 12 }).map((_, index) => (
                    <motion.div
                      key={`worknote-item-skeleton-${index}`}
                      layout
                      {...slideUpDelay(index)}
                    >
                      <BasicContentSkeleton height={100} />
                    </motion.div>
                  ))}
                </div>
              )}

              <AnimatePresence mode="popLayout">
                {!isLoading && filteredWorknotes.length === 0 && (
                  <motion.div
                    className="flex flex-col items-center justify-center py-8 text-center"
                    {...emptyState}
                  >
                    <motion.div {...iconSpin}>
                      <FileText className="text-text-muted mb-2 h-12 w-12" />
                    </motion.div>
                    <motion.p
                      className="text-text-muted text-sm"
                      {...textFadeUp}
                    >
                      {searchQuery ? 'No worknotes found' : 'No worknotes yet'}
                    </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="popLayout">
                {!isLoading && filteredWorknotes.length > 0 && (
                  <motion.div className="grid max-w-lg grid-cols-2 gap-3">
                    {filteredWorknotes.map((worknote: any, idx: number) => (
                      <motion.div
                        key={worknote._id}
                        layout
                        {...slideUpDelay(idx)}
                      >
                        <CardHoverWrapper
                          className="w-full rounded-lg"
                          style={{ verticalAlign: 'bottom' }}
                        >
                          <div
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
                      </motion.div>
                    ))}

                    {/* Load More Button */}
                    {/* {hasNextPage && (
                      <motion.div
                        className="col-span-2 mt-4"
                        layout
                        {...fadeDelay(computeDelay(chatWorknotes.length) + 0.1)}
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => fetchNextPage()}
                          disabled={isFetchingNextPage}
                          className="w-full"
                        >
                          {isFetchingNextPage ? 'Loading...' : 'Load More'}
                        </Button>
                      </motion.div>
                    )} */}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};

export default ViewWorknoteListSidebar;
