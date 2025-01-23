/* eslint-disable no-underscore-dangle */
import Icon from '@/assets/icons/Icon';
import { transcriptionTabs } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
// import { transcribeStore } from '@/zustand/stores/transcribeStore';
import { useChatWithVideo } from '@/zustand/stores/chatWithVideo';
import { useLocation, useNavigate } from 'react-router-dom';
import BodyText from '../Typography/BodyText';
import { Flex } from '../Wrappers';

interface Props {
  action: string;
  index: number;
  disabled: boolean;
  styleIfNotChatHistory: string;
  processId: string;
  type: string;
}

const Action = ({
  action,
  index,
  styleIfNotChatHistory,
  disabled,
  processId,
  type,
}: Props) => {
  const location = useLocation();
  const { pathname } = location;
  const { videoProcessId } = useChatWithVideo();
  const isOnTranscription =
    pathname.includes('transcription') && index < 2 ? 'hidden' : '';
  const isOnLearn = pathname.includes('learn') && index > 1 ? 'hidden' : '';
  const navigate = useNavigate();
  // const [searchParams] = useSearchParams();
  // const processId = searchParams.get('processId');
  // const { setActiveTab } = transcribeStore();
  // const type = searchParams.get('type');
  // const fileId = searchParams.get('fileId');
  // const roomId = searchParams.get('roomId');
  const { currentRoomId } = useChatroomStore();
  const { currentFileId } = useFileStore();

  const params = `processId=${
    processId || videoProcessId
  }&fileId=${currentFileId}&roomId=${currentRoomId}&type=${type}`;

  const navTranscription = (navTo: string) => {
    // setActiveTab(navTo);
    // window.location.href = `/transcription?${params}`;

    if (navTo === transcriptionTabs.CLOSECAPTION) {
      window.location.href = `/transcriptions/closecaption?${params}`;
      // navigate(`/transcriptions/closecaption?${params}`, {
      //   state: {
      //     prevPath: `/chat?rid=${currentRoomId}`,
      //     prevPathName: pathname,
      //   },
      // });
    } else {
      window.location.href = `/transcriptions/transcription?${params}`;
      // navigate(`/transcriptions/transcription?${params}`, {
      //   state: {
      //     prevPath: `/chat?rid=${currentRoomId}`,
      //     prevPathName: pathname,
      //   },
      // });
    }
  };

  const navigateTo = () => {
    switch (index) {
      case 0:
        return navTranscription(transcriptionTabs.TRANSCRIPT);

      case 1:
        return navTranscription(transcriptionTabs.CLOSECAPTION);
      case 2:
        return navigate(`/transcriptions/learn/chapter?${params}`);
      case 3:
        return navigate(`/transcriptions/learn/summary?${params}`);
      default:
        return navigate('/');
    }
  };

  // * IF ITS ON TRANSCRIPTION PAGE, THE FIRST AND SECOND ACTION WILL BE HIDDEN

  return (
    <Flex
      onClick={navigateTo}
      variant="betweenCentered"
      className={cn(
        `${styleIfNotChatHistory} rounded-md w-full gap-2 p-4 bg-background-translated shadow-sm hover:bg-background-home-agents group cursor-pointer ${isOnTranscription} ${isOnLearn} ${
          disabled && 'pointer-events-none opacity-50'
        }`,
      )}
    >
      <BodyText level={5} className="font-semibold w-5/6 text-text-paragraph">
        {action}
      </BodyText>
      <div className="w-5">
        <Icon.Send className="w-4 h-4 invisible group-hover:visible text-icon-main" />
      </div>
    </Flex>
  );
};

export default Action;
