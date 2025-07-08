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
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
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
          className="text-xs font-medium h-full px-2.5 flex items-center gap-1 bg-input-and-foreground-main border-stroke-main focus:stroke-main text-text-paragraph hover:text-text-paragraph rounded-md hover:bg-hover-icon pointer-events-none" // remove pointer events when selection is needed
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
