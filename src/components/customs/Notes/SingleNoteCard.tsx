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
import { cn } from '@/lib/utils';
// import { useTheme } from '@/providers/ThemeProvider';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { useMutation } from 'react-query';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import MoveToFolderModal from '../MyFiles/MoveToFolderModal';
import CardHoverWrapper from '../Wrappers/CardHoverWrapper';
import TooltipWrapper from '../Wrappers/TooltipWrapper';

/* eslint-disable jsx-a11y/click-events-have-key-events */
const SingleNoteCard = ({ item, toggle, refetch }: any) => {
  const { setIsNotesClicked, setActiveNoteId } = transcribeStore([
    'setIsNotesClicked',
    'setActiveNoteId',
  ]);
  const { salinaToken } = useAuthStore();
  const {
    setSelectedNote,
    setSelectedNoteToMove,
    selectedNote,
    setSelectedNotesForProject,
    selectedNotesForProject,
  } = useNotesStore();
  const { openNotesModal } = useProjectStore(['openNotesModal']);
  const { pathname } = useLocation();
  const makewithairoute =
    pathname.includes(MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA) ||
    pathname.includes(MAIN_ROUTES.CHAT);
  const documentroute = pathname.includes(MAIN_ROUTES.DOCUMENT.VIEW);
  const isInProjectRoute = pathname.includes(MAIN_ROUTES.PROJECTS.DASHBOARD);
  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { folderIdPath, noteId } = useParams();
  const [isHover, setIsHover] = useState(false);
  const navigate = useNavigate();

  // const { theme } = useTheme();

  /**
   * Handles the selection of a note and navigates to the note's detail page.
   */
  const handleSelected = () => {
    setSelectedNote(item);
    if (makewithairoute || documentroute) {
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
        console.warn(error);
      },
    });
  };

  if (!item) {
    return null;
  }

  const title = item?.title?.split('***')[0] || 'Untitled Note'; // Handle empty or missing title
  // const content =
  //   item?.content?.split('***').join("</p><p style='padding-top: 0px'>") || '';

  return (
    <CardHoverWrapper
      className={cn(
        'group/parent rounded-md hover:cursor-pointer hover:bg-hover-collection-card',
        selectedNote?._id === item._id &&
          !makewithairoute &&
          !documentroute &&
          noteId
          ? 'bg-hover-card shadow-shadow-main/15'
          : 'bg-card-main',
        selectedNotesForProject.includes(item) &&
          'border border-primary-500 bg-hover-collection-card',
      )}
      key={item._id}
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
    >
      <div
        className={cn(
          'flex h-[100px] w-full justify-between gap-[10px] overflow-hidden rounded-t-md p-4',
        )}
        onClick={() => {
          if (makewithairoute || documentroute) {
            setIsNotesClicked(true);
            setActiveNoteId(item?._id);
          } else if (isInProjectRoute) {
            if (selectedNotesForProject.includes(item)) {
              setSelectedNotesForProject(
                selectedNotesForProject.filter((note) => note._id !== item._id),
              );
            } else {
              setSelectedNotesForProject([...selectedNotesForProject, item]);
            }
          } else {
            handleSelected();
          }
        }}
      >
        <div
          className={`${item?.images?.length !== 0 ? 'max-w-[300px]' : 'w-full'}`}
        >
          <p
            className="mb-1 line-clamp-1 break-all text-start text-[16px] font-semibold"
            title={title}
            dangerouslySetInnerHTML={{
              __html: title,
            }}
          />
          <p
            className="line-clamp-3 w-full max-w-[300px] overflow-y-hidden break-words text-left text-xs"
            dangerouslySetInnerHTML={{
              __html: (() => {
                try {
                  const blocks = JSON.parse(item.content);
                  return blocks
                    .map((block: any) => {
                      if (block.type === 'table' && block.content) {
                        // Handle table with rows property
                        if (block.content.rows) {
                          return block.content.rows
                            .map((row: any) =>
                              row.cells
                                .map((cell: any) =>
                                  Array.isArray(cell.content)
                                    ? cell.content
                                        .map((c: any) => c.text || '')
                                        .join('')
                                    : cell.content || '',
                                )
                                .join(' | '),
                            )
                            .join(' • ');
                        }
                        // Fallback for old table format
                        return block.content
                          .map((row: any) =>
                            Array.isArray(row)
                              ? row
                                  .map((cell: any) =>
                                    Array.isArray(cell?.content)
                                      ? cell.content
                                          .map((c: any) => c.text || '')
                                          .join('')
                                      : cell?.content || '',
                                  )
                                  .join(' | ')
                              : '',
                          )
                          .filter(Boolean)
                          .join(' • ');
                      }
                      if (block.content) {
                        if (typeof block.content === 'string')
                          return block.content;
                        if (Array.isArray(block.content)) {
                          return block.content
                            .map((c: any) => c.text || '')
                            .join('');
                        }
                      }
                      return '';
                    })
                    .filter(Boolean)
                    .join(' ');
                } catch (error) {
                  return item.content
                    ?.split('***')
                    .join("</p><p style='padding-top: 15px'>");
                }
              })(),
            }}
          ></p>
        </div>

        {item?.images?.length !== 0 && (
          <div className="flex min-w-[100px] items-center justify-center rounded-md">
            <img
              // src={item?.images[0]}
              src={getImageUrl(`${item?.images[0]}`, salinaToken.access_token)}
              alt="Article"
              className="h-20 w-full rounded-md object-cover"
            />
          </div>
        )}
      </div>

      <div
        className={cn(
          'flex min-h-[33px] items-center justify-between rounded-b-md bg-card-main p-2 px-4',
          // theme === 'light' && 'bg-[#FBFAF9]',
          selectedNotesForProject.includes(item) && 'bg-hover-collection-card',
          // selectedNotesForProject.includes(item) &&
          //   theme !== 'light' &&
          //   'bg-hover-main',
        )}
      >
        <div className="flex items-center gap-2">
          {item?.article_url === '' ? (
            <Icon.SalinaFavicon className="h-5 w-5 rounded-full text-[#939393] group-hover/parent:text-accent-main" />
          ) : (
            <img
              className="h-5 w-5 rounded-full"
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
            className={`text-xxs font-medium ${isHover && !noteId && !openNotesModal ? 'hidden' : ''}`}
          >
            {format(
              new Date(item?.date_created).setHours(
                new Date(item?.date_created).getHours() + 8,
              ) || new Date(),
              'MMMM d yyyy',
            )}
          </p>
          <div
            className={`flex items-center gap-3 ${isHover && !noteId && !openNotesModal ? '' : 'hidden'}`}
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
                className="cursor-pointer rounded-md p-[2px] hover:bg-hover-main"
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
                <Icon.PencilOutlined className="h-4 w-4 text-icon-main" />
              </div>
            </TooltipWrapper>

            <TooltipWrapper side="bottom" content="Move to Folder">
              <div
                className="cursor-pointer rounded-md p-[2px] hover:bg-hover-main"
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
                <Icon.Move className="h-4 w-4 text-icon-main" />
              </div>
            </TooltipWrapper>

            <TooltipWrapper side="bottom" content="Delete">
              <Button
                variant="ghost"
                id="delete-button-singlenote"
                disabled={isDeletingNote}
                onClick={() => handleDeleteNote(item?._id)}
                className="h-fit cursor-pointer rounded-md p-[2px] hover:bg-hover-main"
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
                    <AiOutlineLoading3Quarters className="h-4 w-4 text-icon-main" />
                  </motion.div>
                ) : (
                  <Icon.DeleteOutlined className="h-4 w-4 text-icon-main" />
                )}
              </Button>
            </TooltipWrapper>
          </div>
        </div>
      </div>
    </CardHoverWrapper>
  );
};

export default SingleNoteCard;
