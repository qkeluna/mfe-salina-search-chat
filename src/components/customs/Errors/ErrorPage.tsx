import { ErrorPageIcon } from '@/assets/icons';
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
    <div className="flex flex-col items-center gap-4 justify-center w-full h-[35rem]">
      <ErrorPageIcon className="w-[20rem] aspect-auto text-text-paragraph" />
      <div className="text-center">
        <p className="font-semibold text-text-paragraph text-[1.4rem]">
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
