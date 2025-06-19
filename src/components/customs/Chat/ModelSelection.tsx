/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-use-before-define */
import Deepseek from '@/assets/icons/Deepseek';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChatModel } from '@/lib/typings/IBebotChatroom';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { AiFillThunderbolt } from 'react-icons/ai';
import { useLocation } from 'react-router-dom';
import { TooltipWrapper } from '../Wrappers';

const ModelSelection = () => {
  const { pathname } = useLocation();

  const isInDocumentTranslateAI =
    pathname.includes(MAIN_ROUTES.DOCUMENT.TRANSLATE) ||
    pathname.includes(MAIN_ROUTES.DOCUMENT.MAKE_WITH_AI);

  const {
    generateImage,
    selectedModel,
    setSelectedModel,
    selectedModelObject,
    setSelectedModelObject,
  } = useMainStore([
    'generateImage',
    'selectedModel',
    'setSelectedModel',
    'selectedModelObject',
    'setSelectedModelObject',
  ]);

  const { chatModels } = useChatroomStore();

  return (
    <Select
      value={selectedModel}
      defaultValue={chatModels?.[0]?.model}
      onValueChange={(value) => {
        setSelectedModel(value);
        setSelectedModelObject(
          chatModels?.find((item) => item.model === value),
        );
      }}
    >
      <TooltipWrapper
        side="bottom"
        content={
          isInDocumentTranslateAI
            ? selectedModelObject?.name || 'Select Model'
            : ''
        }
        disableTooltip={!isInDocumentTranslateAI}
      >
        <SelectTrigger
          hasChevron={false} // remove pointer events when selection is needed
          id="select-model-home"
          className="w-fit h-8 bg-card-main border-stroke-main focus:stroke-main text-text-paragraph hover:bg-hover-main pointer-events-none" // remove pointer events when selection is needed
          disabled={!!generateImage}
        >
          <SelectValue />
        </SelectTrigger>
      </TooltipWrapper>

      <SelectContent className="">
        <SelectGroup className="group">
          <SelectLabel>
            {selectedModelObject?.name || 'Select Model'}
          </SelectLabel>
          {chatModels?.map((item) => {
            return <ModelItem key={item._id} item={item} />;
          })}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
};

export default ModelSelection;

export const ModelItem = ({ item }: { item: ChatModel }) => {
  const notificationTypeMap: Record<string, { icon: JSX.Element }> = {
    'anthropic/claude-3-5-sonnet-20240620': {
      icon: (
        <img
          src="https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.anthropic.com&size=128"
          alt="sonnet"
          height={12}
          width={12}
        />
      ),
    },
    'gpt-4o': {
      icon: <AiFillThunderbolt className="text-primary-500 size-full" />,
    },
    'gpt-4.1': {
      icon: <AiFillThunderbolt className="text-primary-500 size-full" />,
    },
    'anthropic/claude-sonnet-4-20250514': {
      icon: (
        <img
          src="https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.anthropic.com&size=128"
          alt="sonnet"
          height={12}
          width={12}
        />
      ),
    },
    'deepseek-chat': {
      icon: <Deepseek className="size-3" />,
    },
  };

  const modelIcon = notificationTypeMap[item.model]?.icon ?? (
    <AiFillThunderbolt className="text-primary-500 size-full" />
  );

  return (
    <SelectItem
      className="cursor-pointer"
      id={`homeroute-model-${item.name}`}
      value={item.model}
      key={item.model}
    >
      <div className="flex items-center">
        <span className="size-5 p-1 rounded-full bg-single-folder group-hover:bg-hover-card-main mr-4 flex items-center justify-center">
          {modelIcon}
        </span>
        <span className="mr-1">{item.name}</span>
      </div>
    </SelectItem>
  );
};
