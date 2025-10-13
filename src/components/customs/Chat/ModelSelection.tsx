/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable no-underscore-dangle */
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
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import DOMPurify from 'dompurify';
import parse, { domToReact } from 'html-react-parser';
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
          className="h-8 w-fit border-none bg-message-bar-main px-1 text-xs leading-[1.6] text-text-paragraph shadow-none hover:bg-hover-button-chat focus:ring-0"
          disabled={!!generateImage}
        >
          <SelectValue />
        </SelectTrigger>
      </TooltipWrapper>

      <SelectContent
        id="select-model-content-chat"
        className="max-h-[250px] border-none bg-home-field p-2 shadow-inputFieldFocused"
      >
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
  const { theme } = useTheme();

  const isSvgString = (url: string) => {
    return /<svg/.test(url);
  };

  return (
    <SelectItem
      className="cursor-pointer focus:bg-hover-source-option"
      id={`homeroute-model-${item.name}`}
      value={item.model}
      key={item.model}
    >
      <div className="flex items-center gap-2 text-xs">
        <p
          className={cn(
            'group-hover:bg-hover-card-main flex flex-shrink-0 items-center justify-center rounded-full bg-single-folder p-0',
          )}
        >
          {item.svg_text && isSvgString(item.svg_text) ? (
            <SvgFromDatabase
              svgString={item.svg_text}
              className={cn(
                'size-[1.4rem] flex-shrink-0 rounded-full bg-single-folder p-1 text-text-paragraph',
                theme === 'light' && 'bg-[#F7F7F7]',
              )}
            />
          ) : (
            <AiFillThunderbolt
              className={cn(
                'size-[1.4rem] flex-shrink-0 rounded-full bg-single-folder p-1 text-primary-500',
                theme === 'light' && 'bg-[#F7F7F7]',
              )}
            />
          )}
        </p>

        <p className="mr-1">{item.name}</p>
      </div>
    </SelectItem>
  );
};

type Props = {
  svgString: string;
  className?: string;
};

export const SvgFromDatabase = ({ svgString, className }: Props) => {
  const clean = DOMPurify.sanitize(svgString, { USE_PROFILES: { svg: true } });

  const parsed = parse(clean, {
    replace: (domNode: any) => {
      // Only modify the <svg> tag to inject className and fix style
      if (domNode.name === 'svg') {
        const props = {
          ...domNode.attribs,
          // className: [domNode.attribs?.class || '', className].join(' ').trim(),
          className: cn(domNode.attribs?.class, className),
          style: {},
        };
        return <svg {...props}>{domToReact(domNode.children)}</svg>;
      }

      return null;
    },
  });

  return <>{parsed}</>;
};
