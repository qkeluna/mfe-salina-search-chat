/* eslint-disable jsx-a11y/no-static-element-interactions */

import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { chatLang } from '@/lib/lang/chatLang';
import { useMainStore } from '@/zustand/stores/mainStore';

/* eslint-disable jsx-a11y/click-events-have-key-events */
interface Props {
  path: string;
}

const UploadInProgressModal = ({ path }: Props) => {
  const { closeModal } = useMainStore(['closeModal']);

  return (
    <div className="space-y-3 p-6">
      <div className="flex items-start gap-2">
        <Icon.WarningIcon className="w-[1.3rem] flex-shrink-0 translate-y-[15%] text-yellow-500" />
        <div className="flex flex-col items-start justify-center gap-1.5">
          <h1 className="text-xl font-bold">{path}</h1>
          <p className="font-medium text-textPrimary-400">{chatLang.upload}</p>
        </div>
      </div>
      <div className="flex w-full justify-end">
        <Button onClick={() => closeModal()}>Go back</Button>
      </div>
    </div>
  );
};

export default UploadInProgressModal;
