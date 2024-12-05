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
import { useNotesStore } from '@/zustand/stores/notesStore';
import { motion, useElementScroll } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { IoMdAdd, IoMdClose } from 'react-icons/io';
import { useMutation } from 'react-query';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

// import { useRaisedShadow } from './use-raised-shadow';
import { cn } from '@/lib/utils';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import ActiveNoteTags from './ActiveNoteTags';
import ActiveNoteCardSkeleton from '../Skeletons/ActiveNoteCardSkeleton';

import BlockNoteContent from './BlockNoteContent';
import ChatwithNotesModal from './ChatWithNotesModal';

const ActiveNoteCard = ({ noteid, close }: any) => {
  const { selectedNote, setNotes, setSelectedNote } = useNotesStore();
  const { content, setContent } = useMakeWithAiStore();
  const [isEdit, setIsEdit] = useState(false);
  // const [isContentEdit, setIsContentEdit] = useState(false);
  const { updateNote, getNotes } = useNotes();
  const { mutateAsync: getNotesMutation, isLoading: isNotesLoading } =
    useMutation(getNotes);
  const { mutateAsync: updateNoteMutation } = useMutation(updateNote);
  const { noteId, folderIdPath } = useParams();
  const { pathname } = useLocation();
  const makewithairoute = pathname.includes('makewithai');
  const chatroute = pathname.includes('chat');
  const isInSentenceRoute = pathname.includes('sentence');
  const isInDocument = pathname.includes('document');

  const navigate = useNavigate();
  const isInNotesRoute = pathname.includes('notes');
  // const y = useMotionValue(0);
  // const boxShadow = useRaisedShadow(y);
  // const dragControls = useDragControls();
  // const [activeNote, setActiveNote] = useState<any>('');
  // eslint-disable-next-line no-useless-escape
  const regex = /[^\*]+/g;
  const lastSavedTitleRef = useRef<string>('');

  const [NewTitle, setNewTitle] = useState(selectedNote?.title);
  const [, setNewContent] = useState(selectedNote?.content);
  const parts = selectedNote?.content?.match(regex);
  const [contentArray, setContentArray] = useState(parts);
  const [, setIsLoading] = useState<boolean>(true);
  // const [draggable, setDraggable] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [editedContentArray, setEditedContentArray] = useState();
  const [isSaving, setIsSaving] = useState(false);

  const getSortTitle = () => {
    const item = sessionStorage.getItem('sort-params');
    if (item) {
      return JSON.parse(item);
    }
    return null;
  };

  const sortTitle = getSortTitle();

  // const formattedContent: string = selectedNote?.content.split('***');
  // console.log(selectedNote);
  const handleFetchAllNotes = () => {
    let payload;

    if (folderIdPath) {
      // payload.append('folder_id', folderIdPath);
      payload = {
        folder_id: folderIdPath,
        sort: sortTitle || '',
      };
    } else {
      payload = {
        sort: sortTitle || '',
      };
    }
    getNotesMutation(payload, {
      onSuccess: (res) => {
        setNotes(res.data);
      },
      onError: () => {},
    });
  };
  // console.log({ noteid });
  const handleFetchNotes = () => {
    let payload;

    if (!folderIdPath) {
      payload = { _id: noteId || noteid, sort: sortTitle || '' };
    } else {
      payload = {
        _id: noteId || noteid,
        folder_id: folderIdPath,
        sort: sortTitle || '',
      };
    }
    getNotesMutation(payload, {
      onSuccess: (res) => {
        // console.log(res.data[0]);
        // setActiveNote(res.data[0]);
        handleFetchAllNotes();
        setSelectedNote(res.data[0]);
        // console.log(res.data[0].content?.match(regex));
        setContentArray(res.data[0].content?.match(regex));
        setNewTitle(res.data[0].title);
        setNewContent(res.data[0].content);
        setIsLoading(false);

        if (isSaving) {
          setContent('');
        }
      },
      onError: () => {},
    });
  };

  useEffect(() => {
    handleFetchNotes();

    // setContentArray(parts);
  }, [noteid, noteId, sortTitle]);

  // const handleSaveEdited = (text: string, idx: number) => {
  //   const tempArray = [...contentArray];
  //   tempArray[idx] = text;
  //   setContentArray(tempArray);
  // };

  const handleCreateNewContent = (idx) => {
    if (isProcessing === false) {
      if (!contentArray) {
        setContentArray(['Empty Content 1']);
      } else {
        const newContentArray = `Empty Content ${contentArray.length + 1}`;
        // newContentArray.splice(idx + 1, `Empty Content ${idx + 1}`);
        // console.log(newContentArray);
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

  const handleSave = (text: string, type: 'title' | 'content') => {
    // console.log(text, type);
    setIsSaving(true);

    let payload;

    if (type === 'title') {
      if (text === selectedNote?.title) {
        return;
      }
      payload = { ...selectedNote, title: text };
    } else {
      if (text === selectedNote?.content) {
        return;
      }
      payload = { ...selectedNote, content: text };
    }
    setIsProcessing(true);
    updateNoteMutation(payload, {
      onSuccess: () => {
        if (type === 'title') {
          setNewTitle(text);
        } else {
          setNewContent(text);
          setTimeout(() => {
            setIsProcessing(false);
          }, 2000);
        }
        // setTimeout(() => {
        //   handleFetchNotes();
        // }, 3000);
      },
      onError: (err) => {
        if (err.response.data.server_response.includes("Note doesn't exist.")) {
          navigate('/notes');
        }
      },
    });

    setIsEdit(false);
  };

  // const handleSaveMoved = () => {};

  useEffect(() => {
    // eslint-disable-next-line prefer-template
    // const modifiedArray = contentArray?.map((str) => str + '***');
    // const finalText = modifiedArray?.join('');
    // console.log(contentArray, finalText);
    // console.log(contentArray === editedContentArray);
    // console.log(, editedContentArray);
    // if (contentArray !== modifiedArray && contentArray !== null) {
    //   handleSave(finalText, 'content');
    // }
    // if(editedContentArray !== selectedNote?.content)
  }, [editedContentArray]);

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

  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef) {
      if (textareaRef.current) {
        textareaRef.current.style.height = '0px';
        const { scrollHeight } = textareaRef.current;
        textareaRef.current.style.height = `${scrollHeight}px`;
        textareaRef.current.style.resize = 'none';
      }
    }
  }, [NewTitle]);

  return (
    <motion.div
      ref={ref}
      layoutScroll
      onPan={handlePan}
      className={cn(
        'w-full pr-4 py-4 h-full  flex flex-col overflow-y-scroll scrollbar bg-input-and-foreground-main',
        (makewithairoute || isInDocument) && 'pr-2 py-2 bg-background-main',
        chatroute && 'bg-background-main',
      )}
    >
      {isNotesLoading && !isSaving ? (
        <ActiveNoteCardSkeleton />
      ) : (
        <>
          <div className="flex flex-col items-end">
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
                // const text = e.target as HTMLDivElement;

                // if (text !== newTitle) {
                setNewTitle(e.target.value);
                // }
              }}
              onBlur={(e) => {
                const title =
                  e.target.innerHTML.length !== 0
                    ? e.target.innerHTML
                    : 'Untitled Note';
                if (title !== lastSavedTitleRef.current) {
                  handleSave(title, 'title');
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

            <ActiveNoteTags />
          </div>

          <div className="flex items-center justify-center mt-4 mb-4">
            {/* If Image Exists */}
            {selectedNote?.images && selectedNote?.images?.length !== 0 && (
              <div className="rounded-md w-full flex justify-center">
                <img
                  src={selectedNote?.images[0]}
                  alt="img"
                  className="rounded-md object-contain w-full max-w-[600px]"
                />
              </div>
            )}

            {/*  */}
          </div>
          <div className="flex w-full justify-center">
            <div className="font-[500] w-full max-w-[700px]">
              {/* <span className="text-[14px] text-left  font-bold">
            {selectedNote?.content.split('***')}
          </span> */}
              {/* <div
                contentEditable={isContentEdit}
                className={`${
                  isContentEdit ? 'px-0 ' : 'px-0 '
                } max-w-[700px] text-justify`}
                dangerouslySetInnerHTML={{
                  __html:
                    selectedNote?.content
                      ?.replace(/<div>|<\/div>/g, '')
                      .replace('***', '') || 'NO CONTENT',
                }}
                onClick={() => setIsContentEdit(true)}
                onInput={(e) => {
                  const content = e.target as HTMLDivElement;

                  setNewContent(content.innerHTML);
                }}
                onBlur={(e) => handleSave(e.target.innerHTML, 'content')}
              /> */}

              {/* {contentArray !== null && (
                <ActiveNoteContent
                  contentArray={contentArray}
                  setContentArray={setContentArray}
                  draggable={draggable}
                  setDraggable={setDraggable}
                  isContentEdit={isContentEdit}
                  handleCreateNewContent={handleCreateNewContent}
                  setIsContentEdit={setIsContentEdit}
                  handleSaveEdited={handleSaveEdited}
                />
              )} */}

              {contentArray !== null && (
                <BlockNoteContent
                  key={selectedNote?.content}
                  contentArray={contentArray}
                  selectedNoteContent={`${selectedNote?.content} ${
                    makewithairoute || isInSentenceRoute ? content || '' : ''
                  }`}
                  setEditedContentArray={setEditedContentArray}
                  editedContentArray={editedContentArray}
                  handleSave={handleSave}
                  pathname={pathname}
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
