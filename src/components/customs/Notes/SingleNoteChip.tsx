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
        className="hover:cursor-pointer p-0 hover:bg-gray-400 duration-300 w-full relative rounded-md"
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
                className="font-semibold break-words line-clamp-1 text-start text-xs"
                title={title}
                dangerouslySetInnerHTML={{
                  __html: title,
                }}
              />
              <span
                className="text-xxs text-textPrimary-400 text-left overflow-y-hidden line-clamp-1 break-words"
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
        className="hover:cursor-pointer p-0 hover:bg-gray-400 duration-300 w-full relative rounded-md"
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
                className="font-semibold break-words line-clamp-1 text-start text-xs"
                title={title}
                dangerouslySetInnerHTML={{
                  __html: title,
                }}
              />
              <span
                className="text-xxs text-textPrimary-400 text-left overflow-y-hidden line-clamp-1 break-words"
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
      className="hover:cursor-pointer p-0 hover:bg-gray-400 duration-300 w-full relative rounded-md overflow-hidden"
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
              className="font-semibold break-words line-clamp-1 text-start text-xs"
              title={title}
              dangerouslySetInnerHTML={{
                __html: title,
              }}
            />
            <span
              className="text-xxs text-textPrimary-400 text-left overflow-y-hidden line-clamp-1 break-words"
              dangerouslySetInnerHTML={{
                __html: content,
              }}
            ></span>
          </div>
        </div>
      </div>
    </DropdownMenuItem>
  );
};

export default SingleNoteChip;
