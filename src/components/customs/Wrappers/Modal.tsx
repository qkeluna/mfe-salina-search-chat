/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import Icon from '@/assets/icons/Icon';
import { useAnimation } from '@/hooks/useAnimation';
import { ls } from '@/lib/ls';
import { cn } from '@/lib/utils';
import { useChatStore } from '@/zustand/stores/chatStore';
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
        'fixed parent inset-0 w-full z-[50] !bg-trans-200 isolate overflow-auto flex justify-center items-center',
        rootClassName,
      )}
      // className={`fixed parent invisible fade z-[50] isolate !bg-trans-200 inset-0 w-full h-full ${rootClassName} overflow-auto px-2`}
    >
      {/* fixed parent invisible fade z-[50] isolate !bg-trans-200 inset-0 w-full h-full ${rootClassName} overflow-auto px-2 */}

      <div
        className={cn(
          'bg-background-main scale scale-0 rounded-md p-2 child text-text-paragraph',
          className,
        )}

        // className={` bg-[#FFFFFF] scale scale-0  rounded-md p-2 child ${className}`}
      >
        {/* bg-[#FFFFFF] scale scale-0 absolute top-1/2 left-1/2 -translate-y-1/2  -translate-x-1/2  rounded-md p-2 child ${className} */}
        <div
          id="modal-close-button"
          onClick={closeModal}
          className={cn(
            'absolute top-4 right-4 cursor-pointer',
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
