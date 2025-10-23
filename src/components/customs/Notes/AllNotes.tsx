/**
 * AllNotes component fetches and displays a list of notes.
 *
 * @param {Object} props - Component properties.
 * @param {boolean} [props.isPasteToNotes] - Indicates if notes are pasted.
 * @param {string} [props.contents] - The content of the notes.
 * @param {boolean} [props.isContextMenu] - Indicates if the context menu is open.
 * @param {boolean} [props.isTranslate] - Indicates if translation is enabled.
 */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/naming-convention */
/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-plusplus */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { slideUpDelay } from '@/lib/animations';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { useMutation, useQueryClient } from 'react-query';
import {
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import EmptyDashboard from '../EmptyDashboard/EmptyDashboard';
import NotesCardSkeleton from '../Skeletons/NotesCardSkeleton';
import { SkeletonComponent } from '../Skeletons/SkeletonComponent';
import SingleNoteCard from './SingleNoteCard';
import SingleNoteChip from './SingleNoteChip';

interface Props {
  isPasteToNotes?: boolean;
  contents?: string;
  isContextMenu?: boolean;
  isTranslate?: boolean;
  isInModal?: boolean;
  folderId?: string;
  disabled?: boolean;
}

const AllNotes = ({
  isPasteToNotes,
  contents,
  isContextMenu,
  isTranslate,
  isInModal,
  folderId,
  disabled,
}: Props) => {
  const { createNote, getInfiniteNotes } = useNotes();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const makewithairoute = pathname.includes('makewithsalina');
  const chatroute = pathname.includes('chats');
  const documentroute = pathname.includes('document');
  const { mutateAsync: createNoteMutation, isLoading: isCreatingNewNote } =
    useMutation(createNote);
  const { noteId } = useParams();
  const { setToggleView, setNotes, notes: notesStore } = useNotesStore();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('query');

  const { ref, inView } = useInView();

  /**
   * Retrieves the sort title from session storage.
   * @returns {string|null} The sort title or null if not found.
   */
  const getSortTitle = () => {
    const item = sessionStorage.getItem('sort-params');
    if (item) {
      return JSON.parse(item);
    }
    return null;
  };

  const sortTitle = getSortTitle();

  const {
    data: infiniteNotesData,
    isLoading,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    refetch,
  } = getInfiniteNotes({
    keyName: 'all_notes',
    payload: {
      sort: sortTitle || 'date-updated-desc',
      limit: 12,
      ...(searchQuery && { search: searchQuery }),
      ...(folderId && { folder_id: folderId }),
    },
    isEnabled: !noteId,
  });

  const notes = infiniteNotesData?.pages.flatMap((page) => page.data) ?? [];

  /**
   * Creates a new note with default content.
   */
  const handleCreateNewNote = () => {
    const payload = {
      title: '',
      content: 'Write Something Here',
      tags: [],
      article_url: '',
      article_publish_date: '',
    };
    createNoteMutation(payload, {
      onSuccess: (res) => {
        queryClient.invalidateQueries('all_notes');
        navigate(`/notes/${res.data._id}`);
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'New note successfully created!',
        });
      },
      onError: () => {
        toast({
          variant: 'destructive',
          title: toastLang.success,
          description: 'Something went wrong',
        });
      },
    });
  };

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage && !isLoading) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, isLoading]);

  useEffect(() => {
    if (notes.length > 0 && notesStore.length === 0) {
      setNotes(notes);
    }
  }, [notes, setNotes]);

  useEffect(() => {
    const handleRefetch = () => {
      refetch();
    };

    window.addEventListener('refetchNotes', handleRefetch);
    return () => window.removeEventListener('refetchNotes', handleRefetch);
  }, [refetch]);

  if (isLoading) {
    return (
      <div className="h-full">
        {makewithairoute && isPasteToNotes && (
          <motion.div className="-mt-6 flex w-full flex-col gap-2" layout>
            {Array.from({ length: 5 }, (_, index) => (
              <motion.div key={`skeleton-${index}`} {...slideUpDelay(index)}>
                <SkeletonComponent height={44} width="100%" />
              </motion.div>
            ))}
          </motion.div>
        )}

        <motion.div
          className={cn(
            'grid grid-cols-[repeat(auto-fit,minmax(392px,1fr))] gap-4',
            (chatroute || documentroute) && 'grid-cols-1',
            isInModal && 'grid-cols-[repeat(auto-fill,minmax(392px,1fr))]',
          )}
          layout
        >
          {Array.from({ length: 5 }, (_, index) => (
            <motion.div key={`skeleton-${index}`} {...slideUpDelay(index)}>
              <NotesCardSkeleton duration={Math.floor(Math.random() * 5) + 1} />
            </motion.div>
          ))}
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div className="flex h-full w-full flex-col gap-4" layout>
      <AnimatePresence mode="popLayout">
        {notes?.length === 0 && !isLoading && (
          <EmptyDashboard
            create={handleCreateNewNote}
            isLoading={isCreatingNewNote}
            className={cn(
              isInModal ? 'mt-0 h-fit' : undefined,
              isPasteToNotes && 'my-4',
            )}
            key="empty-dashboard"
            {...(isPasteToNotes && {
              customMessage: {
                heading: 'No notes found',
                label: 'You don’t have any notes yet, start creating some.',
                cta: '',
                icon: (
                  <Icon.Note className="size-6 stroke-[#050505] text-[#050505]" />
                ),
              },
            })}
          />
        )}
      </AnimatePresence>

      <AnimatePresence mode="popLayout">
        {notes?.length > 0 && (
          <motion.div
            className={cn(
              'grid gap-4 pb-8',
              // noteId || makewithairoute || chatroute || documentroute
              //   ? 'grid-cols-1 hover:overflow-y-auto scrollbar'
              //   : 'grid-cols-[repeat(auto-fill,minmax(392px,1fr))]',
              isPasteToNotes && 'flex flex-col gap-1 pb-0',
              isPasteToNotes && disabled && 'pointer-events-none opacity-50',
              isInModal &&
                'grid-cols-[repeat(auto-fill,minmax(392px,1fr))] text-text-paragraph',
            )}
            layout
            key="notes-grid"
          >
            {/* @ts-ignore */}
            {true &&
              notes.map((item, index) => (
                <motion.div key={`${item._id}`} layout {...slideUpDelay(index)}>
                  {isPasteToNotes ? (
                    <SingleNoteChip
                      item={item}
                      contents={contents}
                      isContextMenu={isContextMenu}
                      isTranslate={isTranslate}
                    />
                  ) : (
                    <SingleNoteCard
                      item={item}
                      toggle={setToggleView}
                      refetch={() => refetch()}
                    />
                  )}
                </motion.div>
              ))}

            {hasNextPage && (
              <motion.div ref={ref} layout>
                {isFetchingNextPage && (
                  <motion.div
                    className={cn(
                      'grid grid-cols-[repeat(auto-fit,minmax(380px,1fr))] gap-4',
                      (chatroute || documentroute) &&
                        'grid-cols-[repeat(auto-fit,minmax(300px,1fr))]',
                    )}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {Array.from({ length: 4 }, (_, index) => (
                      <motion.div
                        key={`fetch-skeleton-${index}`}
                        {...slideUpDelay(index)}
                      >
                        <NotesCardSkeleton
                          duration={Math.floor(Math.random() * 4) + 1}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default AllNotes;
