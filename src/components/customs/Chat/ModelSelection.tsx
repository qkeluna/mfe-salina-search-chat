/* eslint-disable no-underscore-dangle */
/* eslint-disable @typescript-eslint/no-use-before-define */
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getImageUrl } from '@/lib/helpers/getFqdn';
import { ChatModel } from '@/lib/typings/IBebotChatroom';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { AiFillThunderbolt } from 'react-icons/ai';
import { TooltipWrapper } from '../Wrappers';

const ModelSelection = () => {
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
        side="top"
        content="Select Model"
        // disableTooltip={!isInDocumentTranslateAI}
      >
        <SelectTrigger
          hasChevron={false} // remove pointer events when selection is needed
          id="select-model-chat"
          className="w-fit h-8 px-1 bg-input-and-foreground-main border-none focus:ring-0 shadow-none text-xs leading-[1.6] text-text-paragraph hover:bg-hover-button-chat"
          disabled={!!generateImage}
        >
          <SelectValue />
        </SelectTrigger>
      </TooltipWrapper>

      <SelectContent id="select-model-content-chat" className="">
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
  const { salinaToken } = useAuthStore();

  const modelIcon = item.provider_image_url
    ? getImageUrl(item.provider_image_url, salinaToken.access_token || '')
    : null;

  return (
    <SelectItem
      className="cursor-pointer"
      id={`homeroute-model-${item.name}`}
      value={item.model}
      key={item.model}
    >
      <div className="flex items-center gap-2">
        <span className="rounded-full bg-single-folder group-hover:bg-hover-card-main flex items-center justify-center">
          {modelIcon ? (
            <img src={modelIcon} alt={item.name} className="size-5" />
          ) : (
            <AiFillThunderbolt className="text-primary-500 size-full" />
          )}
        </span>

        <span className="mr-1">{item.name}</span>
      </div>
    </SelectItem>
  );
};
