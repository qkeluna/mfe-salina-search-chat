/* eslint-disable no-unsafe-optional-chaining */
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import BodyText from '@/components/customs/Typography/BodyText';
import Heading from '@/components/customs/Typography/Heading';
import Password from '@/components/customs/FormFields/Password';
import { Button } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { authLang } from '@/lib/lang/authLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { decodeToken } from '@/lib/transformPayload';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import _ from 'lodash';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { forgotPasswordService } from '@/dataServices/auth/forgotPassword';

const ChangePassword = () => {
  const { toast } = useToast();
  const formRef = useRef<any>(null);

  const navigate = useNavigate();
  const { search } = useLocation();

  const params = new URLSearchParams(search);
  const token = params.get('token');

  // reset password
  const { changePassword } = forgotPasswordService();

  const { mutateAsync: changePasswordMutation, isLoading } =
    useMutation(changePassword);

  const [validate, setValidate] = useState(false);

  const parsedToken = useMemo(() => {
    try {
      const decodedToken = decodeToken<{ email: string }>(token);

      return decodedToken;
    } catch (error) {
      console.error(error);
      return null;
    }
  }, []);

  const validateFormValues = () => {
    const { newPassword, confirm } = formRef?.current;

    if (newPassword.value === confirm.value && parsedToken) {
      setValidate(true);
    } else {
      setValidate(false);
    }
  };

  const debounceHandler = _.debounce(validateFormValues, 250);

  const handleSend = async (e: any) => {
    e.preventDefault();
    const { newPassword, confirm } = formRef?.current;

    const payload = {
      email: parsedToken?.email as string,
      password: newPassword.value,
      confirm: confirm.value,
    };

    try {
      await changePasswordMutation(payload);
      toast({
        variant: 'success',
        title: toastLang.success,
        description: authLang.changePass.success,
      });
      formRef?.current.reset();
      navigate(AUTH_ROUTES.LOGIN);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    if (parsedToken === null) {
      navigate(AUTH_ROUTES.LOGIN);
    }
  }, [parsedToken]);

  return (
    <div className="rounded-md bg-background-main shadow-md w-[25rem] h-auto p-[1.563rem] select-none">
      <div className="flex flex-col items-center justify-center gap-2">
        <Heading className="font-bold text-text-main" level={4}>
          {authLang.changePass.heading}
        </Heading>
      </div>
      <div className="w-full my-3">
        <form
          ref={formRef}
          onChange={debounceHandler}
          onSubmit={(e) => handleSend(e)}
        >
          <Password
            name="newPassword"
            className="mb-4"
            reset
            placeHolder={authLang.placeholders.newPassword}
          />
          <Password
            name="confirm"
            className="mb-4"
            reset
            placeHolder={authLang.placeholders.confirmPassword}
          />
          {!validate && (
            <BodyText
              level={5}
              className="!mb-0 whitespace-pre-line p-1 text-xs font-semibold leading-normal text-red-500"
            >
              {errorLang.dontMatch}
            </BodyText>
          )}
          <Button
            id="change-pass-button"
            disabled={!validate}
            className="bg-primary-500 w-full px-4 py-1 my-3 h-8"
          >
            <div className={isLoading ? '' : 'hidden'}>
              <AnimatedLoader className="text-white" />
            </div>
            {authLang.changePass.type}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default ChangePassword;
