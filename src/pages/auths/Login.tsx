/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable import/no-cycle */
/* eslint-disable no-underscore-dangle */
/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable jsx-a11y/label-has-associated-control */
/* eslint-disable import/no-extraneous-dependencies */
import { Divider } from '@/components/customs/Divider/Divider';
import Heading from '@/components/customs/Typography/Heading';
import SubHeading from '@/components/customs/Typography/SubHeading';
import { Button, Checkbox, Input } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { googleService } from '@/dataServices/auth/google';
import { loginService } from '@/dataServices/auth/login';
import { registerService } from '@/dataServices/auth/register';
import {
  extractServerErrorMessage,
  isObjectTrue,
} from '@/lib/helpers/stringHelpers';
// import { generateCodeVerifier, generateState, Google } from 'arctic';
import { authLang } from '@/lib/lang/authLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { ls } from '@/lib/ls';
import { IUser } from '@/lib/typings/IUser';
import { Validate } from '@/lib/typings/IValidate';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { COMMON } from '@/shared/common/common';
import { IDBFactory } from '@/zustand/IndexedDBSetter';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { shareStore } from '@/zustand/stores/shareStore';
import { Icon } from '@iconify/react';
import { useGoogleLogin } from '@react-oauth/google';
import { AxiosError } from 'axios';
import _ from 'lodash';
import { useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import {
  Link,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { chatHistoryService } from '@/dataServices/bebot/chatHistory';
import { useTheme } from '@/providers/ThemeProvider';
import ValidationError from '@/components/customs/FormFields/ValidationError';
import Password from '@/components/customs/FormFields/Password';
import Register from './Register';

type Props = {
  type?: string;
};

const Login = ({ type }: Props) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { setUser, setSalinaToken } = useAuthStore();
  const { isNewChatClicked, setIsNewChatInAgentClicked } = shareStore();
  const location = useLocation();
  const { continueChat } = chatHistoryService();
  const { mutateAsync: mutateContinueChat } = useMutation(continueChat);
  const { pathname } = location;
  const isShared = pathname.includes('shared');

  const [searchParams] = useSearchParams();
  const shareId = searchParams.get('shareid');

  const { setModalConfig } = useMainStore(['setModalConfig']);
  const { theme } = useTheme();

  const { mutateAsync, isLoading } = useMutation(loginService);

  const [validate, setValidate] = useState<Validate>({
    email: false,
    password: false,
  });

  const formRef = useRef<any>();

  // google auth
  const { getProfile } = googleService();
  const [googleUserAccessToken, setGoogleUserAccessToken] = useState<string>();
  const { data: googleUserInfo, remove: removeGoogleUserInfo } = getProfile(
    googleUserAccessToken,
  );

  // console.log('googleUserInfo', googleUserInfo);

  // register if google profile does not exist
  const { mutateAsync: registerMutateAsync, isLoading: isRegisterLoading } =
    useMutation(registerService);

  const clearTemporaryStorage = () => {
    localStorage.clear();
    IDBFactory.clearItems();

    localStorage.setItem('vite-ui-theme', theme);
  };

  const handleContinueChat = async ({ user }: { user: IUser }) => {
    mutateContinueChat(
      {
        share_id: shareId!,
      },
      {
        onSuccess: (continueChatResponse) => {
          if (continueChatResponse.data.chat_room_id) {
            // console.log(
            //   `continueChatResponse.data`,
            //   `${window.location.origin}/chats/chat?rid=${continueChatResponse.data.chat_room_id}`,
            // );
            setUser(user);
            window.location.href = `${window.location.origin}/chats/chat?rid=${continueChatResponse.data.chat_room_id}`;
          }
        },
      },
    );
  };

  const handleLogin = async (e: any) => {
    // setIsWaitingContinueChat(true);
    // closeModal();
    e.preventDefault();
    const { email, password } = formRef?.current;

    const payload = {
      email: email.value,
      password: password.value,
      account_type: 'twygr',
    };

    try {
      const response = await mutateAsync(payload);
      clearTemporaryStorage();
      removeGoogleUserInfo();

      setSalinaToken({
        access_token: response?.data?.access_token,
        refresh_token: response?.data?.refresh_token,
      });

      if (isShared && shareId && type === 'continue') {
        await handleContinueChat({ user: response.data });

        return;
      }

      if (isNewChatClicked) {
        // navigate(MAIN_ROUTES.HOME);
        window.location.href = window.location.origin + MAIN_ROUTES.HOME;
      }

      setUser(response.data);

      setIsNewChatInAgentClicked(true);

      // if (response.data.detail === 'User Not Verified') {
      //   navigate(AUTH_ROUTES.ACCOUNT_VERIFY);
      // }
    } catch (error) {
      if (error instanceof AxiosError) {
        if (error.response?.data?.detail === 'User Not Verified') {
          navigate(AUTH_ROUTES.VERIFY, {
            state: { email: email.value, path: 'login' },
          });
        } else {
          const { detail } = extractServerErrorMessage(error);
          // console.log('message', message);
          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: detail || errorLang.invalidCreds,
          });
        }
      }
    }
  };

  /**
   * Login using Google
   * We need this request to get the 'access_token' so that we can use it to get google's user info
   */
  const handleOnSignInWithGoogle = useGoogleLogin({
    onSuccess: (response: any) => {
      // This will set the access token to state then 'profile' service will request for google's user info
      setGoogleUserAccessToken(response.access_token);

      setSalinaToken({
        access_token: response.access_token,
        refresh_token: response.refresh_token,
      });
    },
    onError: () => {
      // console.log('onError');
      setGoogleUserAccessToken(undefined);
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: errorLang.googleError,
      });
    },

    // redirect_uri: `${window.location.origin}/chats/chat/shared`,
  });

  const handleOnLoginWithGoogle = async (googleUserId: string) => {
    if (!googleUserAccessToken) return;

    const payload = {
      account_type: 'google',
      id_token: googleUserId,
      google_access_token: googleUserAccessToken,
    };

    mutateAsync(payload, {
      onSuccess: async (response) => {
        clearTemporaryStorage();
        const { data } = response;
        const userUsingGoogleLogin: IUser = {
          ...data,
          profile_image: data?.profile_image || googleUserInfo?.picture,
        };

        setSalinaToken({
          access_token: data?.access_token,
          refresh_token: data?.refresh_token,
        });
        // window.location.href = MAIN_ROUTES.HOME;

        if (isShared && shareId && type === 'continue') {
          await handleContinueChat({ user: userUsingGoogleLogin });
          removeGoogleUserInfo();
          return;
        }

        setUser(userUsingGoogleLogin);

        removeGoogleUserInfo();
      },
      onError: (error: any) => {
        if (error instanceof AxiosError) {
          // This if to check if user with google does not exist
          // It will automatically create new account
          if (
            error.response?.data.detail === 'User not registered' &&
            error.response?.status === 403
          ) {
            // eslint-disable-next-line @typescript-eslint/no-use-before-define
            handleOnRegisterWithGoogle();
            return;
          }

          // toast({
          //   variant: 'destructive',
          //   title: toastLang.error,
          //   description: errorLang.googleError,
          // });
        }

        setGoogleUserAccessToken(undefined);
        removeGoogleUserInfo();
      },
    });

    // try {
    //   const response = await mutateAsync(payload);
    // } catch {
    //   if (
    //     (loginError as any).response?.data.server_response ===
    //       'Cannot Find your Google Account' &&
    //     (loginError as any).response?.status === 401
    //   ) {
    //     // eslint-disable-next-line @typescript-eslint/no-use-before-define
    //     handleOnRegisterWithGoogle();
    //     return;
    //   }

    //   toast({
    //     variant: 'destructive',
    //     title: toastLang.error,
    //     description: errorLang.googleError,
    //   });
    //   setGoogleUserAccessToken(undefined);
    //   removeGoogleUserInfo();
    // }
  };

  /**
   * This will register user using googles user info.
   * Then if success it will automatically login and redirect to dashboard
   */

  const handleOnRegisterWithGoogle = async () => {
    const payload = {
      // username: `${googleUserInfo?.given_name || ''}${
      //   googleUserInfo?.family_name || ''
      // }`,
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
          removeGoogleUserInfo();
        }
      },
    });

    // try {
    //   await registerMutateAsync(payload);
    //   if (googleUserInfo?.id) {
    //     handleOnLoginWithGoogle(googleUserInfo.id);
    //   }
    // } catch {
    //   toast({
    //     variant: 'destructive',
    //     title: toastLang.error,
    //     description: errorRegister
    //       ? (errorRegister as any).response?.data?.server_response
    //       : errorLang.googleError,
    //   });
    //   setGoogleUserAccessToken(undefined);
    //   removeGoogleUserInfo();
    // }
  };

  // * Function for validating form values. If its not valid, submit button
  // * will be disabled
  const validateFormValues = () => {
    const { email, password, remember } = formRef?.current;

    if (remember[1].checked) {
      ls.set('savedDetails', {
        email: email.value,
        password: password.value,
      });
    }

    setValidate({
      password: !!password.value.length,
      email: !!email.value.length,
    });
  };

  // * Debounce function to prevent too much rendering when form is changing
  const debounceHandler = _.debounce(validateFormValues, 250);

  // retrieve values from saved details
  const savedDetails = ls.get('savedDetails');
  const [isChecked, setChecked] = useState(false);

  useEffect(() => {
    if (savedDetails) {
      const { email, password } = formRef?.current;
      email.setAttribute('value', savedDetails.email);
      password.setAttribute('value', savedDetails.password);
      setChecked(true);
      validateFormValues();
    }
  }, []);

  useEffect(() => {
    if (googleUserInfo) {
      handleOnLoginWithGoogle(googleUserInfo.id);
    }
  }, [googleUserInfo]);

  return (
    <div
      className={cn(
        'rounded-md bg-card-main shadow-md w-[25rem] h-auto p-[1.563rem] select-none',
        isShared && 'shadow-none',
      )}
    >
      <div className="flex flex-col items-center justify-center gap-2 mb-4 w-full">
        <Heading className="font-bold text-text-paragraph" level={4}>
          {authLang.login.heading}
        </Heading>
        <SubHeading className="text-text-paragraph" level={6}>
          {authLang.login.subHeading}
        </SubHeading>
      </div>

      <form ref={formRef} onChange={debounceHandler} onSubmit={handleLogin}>
        <div className="w-full mb-4">
          <Input
            className="bg-input-and-foreground-main text-text-paragraph"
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
        {/* remember */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Checkbox
              className="rounded-sm border border-solid border-[#E5E7EB]"
              name="remember"
              id="remember"
              checked={isChecked}
              onCheckedChange={(checked) => {
                setChecked(checked as boolean);
                if (!checked) {
                  ls.remove('savedDetails');
                }
              }}
            />
            <label
              htmlFor="remember"
              className="text-sm text-text-paragraph font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
            >
              {authLang.login.remember}
            </label>
          </div>
          <Link
            to={AUTH_ROUTES.FORGOT}
            // className={cn(
            //   '',
            //   window.location.href.includes('ai-beta') && 'hidden',
            // )}
          >
            <span className="text-sm text-text-paragraph cursor-pointer font-semibold">
              {authLang.login.forgotPass}
            </span>
          </Link>
        </div>

        <Button
          id="login-button"
          variant="secondary"
          loading={isLoading}
          disabled={isObjectTrue(validate) || isLoading}
          className={cn(
            'w-full px-4 py-1 my-3 h-8 bg-text-main hover:bg-text-main/80 text-background-main',
            !isObjectTrue(validate) &&
              theme !== 'light' &&
              'bg-accent-main text-white',
          )}
        >
          {authLang.login.type}
        </Button>
      </form>
      <p className="text-xs text-text-paragraph text-center mx-5">
        {authLang.login.agreement}{' '}
        <span
          className="text-primary-500 font-bold cursor-pointer"
          onClick={() => navigate(`${PUBLIC_ROUTES.TERMS_OF_SERVICE}`)}
        >
          {authLang.register.termsService}
        </span>{' '}
        and{' '}
        <span
          className="text-primary-500 font-bold cursor-pointer"
          onClick={() => navigate(`${PUBLIC_ROUTES.PRIVACY_POLICY}`)}
        >
          {authLang.register.privacy}
        </span>
      </p>
      <Button
        id="login-button-google"
        variant="outline"
        disabled={isRegisterLoading || isLoading}
        className={cn(
          'w-full px-4 py-1 h-8 mb-1 mt-3 border border-solid border-stroke-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph/80',
          // window.location.href.includes('ai-beta') && 'hidden',
        )}
        onClick={async () => {
          handleOnSignInWithGoogle();

          // const google = new Google(
          //   '***REMOVED***',
          //   '***REMOVED***',
          //   'http://localhost:5175/chats/chat/shared',
          // );

          // const state = generateState();
          // const codeVerifier = generateCodeVerifier();

          // const url = await google.createAuthorizationURL(state, codeVerifier, [
          //   'email',
          //   'profile',
          // ]);

          // console.log('url', url);

          // console.log('url', url.searchParams.get('redirect_uri'));

          // window.location.href = url.href;
        }}
      >
        <div className="flex items-center justify-center gap-2">
          <Icon icon="logos:google-icon" />
          {authLang.login.google}
        </div>
      </Button>

      {/* {!window.location.href.includes('ai-beta') && <Divider label="OR" />} */}

      <Divider label="OR" />

      <Button
        id="register-button-login"
        variant="outline"
        className={cn(
          'w-full px-4 py-1 h-8 font-semibold text-sm mt-3 bg-text-main hover:bg-text-main/80 text-background-main',
          // window.location.href.includes('ai-beta') && 'hidden',
          theme === 'light' &&
            'bg-transparent hover:bg-hover-main text-text-paragraph',
        )}
        onClick={() => {
          if (isShared) {
            setModalConfig({
              modalOpen: true,
              modalChildren: <Register type={type} />,
              modalClass: 'w-[min(90%,26rem)] overflow flex justify-center',
            });
          } else {
            navigate(`${AUTH_ROUTES.REGISTER}`);
          }
        }}
      >
        {authLang.login.create}
      </Button>
    </div>
  );
};

export default Login;
