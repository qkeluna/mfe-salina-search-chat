/* eslint-disable no-underscore-dangle */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable import/no-extraneous-dependencies */
import Heading from '@/components/customs/Typography/Heading';
import SubHeading from '@/components/customs/Typography/SubHeading';
import Password from '@/components/customs/FormFields/Password';
import ValidationError from '@/components/customs/FormFields/ValidationError';
import { Button, Input } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { googleService } from '@/dataServices/auth/google';
import { loginService } from '@/dataServices/auth/login';
import { registerService } from '@/dataServices/auth/register';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { isObjectTrue } from '@/lib/helpers/stringHelpers';
import { authLang } from '@/lib/lang/authLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IUser } from '@/lib/typings/IUser';
import { Validate } from '@/lib/typings/IValidate';
import { COMMON } from '@/shared/common/common';
import { Icon } from '@iconify/react';
import { useGoogleLogin } from '@react-oauth/google';
import { AxiosError } from 'axios';
import _ from 'lodash';
import { useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';

const OAuth = () => {
  const { toast } = useToast();

  const { mutateAsync, isLoading } = useMutation(loginService);
  const [googleUserAccessToken, setGoogleUserAccessToken] = useState<string>();
  const [validate, setValidate] = useState<Validate>({
    email: false,
    password: false,
  });

  const { mutateAsync: registerMutateAsync, isLoading: isRegisterLoading } =
    useMutation(registerService);

  // google auth
  const { getProfile } = googleService();
  const { data: googleUserInfo } = getProfile(googleUserAccessToken);

  const formRef = useRef<any>();

  /**
   * Login using Google
   * We need this request to get the 'access_token' so that we can use it to get google's user info
   */
  const handleOnSignInWithGoogle = useGoogleLogin({
    onSuccess: (response: any) => {
      // This will set the access token to state then 'profile' service will request for google's user info
      setGoogleUserAccessToken(response.access_token);
    },
    onError: () => {
      setGoogleUserAccessToken(undefined);

      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: errorLang.googleError,
      });
    },
  });

  const handleOnLoginWithGoogle = async (googleUserId: string) => {
    if (!googleUserAccessToken) return;

    const payload = {
      account_type: 'google',
      id_token: googleUserId,
      google_access_token: googleUserAccessToken,
    };

    mutateAsync(payload, {
      onSuccess: (response) => {
        const { data } = response;
        const userUsingGoogleLogin: IUser = {
          ...data,
          profile_image: data?.profile_image || googleUserInfo?.picture,
        };

        window.opener.postMessage(JSON.stringify(userUsingGoogleLogin), '*');
        window.close();
      },
      onError: (error: any) => {
        if (error instanceof AxiosError) {
          // This if to check if user with google does not exist
          // It will automatically create new account
          if (
            error.response?.data.server_response ===
              'Cannot Find your Google Account' &&
            error.response?.status === 401
          ) {
            // eslint-disable-next-line @typescript-eslint/no-use-before-define
            handleOnRegisterWithGoogle();
            return;
          }

          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: errorLang.googleError,
          });
        }

        setGoogleUserAccessToken(undefined);
      },
    });
  };

  const handleOnRegisterWithGoogle = async () => {
    const payload = {
      username: ellipseText(
        `${googleUserInfo?.given_name || ''}${
          googleUserInfo?.family_name || ''
        }`,
        20,
      ),
      account_type: 'google',
      email: googleUserInfo?.email || '',
      first_name: googleUserInfo?.given_name || '',
      last_name: googleUserInfo?.family_name || '',
      id_token: googleUserInfo?.id,
      password: '',
      address: '',
      google_access_token: googleUserAccessToken,
      app_source: COMMON.APP_SOURCE,
    };

    registerMutateAsync(payload, {
      onSuccess: () => {
        if (googleUserInfo?.id) {
          handleOnLoginWithGoogle(googleUserInfo.id);
        }
      },
      onError: (error: any) => {
        if (error instanceof AxiosError) {
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: error
              ? (error as any).response?.data?.server_response
              : errorLang.googleError,
          });
          setGoogleUserAccessToken(undefined);
        }
      },
    });
  };

  const handleLogin = async (e: any) => {
    e.preventDefault();
    const { email, password } = formRef?.current;

    const payload = {
      email: email.value,
      password: password.value,
      account_type: 'twygr',
    };

    try {
      const response = await mutateAsync(payload);

      window.opener.postMessage(JSON.stringify(response.data), '*');
      window.close();
    } catch (error) {
      console.error(error);
    }
  };

  // * Function for validating form values. If its not valid, submit button
  // * will be disabled
  const validateFormValues = () => {
    const { email, password } = formRef?.current;

    setValidate({
      password: !!password.value.length,
      email: !!email.value.length,
    });
  };

  // * Debounce function to prevent too much rendering when form is changing
  const debounceHandler = _.debounce(validateFormValues, 250);

  useEffect(() => {
    if (googleUserInfo) {
      handleOnLoginWithGoogle(googleUserInfo.id);
    }
  }, [googleUserInfo]);

  return (
    <div className="rounded-md bg-white shadow-md w-[25rem] h-auto p-[1.563rem] select-none">
      <div className="flex flex-col items-center justify-center gap-2 mb-4">
        <Heading className="font-bold text-black" level={4}>
          {authLang.login.heading}
        </Heading>
        <SubHeading className="text-black" level={6}>
          {authLang.login.subHeading}
        </SubHeading>
      </div>

      <form ref={formRef} onChange={debounceHandler} onSubmit={handleLogin}>
        <div className="w-full mb-4">
          <Input
            id="email"
            name="email"
            placeholder={authLang.placeholders.userEmail}
            type="text"
          />
          <ValidationError
            errorText={errorLang.email}
            value={formRef?.current?.email?.value}
            validate={validate}
            inputName={authLang.placeholders.email.toLowerCase()}
          />
        </div>
        <Password name="password" className="mb-4" />

        <Button
          id="login-button-oauth"
          loading={isLoading}
          disabled={isObjectTrue(validate) || isLoading}
          className="bg-primary-500 w-full px-4 py-1 my-3 h-8"
        >
          {authLang.login.type}
        </Button>
      </form>
      <Button
        id="login-button-google-oauth"
        variant="outline"
        disabled={isRegisterLoading || isLoading}
        className="w-full px-4 py-1 h-8 mb-1"
        onClick={() => handleOnSignInWithGoogle()}
      >
        <div className="flex items-center justify-center gap-2">
          <Icon icon="logos:google-icon" />
          {authLang.login.google}
        </div>
      </Button>
    </div>
  );
};

export default OAuth;
