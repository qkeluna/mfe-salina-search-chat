import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';

type ErrorPageProps = {
  redirectPath?: `/${string}` | (() => `/${string}`);
  buttonText?: string;
  callback?: () => void;
  removeButton?: boolean;
};

const DEFAULT_VALUE = {
  PATH: '/home',
  BUTTON_TEXT: 'Back to homepage',
};

const ErrorPage = ({
  redirectPath,
  buttonText,
  callback,
  removeButton,
}: ErrorPageProps) => {
  const getRedirectPath = (): string => {
    if (typeof redirectPath === 'function') {
      return redirectPath();
    }
    return redirectPath || DEFAULT_VALUE.PATH;
  };

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background-main">
      <Icon.ErrorPageIcon className="aspect-auto w-[20rem] text-text-paragraph" />
      <div className="text-center">
        <p className="text-[1.4rem] font-semibold text-text-paragraph">
          Something went wrong.
        </p>
        <p className="font-medium text-placeholder-main">{`Sorry, we cannot find what you're looking for..`}</p>
      </div>
      {!removeButton && (
        <Button
          id="back-to-path-button-chat"
          onClick={() => {
            if (!redirectPath || !callback) {
              window.location.href = DEFAULT_VALUE.PATH;
              return;
            }
            const path = getRedirectPath();

            if (path) {
              window.location.href = path;
            }

            if (callback) {
              callback();
            }

            window.location.href = DEFAULT_VALUE.PATH;
          }}
        >
          {buttonText || DEFAULT_VALUE.BUTTON_TEXT}
        </Button>
      )}
    </div>
  );
};

export default ErrorPage;
