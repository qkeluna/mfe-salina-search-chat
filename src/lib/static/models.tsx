import Deepseek from '@/assets/icons/Deepseek';
import Gemini from '@/assets/icons/Gemini';
import { AiFillThunderbolt } from 'react-icons/ai';
// import { Icon } from '@iconify/react';

export const selectOptions = [
  // {
  //   label: 'GPT 3.5',
  //   value: 'gpt-3.5-turbo-16k',
  //   icon: (
  //     <div className="h-6 w-6 rounded-full bg-[#F1F5F9] group-hover:bg-white mr-4 flex items-center justify-center">
  //       <AiFillThunderbolt className="text-primary-500" />
  //     </div>
  //   ),
  // },
  {
    label: 'GPT 4o',
    value: 'gpt-4o',
    icon: <AiFillThunderbolt className="size-full text-primary-500" />,
  },
  {
    label: 'GPT 4.1',
    value: 'gpt-4.1',
    icon: <AiFillThunderbolt className="size-full text-primary-500" />,
  },
  //   h-6 w-6 rounded-full bg-single-folder group-hover:bg-white mr-4 flex items-center justify-center
  // {
  //   label: 'GPT 4',
  //   value: 'gpt-4',
  //   icon: <Icon icon="ph:sparkle-fill" color="#E05044" className="m-1" />,
  // },
  // {
  //   label: 'Mixstral 7b - Anyscale',
  //   value: 'Mixtral-8x7B-Instruct-v0.1',
  //   icon: (
  //     <img
  //       src="https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://mistral.ai&size=12"
  //       alt="misxtral"
  //       height={12}
  //       width={12}
  //     />
  //   ),
  // },

  // {
  //   label: 'Mixstral 7b - Groq',
  //   value: `groq/mixtral-8x7b-32768`,
  //   icon: (
  //     <div className="h-6 w-6 rounded-full bg-single-folder group-hover:bg-white mr-4 flex items-center justify-center">
  //       <img
  //         src="https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://mistral.ai&size=12"
  //         alt="groq"
  //         height={12}
  //         width={12}
  //       />
  //     </div>
  //   ),
  // },
  // {
  //   label: 'Claude 3 - Opus',
  //   value: `anthropic/claude-3-opus-20240229`,
  //   icon: (
  //     <img
  //       src="https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.anthropic.com&size=128"
  //       alt="opus"
  //       height={12}
  //       width={12}
  //     />
  //   ),
  // },
  {
    label: 'Claude 3.5 - Sonnet',
    value: 'anthropic/claude-3-5-sonnet-20240620',
    icon: (
      <img
        src="https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.anthropic.com&size=128"
        alt="sonnet"
        height={12}
        width={12}
      />
    ),
  },
  {
    label: 'Deepseek Chat',
    value: 'deepseek-chat',
    icon: <Deepseek className="size-3" />,
  },
  {
    label: 'Claude 4 - Sonnet',
    value: 'anthropic/claude-sonnet-4-20250514',
    icon: (
      <img
        src="https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=https://www.anthropic.com&size=128"
        alt="sonnet"
        height={12}
        width={12}
      />
    ),
  },
  {
    label: 'Gemini 2.5 Flash',
    value: `gemini-2.5-flash-preview-05-20`,
    icon: <Gemini />,
  },
  // {
  //   label: 'Gemini 1.5 Flash',
  //   value: `google/gemini-1.5-flash`,
  //   icon: <Gemini />,
  // },
];
