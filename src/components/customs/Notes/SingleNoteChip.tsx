/* eslint-disable react/self-closing-comp */
/* eslint-disable react/no-danger */
/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */

// import { Avatar } from '@/components/ui/avatar';
import { ContextMenuItem } from '@/components/ui/context-menu';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { videoPlayerStore } from '@/zustand/stores/videoPlayerStore';
/* eslint-disable jsx-a11y/click-events-have-key-events */
const SingleNoteChip = ({
  item,
  contents,
  isContextMenu,
  isTranslate,
  // toggle,
}: {
  item: any;
  contents: any;
  // toggle: any;
  isContextMenu?: boolean;
  isTranslate?: boolean;
}) => {
  const {
    setIsNotesClicked,
    setActiveNoteId,
    setShowNotes,
    setShowChatroom,
    setShowTranscriptWithCC,
  } = transcribeStore([
    'setIsNotesClicked',
    'setActiveNoteId',
    'setShowNotes',
    'setShowChatroom',
    'setShowTranscriptWithCC',
  ]);
  const { setShowVideo } = videoPlayerStore(['setShowVideo']);
  const { setContent } = useMakeWithAiStore();

  //   const { folderIdPath } = useParams();
  //   const navigate = useNavigate();
  // console.log(item);
  //   const handleSelected = () => {
  //     setSelectedNote(item);
  //     if (folderIdPath) {
  //       navigate(`/notes/folders/${folderIdPath}/${item?._id}`);
  //     } else {
  //       navigate(`/notes/${item?._id}`);
  //     }
  //     toggle(true);
  //   };

  if (!item) {
    return null;
  }

  const title = item?.title?.split('***')[0] || 'Untitled Note'; // Handle empty or missing title
  const content =
    item?.content?.split('***').join("</p><p style='padding-top: 0px'>") || '';

  if (isContextMenu) {
    return (
      <ContextMenuItem
        id="note-chip-item-context"
        className="relative w-full rounded-md p-0 duration-300 hover:cursor-pointer hover:bg-card-hover"
      >
        <div className="" key={item._id}>
          <div
            className="flex px-2 py-1"
            onClick={() => {
              setIsNotesClicked(true);
              setActiveNoteId(item?._id);
              setShowNotes(true);
              setShowChatroom(false);
              setShowTranscriptWithCC(false);
              setShowVideo(false);
              setContent(contents);
            }}
          >
            <div className="w-full">
              <p
                className="line-clamp-1 break-words text-start text-xs font-semibold"
                title={title}
                dangerouslySetInnerHTML={{
                  __html: title,
                }}
              />
              <span
                className="line-clamp-1 overflow-y-hidden break-words text-left text-xxs text-textPrimary-400"
                dangerouslySetInnerHTML={{
                  __html: content,
                }}
              ></span>
            </div>
          </div>
        </div>
      </ContextMenuItem>
    );
  }

  if (isTranslate) {
    return (
      <div
        id="note-chip-item-context"
        className="relative w-full rounded-md p-0 duration-300 hover:cursor-pointer hover:bg-card-hover"
      >
        <div className="" key={item._id}>
          <div
            className="flex px-2 py-1"
            onClick={() => {
              setIsNotesClicked(true);
              setActiveNoteId(item?._id);
              setShowNotes(true);
              setShowChatroom(false);
              setShowTranscriptWithCC(false);
              setShowVideo(false);
              setContent(contents);
            }}
          >
            <div className="w-full">
              <p
                className="line-clamp-1 break-words text-start text-xs font-semibold"
                title={title}
                dangerouslySetInnerHTML={{
                  __html: title,
                }}
              />
              <span
                className="line-clamp-1 overflow-y-hidden break-words text-left text-xxs text-textPrimary-400"
                dangerouslySetInnerHTML={{
                  __html: content,
                }}
              ></span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <DropdownMenuItem
      id="note-chip-item"
      className="relative w-full overflow-hidden rounded-md p-0 duration-300 hover:cursor-pointer hover:bg-card-hover"
    >
      <div key={item._id}>
        <div
          className="flex px-2 py-1"
          onClick={() => {
            setIsNotesClicked(true);
            setActiveNoteId(item?._id);
            setShowNotes(true);
            setShowChatroom(false);
            setShowTranscriptWithCC(false);
            setShowVideo(false);
            setContent(contents);
          }}
        >
          <div className="w-full">
            <p
              className="line-clamp-1 break-words text-start text-xs font-semibold"
              title={title}
              dangerouslySetInnerHTML={{
                __html: title,
              }}
            />
            <span
              className="line-clamp-1 overflow-y-hidden break-words text-left text-xxs text-textPrimary-400"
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
            ></span>
          </div>
        </div>
      </div>
    </DropdownMenuItem>
  );
};

export default SingleNoteChip;
