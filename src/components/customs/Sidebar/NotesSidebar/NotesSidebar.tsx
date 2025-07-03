/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useEffect, useState } from 'react';
import { FiPlus, FiX } from 'react-icons/fi';
import { useMutation } from 'react-query';
import { useLocation, useSearchParams } from 'react-router-dom';
import DropdownSort from '../../DropdownSort/DropdownSort';
import ActiveNoteCard from '../../Notes/ActiveNoteCard';
import AllNotes from '../../Notes/AllNotes';
import NoteSortComponent from '../../Notes/NoteSortComponent';
import Searchbar from '../../Searchbar/Searchbar';
import { Flex, TooltipWrapper } from '../../Wrappers';

const TranscriptNotes = () => {
  const [, setSearchParams] = useSearchParams();
  const [isProcessing, setIsProcessing] = useState(false);

  const {
    setShowNotes,
    isNotesClicked,
    setIsNotesClicked,
    activeNoteId,
    setActiveNoteId,
  } = transcribeStore([
    'setShowNotes',
    'isNotesClicked',
    'setIsNotesClicked',
    'activeNoteId',
    'setActiveNoteId',
  ]);
  const { setShowActivitySidebar, setShowPdfViewer } = useMainStore([
    'setShowActivitySidebar',
    'setShowPdfViewer',
  ]);
  const { createNote, getInfiniteNotes } = useNotes();
  const { setSelectedNote } = useNotesStore();
  const { setContent } = useMakeWithAiStore();
  const { pathname } = useLocation();
  const isInDocument = pathname.includes('document');
  const isInChat = pathname.includes('chat');
  const isInMakeWithAi = pathname.includes('makewithai');

  const { mutateAsync: createNoteMutation, isLoading: isCreatingNewNote } =
    useMutation(createNote);

  const getSortTitle = () => {
    const item = sessionStorage.getItem('sort-params');
    if (item) {
      return JSON.parse(item);
    }
    return null;
  };

  const sortTitle = getSortTitle();

  const { refetch } = getInfiniteNotes({
    keyName: 'notes_list',
    payload: {
      sort: sortTitle || 'date-updated-desc',
    },
    isEnabled: false,
  });

  const handleCreateNewNote = () => {
    setContent('');
    const payload = {
      title: 'Untitled Note',
      content: 'Write Something Here',
      tags: [],
      article_url: '',
      article_publish_date: '',
    };
    createNoteMutation(payload, {
      onSuccess: (res) => {
        refetch();
        setSelectedNote(res.data);
        setActiveNoteId(res.data._id);
        setIsNotesClicked(true);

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
    const handleProcessingChange = (e: any) => {
      setIsProcessing(e.detail.isProcessing);
    };

    window.addEventListener('noteProcessingChange', handleProcessingChange);
    return () => {
      window.removeEventListener(
        'noteProcessingChange',
        handleProcessingChange,
      );
    };
  }, []);

  return (
    <div
      className={cn(
        'h-full mt-4 bg-background-main text-text-paragraph',
        (isInDocument || isInChat || isInMakeWithAi) && 'mt-0 pt-3',
      )}
    >
      {isNotesClicked ? (
        <div className="pl-4 h-[calc(100vh-100px)]">
          <TooltipWrapper
            side="right"
            content={isProcessing ? 'Note is Saving...' : 'Go back'}
          >
            <div
              className={cn(
                'mb-4 w-fit',
                isProcessing ? 'opacity-50' : 'cursor-pointer',
              )}
              onClick={() => !isProcessing && setIsNotesClicked(false)}
            >
              <Icon.Back className="size-[1.5rem] text-icon-main" />
            </div>
          </TooltipWrapper>
          <ActiveNoteCard noteid={activeNoteId} />
        </div>
      ) : (
        <div className="h-full">
          <div
            className={cn(
              'space-y-4 mb-4 w-full',
              (isInDocument || isInChat) && 'space-y-3',
            )}
          >
            <Flex className="pl-4 pr-3 items-center justify-between">
              <h1
                className={cn(
                  'font-semibold',
                  (isInDocument || isInChat) && 'text-sm',
                )}
              >
                Notes
              </h1>
              <p
                onClick={() => {
                  setShowNotes(false);
                  setSearchParams(
                    (prevParams) => {
                      prevParams.delete('sort');
                      return prevParams;
                    },
                    { replace: true },
                  );

                  if (isInChat && !isInDocument) {
                    setShowActivitySidebar(true);
                    setShowPdfViewer(false);
                  }
                }}
                className="cursor-pointer m-0 p-0"
              >
                <FiX size={24} />
              </p>
            </Flex>

            <div className="flex px-3 items-center justify-between w-full gap-2">
              <div className="w-full">
                <Searchbar className="w-full" />
              </div>
              <div className="items-center flex">
                <DropdownSort
                  // variant="ghost"
                  buttonClassName="w-fit border-none shadow-none hover:bg-hover-main hover:text-text-main bg-transparent text-icon-main p-2"
                  buttonChildClass="justify-start"
                  iconClassName={cn(
                    'w-6 h-6',
                    (isInDocument || isInChat) && 'w-5 h-5',
                  )}
                  // @ts-ignore
                  sortChildren={<NoteSortComponent />}
                />

                <TooltipWrapper side="bottom" content="New Note">
                  <div className="p-2 hover:bg-hover-main rounded-md">
                    <p
                      className={cn(
                        'cursor-pointer m-0 p-0',
                        isCreatingNewNote && 'pointer-events-none opacity-30',
                      )}
                      onClick={() => handleCreateNewNote()}
                    >
                      <FiPlus size={20} />
                    </p>
                  </div>
                </TooltipWrapper>
              </div>
            </div>
          </div>
          <div
            className={cn(
              'pl-4 pr-2 h-[calc(100vh-166px)] pb-2 scrollbar border-t border-stroke-card pt-6',
              (isInDocument || isInChat) && 'pr-4',
            )}
          >
            <AllNotes />
          </div>
        </div>
      )}
    </div>
  );
};

export default TranscriptNotes;
