/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import Icon from '@/assets/icons/Icon';
import { useAnimation } from '@/hooks/useAnimation';
import { ls } from '@/lib/ls';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useEffect } from 'react';

interface Props {
  children: React.ReactNode;
  rootClassName?: string;
  className?: string;
  open: boolean;
  onClose: () => void;
  closeButtonClassName?: string;
}

const Modal = ({
  children,
  rootClassName,
  className,
  open,
  onClose,
  closeButtonClassName,
}: Props) => {
  const { fadeIn, fadeOut, scaleIn, scaleOut } = useAnimation();
  const { resetFolder } = useFolderStore();
  const { clearAll } = useCriticalOperationsStore();
  const { isUploadingFile, isVideoAttaching } = useChatStore([
    'isUploadingFile',
    'isVideoAttaching',
  ]);

  const {
    state: { user },
  } = ls.get('unified_salina_user');

  useEffect(() => {
    if (open) {
      fadeIn();
      scaleIn('+=0.1');
    } else {
      scaleOut();
      fadeOut();
    }
  }, [open]);

  const closeModal = () => {
    clearAll();

    if (isUploadingFile && isVideoAttaching) return;
    onClose();
    resetFolder();
  };

  return (
    <div
      id="custom-modal"
      onClick={(e: any) => {
        if (
          e?.target?.classList.contains('parent') &&
          !!user.salina_walkthrough
        ) {
          closeModal();
        }
      }}
      className={cn(
        'parent fixed inset-0 isolate z-[50] flex w-full items-center justify-center overflow-auto !bg-trans-200',
        rootClassName,
      )}
    >
      <div
        className={cn(
          'scale child scale-0 rounded-md bg-background-main p-2 text-text-paragraph',
          className,
        )}
      >
        <div
          id="modal-close-button"
          onClick={closeModal}
          className={cn(
            'absolute right-4 top-4 cursor-pointer',
            isUploadingFile && isVideoAttaching && 'pointer-events-none',
          )}
        >
          <Icon.Close
            className={cn(
              'w-4',
              closeButtonClassName,
              isUploadingFile && isVideoAttaching && 'text-icon-main/50',
            )}
          />
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
