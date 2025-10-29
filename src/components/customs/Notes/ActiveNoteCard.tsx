/* eslint-disable import/no-cycle */
/**
 * ActiveNoteCard component displays and manages the active note.
 *
 * @param {Object} props - Component properties.
 * @param {string} props.noteid - The ID of the note.
 * @param {Function} props.close - Function to close the note card.
 */

/* eslint-disable import/no-named-as-default */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable react/no-array-index-key */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/no-danger */
/* eslint-disable react/self-closing-comp */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
// @ts-nocheck
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { useNotes } from '@/dataServices/salina/getNotes';
import { getImageUrl } from '@/lib/helpers/getFqdn';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import useMyFilesStore from '@/zustand/stores/myFilesStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { motion, useElementScroll } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IoMdAdd, IoMdClose } from 'react-icons/io';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useNavigate } from 'react-router-dom';
// import ActiveNoteTags from './ActiveNoteTags';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTheme } from '@/providers/ThemeProvider';
import debounce from 'lodash/debounce';
import AddMyFilesModal from '../MyFiles/AddMyFilesModal';
import SingleAttachmentCard from '../MyFiles/SingleAttachmentCard';
import ActiveNoteCardSkeleton from '../Skeletons/ActiveNoteCardSkeleton';
import BlockNoteContent from './BlockNoteContent';

const ActiveNoteCard = ({ noteid, close }: any) => {
  const { selectedNote, setSelectedNote } = useNotesStore();
  const { content } = useMakeWithAiStore();
  const { salinaToken } = useAuthStore();
  const queryClient = useQueryClient();
  const [isEdit, setIsEdit] = useState(false);
  const { updateNote, getNotes } = useNotes();
  const { mutateAsync: getNoteMutation, isLoading: isNotesLoading } =
    useMutation(getNotes);
  const { mutateAsync: updateNoteMutation } = useMutation(updateNote);
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes(
    MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA,
  );
  const chatroute = pathname.includes('chat');
  const isInSentenceRoute = pathname.includes('sentence');
  const isInDocument = pathname.includes('document');

  const navigate = useNavigate();
  const isInNotesRoute = pathname.includes('notes');
  // eslint-disable-next-line no-useless-escape
  const regex = /[^\*]+/g;
  const lastSavedTitleRef = useRef<string>('');
  const MOUSE_MOVE_DEBOUNCE = 1000; // 1 second debounce

  const [NewTitle, setNewTitle] = useState(selectedNote?.title);
  const [, setNewContent] = useState(selectedNote?.content);
  const parts = selectedNote?.content?.match(regex);
  const [contentArray, setContentArray] = useState(parts);
  const [isProcessing, setIsProcessing] = useState(false);
  const [editedContentArray, setEditedContentArray] = useState();
  const [isSaving, setIsSaving] = useState(false);
  const [currentContent, setCurrentContent] = useState(
    selectedNote?.content || '',
  );
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { addMyFilesModalOpen, setAddMyFilesModalOpen } = useMyFilesStore();

  const { theme } = useTheme();

  useEffect(() => {
    const handleDropdownClick = () => {
      setIsDropdownOpen(true);
    };

    document.addEventListener(
      'trigger-add-files-dropdown',
      handleDropdownClick,
    );

    return () => {
      document.removeEventListener(
        'trigger-add-files-dropdown',
        handleDropdownClick,
      );
    };
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('noteProcessingChange', {
        detail: { isProcessing },
      }),
    );
  }, [isProcessing]);

  const hasChanges = () => {
    return (
      NewTitle !== selectedNote?.title ||
      currentContent !== selectedNote?.content
    );
  };

  /**
   * Saves the current note with a new title and content.
   *
   * @param {string} newTitle - The new title for the note.
   * @param {string} currentContent - The current content of the note.
   */
  const handleSave = (newTitle: string, currentContent: string) => {
    if (
      newTitle === selectedNote?.title &&
      currentContent === selectedNote?.content
    ) {
      return;
    }

    setIsSaving(true);
    setIsProcessing(true);

    const payload = {
      ...selectedNote,
      title: newTitle !== selectedNote?.title ? newTitle : selectedNote?.title,
      content:
        currentContent !== selectedNote?.content
          ? currentContent
          : selectedNote?.content,
    };

    updateNoteMutation(payload, {
      onSuccess: () => {
        setSelectedNote({
          ...selectedNote,
          title: newTitle,
          content: currentContent,
        });
        setNewTitle(payload.title);
        setNewContent(payload.content);
        setIsProcessing(false);

        window.dispatchEvent(new Event('refetchNotes'));
        queryClient.invalidateQueries('all_notes');
      },
      onError: (err) => {
        if (err.response.data.server_response.includes("Note doesn't exist.")) {
          navigate('/notes');
        }
      },
    });

    setIsEdit(false);
  };

  // Debounced save function
  const debouncedSave = debounce((title: string, content: string) => {
    if (!isProcessing && hasChanges()) {
      handleSave(title, content);
    }
  }, MOUSE_MOVE_DEBOUNCE);

  // const handleMouseMove = () => {
  //   const now = Date.now();
  //   // Only trigger if enough time has passed since last mouse move
  //   if (now - lastMouseMoveRef.current >= MOUSE_MOVE_DEBOUNCE) {
  //     lastMouseMoveRef.current = now;
  //     debouncedSave(NewTitle, currentContent);
  //   }
  // };

  // Cleanup debounce on unmount
  useEffect(() => {
    return () => {
      debouncedSave.cancel();
    };
  }, []);

  const handleMouseLeave = () => {
    if (!isProcessing && hasChanges()) {
      debouncedSave.cancel(); // Cancel any pending debounced saves
      handleSave(NewTitle, currentContent);
    }
  };

  const textareaRef = useRef(null);

  const handleContentChange = (newContent: string) => {
    setCurrentContent(newContent);
  };

  /**
   * Creates new content in the note at a specified index.
   *
   * @param {number} idx - The index at which to insert new content.
   */
  const handleCreateNewContent = (idx) => {
    if (isProcessing === false) {
      if (!contentArray) {
        setContentArray(['Empty Content 1']);
      } else {
        const newContentArray = `Empty Content ${contentArray.length + 1}`;
        setContentArray((prevStrings) => {
          return [
            ...prevStrings.slice(0, idx + 1),
            newContentArray,
            ...prevStrings.slice(idx + 1),
          ];
        });
      }
    }
  };

  useEffect(() => {
    // eslint-disable-next-line prefer-template
    // if(editedContentArray !== selectedNote?.content)
  }, [editedContentArray]);

  useEffect(() => {
    if (noteid) {
      const payload = { _id: noteid };

      getNoteMutation(payload, {
        onSuccess: (res) => {
          const note = res.data.find((note) => note._id === noteid);
          if (!note) {
            return;
          }
          setSelectedNote(note);
          setNewTitle(note.title);
          setCurrentContent(note.content || '');
          setContentArray(note.content?.match(regex));
          lastSavedTitleRef.current = note.title;
        },
        onError: (err) => {
          console.error(err);
        },
      });
    }
  }, [noteid]);

  // For Scroll?
  const ref = useRef(null);
  const { scrollY } = useElementScroll(ref);

  const handlePan = (e, pointInfo) => {
    if (
      Math.abs(ref.current.getBoundingClientRect().y - pointInfo.point.y) > 270
    ) {
      ref.current.scroll({ top: scrollY.get() + 9, left: 0 });
    } else if (
      Math.abs(ref.current.getBoundingClientRect().y - pointInfo.point.y) < 30
    ) {
      ref.current.scroll({ top: scrollY.get() - 9, left: 0 });
    }
  };

  useEffect(() => {
    if (selectedNote) {
      setNewTitle(selectedNote.title);
      setCurrentContent(selectedNote.content || '');
      setContentArray(selectedNote.content?.match(regex));
      lastSavedTitleRef.current = selectedNote.title;
    }
  }, [selectedNote]);

  return (
    <>
      <motion.div
        ref={ref}
        layoutScroll
        onPan={handlePan}
        className={cn(
          'scrollbar flex h-full w-full flex-col overflow-y-scroll bg-input-and-foreground-main py-4 pr-4',
          (makewithairoute || isInDocument) && 'bg-background-main px-2 py-2',
          chatroute && 'bg-background-main',
        )}
        // onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {isNotesLoading && !isSaving ? (
          <ActiveNoteCardSkeleton />
        ) : (
          <>
            {/* Close button */}
            <div className="flex flex-col items-end pr-20">
              <div
                className={cn(
                  'hover:cursor-pointer hover:bg-hover-main',
                  (makewithairoute ||
                    isInDocument ||
                    chatroute ||
                    isInSentenceRoute) &&
                    'hidden',
                )}
                onClick={() => close()}
              >
                <IoMdClose />
              </div>
            </div>
            {/* Note title and tags */}
            <div
              className={cn(
                'flex flex-col items-center gap-4 pr-[10px] text-[32px] font-semibold',
                makewithairoute && 'p-0',
              )}
            >
              <textarea
                id="query-area-note-card"
                ref={textareaRef}
                className={`break-words ${
                  !isEdit && ''
                } scrollbar ml-[-10px] h-12 w-full max-w-[600px] cursor-text resize-none bg-transparent outline-none`}
                placeholder="Untitled Note"
                value={NewTitle}
                onClick={() => setIsEdit(true)}
                onChange={(e) => {
                  setNewTitle(e.target.value);
                }}
                onBlur={(e) => {
                  const title =
                    e.target.innerHTML.length !== 0
                      ? e.target.innerHTML
                      : 'Untitled Note';
                  if (title !== lastSavedTitleRef.current) {
                    handleSave(title, currentContent || '');
                    lastSavedTitleRef.current = title;
                  }
                  setIsEdit(false);
                }}
                maxLength={100}
              />
              {(isInNotesRoute || chatroute) && (
                <div className="item-left flex w-full max-w-[600px] flex-row gap-2">
                  {/* <div className={chatroute ? '' : 'w-[600px]'}>
                    <ChatwithNotesModal notedIdProp={noteid} />
                  </div> */}
                  <div>
                    <DropdownMenu
                      open={isDropdownOpen}
                      onOpenChange={setIsDropdownOpen}
                    >
                      <DropdownMenuTrigger asChild>
                        <Button
                          id="chat-with-notes-button-modal"
                          variant="secondary"
                          className={cn(
                            `my-[10px] rounded-lg bg-button-new-chat py-1.5 text-sm font-medium text-white hover:text-white focus:outline-none focus:ring-0 focus-visible:ring-transparent`,
                            theme === 'dark'
                              ? 'hover:bg-primary-500/80'
                              : 'hover:bg-[#01010B]/75',
                          )}
                        >
                          <p>Add Reference</p>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        className="border-none bg-popup-menu p-2 shadow-inputFieldFocused"
                      >
                        <DropdownMenuGroup>
                          <DropdownMenuItem
                            data-testid="my-files-button-projects"
                            id="my-files-button-projects"
                            onClick={() => {
                              setAddMyFilesModalOpen(true);
                            }}
                            className="cursor-pointer gap-2"
                          >
                            <Icon.Folder2 className="size-5" />
                            {/* {homeLang.searchBar.myFilesLabel} */}
                            <span>My Files</span>
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              )}

              {/* Note tags */}
              {/* <ActiveNoteTags
              newTitle={NewTitle}
              currentContent={currentContent}
            /> */}
            </div>

            {/* Note content and image */}
            <div className="flex items-center justify-center">
              {/* If Image Exists */}
              {selectedNote?.images && selectedNote?.images?.length !== 0 && (
                <div className="flex w-full justify-center rounded-md">
                  <img
                    src={
                      // selectedNote?.images[0]
                      getImageUrl(
                        `${selectedNote?.images[0]}`,
                        salinaToken.access_token,
                      )
                    }
                    alt="img"
                    className="w-full max-w-[600px] rounded-md object-contain"
                  />
                </div>
              )}

              {/* All text functionality for content is handled by BlockNoteContent */}
            </div>
            <div className="flex w-full justify-center">
              <div className="ml-[25px] w-full max-w-[700px] font-medium">
                {contentArray !== null && (
                  <BlockNoteContent
                    key={selectedNote?.content}
                    contentArray={contentArray}
                    selectedNoteContent={`${selectedNote?.content} ${makewithairoute || isInSentenceRoute ? content || '' : ''}`}
                    setEditedContentArray={setEditedContentArray}
                    editedContentArray={editedContentArray}
                    handleSave={handleSave}
                    pathname={pathname}
                    handleContentChange={handleContentChange}
                    selectedNoteTitle={NewTitle}
                  />
                )}
                {!contentArray && (
                  <div
                    className="flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-md border p-2 text-[14px]"
                    onClick={() => handleCreateNewContent(1)}
                  >
                    <IoMdAdd />
                    <p> Create New Content</p>
                  </div>
                )}
              </div>
            </div>
            <div className="flex w-full justify-center">
              <div className="w-full max-w-[700px] pl-6">
                <SingleAttachmentCard fileObjects={selectedNote.file_objects} />
              </div>
            </div>
          </>
        )}
      </motion.div>
      <Dialog
        open={addMyFilesModalOpen}
        onOpenChange={(open) => {
          setAddMyFilesModalOpen(open);
        }}
      >
        <DialogContent className="max-h-[90vh] max-w-6xl border-none px-0 pb-0">
          <AddMyFilesModal
            noteId={noteid}
            selectedFileObjects={selectedNote.file_objects}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ActiveNoteCard;
