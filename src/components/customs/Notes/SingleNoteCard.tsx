/**
 * SingleNoteCard component displays a single note with options to edit, delete, or move it.
 * It handles navigation and state updates based on user interactions.
 *
 * @component
 * @param {Object} props - Component properties.
 * @param {any} props.item - The note item to be displayed.
 * @param {Function} props.toggle - Function to toggle the note's active state.
 * @param {Function} props.refetch - Function to refetch notes after an action.
 * @returns {JSX.Element} The rendered component.
 */
/* eslint-disable react/button-has-type */
/* eslint-disable react/self-closing-comp */
/* eslint-disable react/no-danger */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useNotes } from '@/dataServices/salina/getNotes';
import { getImageUrl } from '@/lib/helpers/getFqdn';
import { toastLang } from '@/lib/lang/toastLang';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { useMutation } from 'react-query';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import MoveToFolderModal from '../MyFiles/MoveToFolderModal';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

/* eslint-disable jsx-a11y/click-events-have-key-events */
const SingleNoteCard = ({ item, toggle, refetch }: any) => {
  const { setIsNotesClicked, setActiveNoteId } = transcribeStore([
    'setIsNotesClicked',
    'setActiveNoteId',
  ]);
  const { salinaToken } = useAuthStore();
  const { setSelectedNote, setSelectedNoteToMove, selectedNote } =
    useNotesStore();
  const { pathname } = useLocation();
  const makewithairoute =
    pathname.includes('makewithai') || pathname.includes('chat');
  const documentroute = pathname.includes('document');
  const isInSentenceRoute = pathname.includes('sentence');
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { folderIdPath, noteId } = useParams();
  const [isHover, setIsHover] = useState(false);
  const navigate = useNavigate();

  /**
   * Handles the selection of a note and navigates to the note's detail page.
   */
  const handleSelected = () => {
    setSelectedNote(item);
    if (makewithairoute || documentroute || isInSentenceRoute) {
      setIsNotesClicked(true);
      setActiveNoteId(item?._id);
    } else {
      if (folderIdPath) {
        navigate(`/notes/folders/${folderIdPath}/${item?._id}`);
      } else {
        navigate(`/notes/${item?._id}`);
      }
      toggle(true);
    }
  };

  // For delete
  const { deleteNote } = useNotes();
  const { mutateAsync: deleteNoteMutation } = useMutation(deleteNote);

  const [isDeletingNote, setisDeletingNote] = useState<boolean>(false);

  /**
   * Handles the deletion of a note.
   * @param {string} id - The ID of the note to be deleted.
   */
  const handleDeleteNote = (id: string) => {
    setisDeletingNote(true);
    deleteNoteMutation(id, {
      onSuccess: () => {
        refetch();
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'Note deleted successfully',
        });
      },
      onError: (error) => {
        setisDeletingNote(false);
        // eslint-disable-next-line no-console
        console.error(error);
      },
    });
  };

  if (!item) {
    return null;
  }

  const title = item?.title?.split('***')[0] || 'Untitled Note'; // Handle empty or missing title
  const content =
    item?.content?.split('***').join("</p><p style='padding-top: 0px'>") || '';

  return (
    <div
      className={`hover:cursor-pointer group/parent hover:shadow-lg hover:bg-hover-card duration-300 ${
        selectedNote?._id === item._id &&
        !makewithairoute &&
        !documentroute &&
        noteId
          ? 'bg-hover-card shadow-shadow-main/15'
          : 'bg-card-main'
      } rounded-md `}
      key={item._id}
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
    >
      <div
        className="flex  justify-between rounded-t-md  border border-stroke-card w-full h-[100px]  p-2 overflow-hidden gap-[10px]"
        onClick={() => {
          if (makewithairoute || documentroute || isInSentenceRoute) {
            setIsNotesClicked(true);
            setActiveNoteId(item?._id);
          } else {
            handleSelected();
          }
        }}
      >
        <div
          className={`${item?.images?.length !== 0 ? 'max-w-[300px] ' : 'w-full'}`}
        >
          <p
            className="font-semibold break-all line-clamp-1  text-start text-[16px]
             "
            title={title}
            dangerouslySetInnerHTML={{
              __html: title,
            }}
          />
          <span
            className="text-[12px] text-left overflow-y-hidden line-clamp-3 break-words"
            dangerouslySetInnerHTML={{
              __html: content,
            }}
          ></span>
        </div>

        {item?.images?.length !== 0 && (
          <div className="flex items-center justify-center rounded-md border border-stroke-card min-w-[100px]">
            <img
              // src={item?.images[0]}
              src={getImageUrl(`${item?.images[0]}`, salinaToken.access_token)}
              alt=""
              className="w-full h-20 rounded-md object-cover"
            />
          </div>
        )}
      </div>
      <div className="rounded-b-md flex items-center justify-between border-b border-x border-stroke-card min-h-[33px] p-2 bg-background-main">
        <div className="flex items-center gap-2">
          {item?.article_url === '' ? (
            <Icon.SalinaFavicon className="w-5 h-5 rounded-full text-[#939393] group-hover/parent:text-accent-main" />
          ) : (
            <img
              className="w-5 h-5 rounded-full"
              src={getImageUrl(
                // `https://www.google.com/s2/favicons?domain=${item?.website?.url}`,
                `https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://${item?.website?.url}`,
                salinaToken.access_token,
              )}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.src =
                  'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://undefined&size=16';
              }}
              alt="salina_logo"
            />
          )}

          <a
            className="text-sm font-normal"
            href={item?.article_url}
            target="_blank"
            rel="noreferrer"
          >
            {item?.website?.url}
          </a>
        </div>

        <div
          className="flex"
          onMouseEnter={() => setIsHover(true)}
          onMouseLeave={() => setIsHover(false)}
        >
          <p
            className={`text-xxs font-semibold ${isHover && !noteId ? 'hidden' : ''}`}
          >
            {format(
              new Date(item?.date_created).setHours(
                new Date(item?.date_created).getHours() + 8,
              ) || new Date(),
              'MMMM d yyyy',
            )}
          </p>
          <div
            className={`flex gap-3  items-center ${isHover && !noteId ? '' : 'hidden'}`}
          >
            {/* <TooltipWrapper side="bottom" content="Tags">
              <div
                className="cursor-pointer hover:bg-hover-main p-[2px] rounded-md"
                onClick={() => {
                  if (!isDeletingNote) {
                    if (makewithairoute || documentroute) {
                      setIsNotesClicked(true);
                      setActiveNoteId(item?._id);
                    } else {
                      handleSelected();
                    }
                  }
                }}
              >
                <Icon.Tags className="w-4 h-4 text-icon-main" />
              </div>
            </TooltipWrapper> */}

            <TooltipWrapper side="bottom" content="Edit">
              <div
                className="cursor-pointer hover:bg-hover-main p-[2px] rounded-md"
                onClick={() => {
                  if (!isDeletingNote) {
                    if (makewithairoute || documentroute) {
                      setIsNotesClicked(true);
                      setActiveNoteId(item?._id);
                    } else {
                      handleSelected();
                    }
                  }
                }}
              >
                <Icon.PencilOutlined className="w-4 h-4 text-icon-main" />
              </div>
            </TooltipWrapper>

            <TooltipWrapper side="bottom" content="Move to Folder">
              <div
                className="cursor-pointer hover:bg-hover-main p-[2px] rounded-md"
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isDeletingNote) {
                    setSelectedNoteToMove(item?._id);
                    setModalConfig({
                      modalOpen: true,
                      modalChildren: (
                        <MoveToFolderModal
                          folderType="notes"
                          folderIdPath={folderIdPath}
                          refetch={refetch}
                        />
                      ),
                      modalClass: 'w-[40rem] pt-4 px-6 pb-8',
                    });
                  }
                }}
              >
                <Icon.Move className="w-4 h-4 text-icon-main" />
              </div>
            </TooltipWrapper>

            <TooltipWrapper side="bottom" content="Delete">
              <Button
                variant="ghost"
                id="delete-button-singlenote"
                disabled={isDeletingNote}
                onClick={() => handleDeleteNote(item?._id)}
                className="cursor-pointer hover:bg-hover-main rounded-md p-[2px] h-fit"
              >
                {isDeletingNote ? (
                  <motion.div
                    animate={{
                      rotate: -360,
                    }}
                    transition={{
                      duration: 1,
                      repeat: Infinity,
                    }}
                  >
                    <AiOutlineLoading3Quarters className="w-4 h-4 text-icon-main" />
                  </motion.div>
                ) : (
                  <Icon.DeleteOutlined className="w-4 h-4 text-icon-main" />
                )}
              </Button>
            </TooltipWrapper>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SingleNoteCard;
