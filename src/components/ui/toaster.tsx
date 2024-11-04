import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from '@/components/ui/toast';
import { useToast } from '@/components/ui/use-toast';
import { MdErrorOutline } from 'react-icons/md';

export const Toaster = () => {
  const { toasts } = useToast();

  return (
    <ToastProvider>
      {toasts.map(
        ({ id, title, description, action, isFileUpload, ...props }) => {
          return (
            <Toast key={id} {...props}>
              {isFileUpload ? (
                <div className="grid grid-cols-[auto_1fr] items-start gap-2">
                  <MdErrorOutline className="text-white w-6 h-6" />
                  <div className="flex flex-col gap-2">
                    {title && (
                      <ToastTitle className="text-[16px]">{title}</ToastTitle>
                    )}
                    {description && (
                      <ToastDescription>{description}</ToastDescription>
                    )}
                    {action}
                  </div>
                </div>
              ) : (
                <>
                  <div className="grid gap-1">
                    {title && <ToastTitle>{title}</ToastTitle>}
                    {description && (
                      <ToastDescription>{description}</ToastDescription>
                    )}
                  </div>
                  {action}
                </>
              )}

              <ToastClose />
            </Toast>
          );
        },
      )}
      <ToastViewport />
    </ToastProvider>
  );
};
