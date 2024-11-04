/* eslint-disable react/no-array-index-key */
/* eslint-disable react/jsx-no-useless-fragment */
import BodyText from '@/components/customs/Typography/BodyText';
import { cn } from '@/lib/utils';

interface Props {
  errorText: string | String[];
  value: string;
  validate: any;
  inputName: string;
  parentClassName?: string;
}

const ValidationError = ({
  errorText,
  value,
  validate,
  inputName,
  parentClassName,
}: Props) => {
  return (
    <>
      {!!value?.length &&
        !validate[inputName] &&
        (errorText.length !== 0 || !errorText) && (
          <BodyText
            level={5}
            className={cn(
              '!mb-0 whitespace-pre-line p-1 text-xs font-semibold leading-normal text-accent-main',
              parentClassName,
            )}
          >
            {Array.isArray(errorText) ? (
              // If errorText is an array, map over it
              errorText.map((error, idx) => (
                <span key={`error-${idx}`} className="block">
                  {error}
                </span>
              ))
            ) : (
              // If errorText is a string, display it directly
              <span>{errorText}</span>
            )}
          </BodyText>
        )}
    </>
  );
};

export default ValidationError;
