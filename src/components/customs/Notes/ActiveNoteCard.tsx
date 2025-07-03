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
import { useNotes } from '@/dataServices/salina/getNotes';
import { getImageUrl } from '@/lib/helpers/getFqdn';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { motion, useElementScroll } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IoMdAdd, IoMdClose } from 'react-icons/io';
import { useMutation, useQueryClient } from 'react-query';
import { useLocation, useNavigate } from 'react-router-dom';
// import ActiveNoteTags from './ActiveNoteTags';
import debounce from 'lodash/debounce';
import ActiveNoteCardSkeleton from '../Skeletons/ActiveNoteCardSkeleton';
import BlockNoteContent from './BlockNoteContent';
import ChatwithNotesModal from './ChatWithNotesModal';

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
  const makewithairoute = pathname.includes('makewithai');
  const chatroute = pathname.includes('chat');
  const isInSentenceRoute = pathname.includes('sentence');
  const isInDocument = pathname.includes('document');

  const navigate = useNavigate();
  const isInNotesRoute = pathname.includes('notes');
  // eslint-disable-next-line no-useless-escape
  const regex = /[^\*]+/g;
  const lastSavedTitleRef = useRef<string>('');
  const lastMouseMoveRef = useRef<number>(0);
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

  // Debounced save function
  const debouncedSave = debounce((title: string, content: string) => {
    if (!isProcessing && hasChanges()) {
      handleSave(title, content);
    }
  }, MOUSE_MOVE_DEBOUNCE);

  const handleMouseMove = () => {
    const now = Date.now();
    // Only trigger if enough time has passed since last mouse move
    if (now - lastMouseMoveRef.current >= MOUSE_MOVE_DEBOUNCE) {
      lastMouseMoveRef.current = now;
      debouncedSave(NewTitle, currentContent);
    }
  };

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

  // useEffect(() => {
  //   if (textareaRef) {
  //     if (textareaRef.current) {
  //       textareaRef.current.style.height = '0px';
  //       const { scrollHeight } = textareaRef.current;
  //       textareaRef.current.style.height = `${scrollHeight}px`;
  //       textareaRef.current.style.resize = 'none';
  //     }
  //   }
  // }, [NewTitle]);

  useEffect(() => {
    if (selectedNote) {
      setNewTitle(selectedNote.title);
      setCurrentContent(selectedNote.content || '');
      setContentArray(selectedNote.content?.match(regex));
      lastSavedTitleRef.current = selectedNote.title;
    }
  }, [selectedNote]);

  return (
    <motion.div
      ref={ref}
      layoutScroll
      onPan={handlePan}
      className={cn(
        'w-full pr-4 py-4 h-full  flex flex-col overflow-y-scroll scrollbar bg-input-and-foreground-main',
        (makewithairoute || isInDocument) && 'px-2 py-2 bg-background-main',
        chatroute && 'bg-background-main',
      )}
      onMouseMove={handleMouseMove}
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
              'font-semibold text-[32px] flex items-center flex-col gap-4 pl-[10px] pr-[10px] ',
              makewithairoute && 'p-0',
            )}
          >
            <textarea
              id="query-area-note-card"
              ref={textareaRef}
              className={`break-words ${
                !isEdit && ''
              } w-full max-w-[600px] min-h-24 h-full cursor-text scrollbar outline-none resize-none bg-transparent`}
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
              <div
                className={
                  chatroute
                    ? 'w-full flex items-left max-w-[600px]'
                    : 'w-[600px]'
                }
              >
                <ChatwithNotesModal notedIdProp={noteid} />
              </div>
            )}

            {/* Note tags */}
            {/* <ActiveNoteTags
              newTitle={NewTitle}
              currentContent={currentContent}
            /> */}
          </div>

          {/* Note content and image */}
          <div className="flex items-center justify-center mt-4 mb-4">
            {/* If Image Exists */}
            {selectedNote?.images && selectedNote?.images?.length !== 0 && (
              <div className="rounded-md w-full flex justify-center">
                <img
                  src={
                    // selectedNote?.images[0]
                    getImageUrl(
                      `${selectedNote?.images[0]}`,
                      salinaToken.access_token,
                    )
                  }
                  alt="img"
                  className="rounded-md object-contain w-full max-w-[600px]"
                />
              </div>
            )}

            {/* All text functionality for content is handled by BlockNoteContent */}
          </div>
          <div className="flex w-full justify-center">
            <div className="font-[500] w-full max-w-[700px]">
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
                  className="w-full min-h-[50px]  rounded-md text-[14px] p-2 gap-2 border-2 flex items-center justify-center cursor-pointer"
                  onClick={() => handleCreateNewContent(1)}
                >
                  <IoMdAdd />
                  <p> Create New Content</p>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default ActiveNoteCard;
