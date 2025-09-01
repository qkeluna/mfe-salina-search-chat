import Icon from '@/assets/icons/Icon';
import { Progress } from '@/components/ui/progress';
import { IVid } from '@/lib/typings/ILinkUpload';
import { cn } from '@/lib/utils';
import BodyText from '../Typography/BodyText';
import Flex from '../Wrappers/Flex';

interface Props {
  vidInfo: IVid;
  remove: (id: number) => void;
  isLoading?: boolean;
  isUploadingFile?: boolean;
  progress?: number;
  isModal?: boolean;
}

const SelectedVideo = ({
  vidInfo,
  remove,
  isLoading,
  isUploadingFile,
  progress,
  isModal,
}: Props) => {
  return (
    <div className="relative mb-2 w-full rounded-md border border-stroke-card bg-background-main p-4 text-text-paragraph">
      <Flex variant="betweenCentered" className="items-start gap-2">
        <div className="w-11/12">
          <a
            href={vidInfo.blobLink}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('group', !vidInfo.blobLink && 'pointer-events-none')}
          >
            <BodyText
              level={4}
              className="w-full truncate font-bold group-hover:underline"
            >
              {/* {ellipseText(vidInfo.title, 35)} */}
              {vidInfo.title}
            </BodyText>
          </a>
          <BodyText level={5}>{vidInfo.duration}</BodyText>
        </div>
        <Icon.CircledClose
          className={cn(
            'w-4 cursor-pointer fill-text-paragraph transition-colors duration-300 hover:fill-red-400',
            (isLoading || isUploadingFile) && 'pointer-events-none opacity-50',
          )}
          onClick={() => remove(vidInfo.id)}
        />
      </Flex>
      {isModal && (
        <div className="flex items-center justify-between gap-2 text-text-paragraph">
          <Progress value={progress || 0} color="pink" indicatorColor="black" />
          <span>{progress || 0}%</span>
        </div>
      )}
    </div>
  );
};

export default SelectedVideo;
