/* eslint-disable no-unsafe-optional-chaining */
import Heading from '@/components/customs/Typography/Heading';
import SubHeading from '@/components/customs/Typography/SubHeading';
import ValidationError from '@/components/customs/FormFields/ValidationError';
import { Button, Input } from '@/components/ui';
import { useTheme } from '@/providers/ThemeProvider';
import { useToast } from '@/components/ui/use-toast';
import { forgotPasswordService } from '@/dataServices/auth/forgotPassword';
import { isObjectTrue } from '@/lib/helpers/stringHelpers';
import { authLang } from '@/lib/lang/authLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import { COMMON } from '@/shared/common/common';
import _ from 'lodash';
import { useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { useNavigate } from 'react-router-dom';
import { useFormValidation } from '@/hooks/useFormValidation';
import { Validate } from '@/lib/typings/IValidate';

const ForgotPassword = () => {
  const formRef = useRef<any>(null);
  const navigate = useNavigate();

  const { toast } = useToast();

  const { theme } = useTheme();

  const { validateEmail } = useFormValidation();

  const [validate, setValidate] = useState<Validate>({
    email: false,
  });

  const resetState = () => {
    setValidate({ email: false });
    formRef?.current.reset();
  };

  // send reset password link
  const { forgotPassword } = forgotPasswordService();
  const { mutateAsync: forgotPasswordMutation, isLoading } =
    useMutation(forgotPassword);

  const validateFormValues = () => {
    const { email } = formRef?.current;

    setValidate({
      email: validateEmail(email.value),
    });
  };

  const debounceHandler = _.debounce(validateFormValues, 250);

  const handleSend = async (e: any) => {
    e.preventDefault();
    const { email } = formRef?.current;

    const payload = {
      email: email.value,
      app_source: COMMON.APP_SOURCE,
    };

    try {
      await forgotPasswordMutation(payload);
      toast({
        variant: 'success',
        title: toastLang.success,
        description: authLang.forgotPass.success,
      });
      resetState();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="rounded-md bg-card-main shadow-md w-[25rem] h-auto p-[1.563rem] select-none">
      <div className="flex flex-col items-center justify-center gap-2 mb-4">
        <Heading className="font-bold text-black" level={4}>
          {authLang.forgotPass.heading}
        </Heading>
        <SubHeading className="text-black" level={6}>
          {authLang.forgotPass.subHeading}
        </SubHeading>
      </div>
      <div className="w-full">
        <form
          ref={formRef}
          onChange={debounceHandler}
          onSubmit={(e) => handleSend(e)}
        >
          <Input
            id="forgot-pass-input"
            name={authLang.placeholders.email.toLowerCase()}
            placeholder={authLang.placeholders.email}
            type="text"
            className="bg-input-and-foreground-main text-text-paragraph"
          />
          <ValidationError
            errorText={errorLang.email}
            value={formRef?.current?.email?.value}
            validate={validate}
            inputName={authLang.placeholders.email.toLowerCase()}
          />
          <Button
            id="forgot-pass-button"
            loading={isLoading}
            disabled={isObjectTrue(validate) || isLoading}
            className="bg-primary-500 w-full px-4 py-1 my-3 h-8"
          >
            {authLang.forgotPass.type}
          </Button>
          <Button
            id="back-to-login-button-forgot"
            variant="outline"
            className={cn(
              ' w-full px-4 py-1 h-8 font-semibold text-sm bg-text-main hover:bg-text-main/80 text-background-main',
              theme === 'light' &&
                'bg-transparent hover:bg-hover-main text-text-paragraph',
            )}
            onClick={() => navigate(AUTH_ROUTES.LOGIN)}
          >
            {authLang.backToLogin}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
