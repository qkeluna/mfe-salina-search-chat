/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable import/extensions */
import { useFormOptions } from '@/hooks/useFormOptions';
import { Input } from '@/components/ui';
import { Eye, EyeOff } from 'lucide-react';
import { authLang } from '@/lib/lang/authLang';

interface Props {
  name: string;
  className?: string;
  reset?: boolean;
  placeHolder?: string;
  register?: boolean;
}

const Password = ({ name, className, reset, placeHolder, register }: Props) => {
  const { hideHandler, hidePassword } = useFormOptions();
  const { type, hide } = hidePassword;
  return (
    <div className={`relative w-full ${className}`}>
      <Input
        id="password"
        name={name}
        type={type}
        placeholder={reset ? placeHolder : authLang.placeholders.password}
        className="bg-input-and-foreground-main pr-9 text-text-paragraph"
        autoComplete={`${register ? 'new-password' : 'off'}`}
      />
      <div
        onClick={hideHandler}
        className="absolute right-2 top-1/2 -translate-y-1/2"
      >
        {!hide ? (
          <Eye className="w-5 cursor-pointer text-text-paragraph" />
        ) : (
          <EyeOff className="w-5 cursor-pointer text-text-paragraph" />
        )}
      </div>
    </div>
  );
};

export default Password;
