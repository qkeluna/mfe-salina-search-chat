import { toast } from '@/components/ui/use-toast';
import { toastLang } from '../lang/toastLang';
import { getCleanInnerText } from './stringHelpers';

const handleFallbackCopy = (documentHtml: string, desc?: string) => {
  const dummyElement = document.createElement('textarea');
  dummyElement.innerHTML = documentHtml;
  document.body.appendChild(dummyElement);
  dummyElement.select();
  document.execCommand('copy');
  document.body.removeChild(dummyElement);
  toast({
    variant: 'success',
    title: toastLang.success,
    description: desc || 'Message copied!',
  });
};

export const copyText = (textString: string, desc?: string) => {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textString);
    toast({
      variant: 'success',
      title: toastLang.success,
      description: desc || 'Message copied!',
    });
  } else {
    handleFallbackCopy(textString);
  }
};

export const copyCleanInnerText = (
  parentRef: React.RefObject<HTMLDivElement>,
) => {
  const { content, status } = getCleanInnerText(parentRef);

  if (!status) {
    toast({
      variant: 'destructive',
      title: toastLang.error,
      description:
        'Something went wrong while copying the text. Please try again.',
      duration: 3000,
    });
    return '';
  }

  toast({
    variant: 'success',
    title: toastLang.success,
    description: 'Message copied!',
    duration: 3000,
  });

  return content;
};
