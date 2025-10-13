/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable import/no-cycle */
/* eslint-disable no-unsafe-optional-chaining */
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import Password from '@/components/customs/FormFields/Password';
import ValidationError from '@/components/customs/FormFields/ValidationError';
import Heading from '@/components/customs/Typography/Heading';
import SubHeading from '@/components/customs/Typography/SubHeading';
import { Button, Input } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { googleService } from '@/dataServices/auth/google';
import { loginService } from '@/dataServices/auth/login';
import { registerService } from '@/dataServices/auth/register';
import { useFormValidation } from '@/hooks/useFormValidation';
import { useReCAPTCHA } from '@/hooks/useRecaptcha';
import { isObjectTrue } from '@/lib/helpers/stringHelpers';
import { authLang } from '@/lib/lang/authLang';
import { errorLang } from '@/lib/lang/errorLang';
import { toastLang } from '@/lib/lang/toastLang';
import { IUser } from '@/lib/typings/IUser';
import { Validate } from '@/lib/typings/IValidate';
import { cn } from '@/lib/utils';
import { useTheme } from '@/providers/ThemeProvider';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import { COMMON } from '@/shared/common/common';
import '@/styles/ReCaptcha.css';
import { IDBFactory } from '@/zustand/IndexedDBSetter';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { Icon } from '@iconify/react';
import { useGoogleLogin } from '@react-oauth/google';
import { AxiosError } from 'axios';
import { jwtDecode } from 'jwt-decode';
import _ from 'lodash';
import { useEffect, useRef, useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import validator from 'validator';
import Login from './Login';

type Props = {
  type?: string;
};

const Register = ({ type }: Props) => {
  const formRef = useRef<any>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const location = useLocation();
  const { pathname } = location;
  const isShared = pathname.includes('shared');
  const [searchParams] = useSearchParams();
  const hashToken = searchParams.get('token');

  const { theme } = useTheme();

  const { setUser, setSalinaToken } = useAuthStore();
  const { setModalConfig, closeModal } = useMainStore([
    'setModalConfig',
    'closeModal',
  ]);

  // geolocation
  const { logsParameter: geoInfo } = useLogStore();

  // validation hook
  const { validatePassword, passwordValidation } = useFormValidation();

  // ReCAPTCHA hook
  const { isLoaded, executeCaptcha } = useReCAPTCHA();

  // register
  const { mutateAsync, isLoading } = useMutation(registerService);

  const { mutateAsync: mutateAsyncLogin, isLoading: isLoginLoading } =
    useMutation(loginService);

  // google
  const { getProfile } = googleService();
  const [googleUserAccessToken, setGoogleUserAccessToken] = useState<string>();
  const { data: googleUserInfo, remove: removeGoogleUserInfo } = getProfile(
    googleUserAccessToken,
  );

  const clearTemporaryStorage = () => {
    localStorage.clear();
    IDBFactory.clearItems();

    localStorage.setItem('vite-ui-theme', theme);
  };

  const [validate, setValidate] = useState<Validate>({
    email: false,
    password: false,
  });

  useEffect(() => {
    if (!hashToken) {
      if (window.location.href.includes('ai-beta')) {
        // navigate('/login');
      }
      return;
    }

    try {
      const hashTokenValues = jwtDecode(hashToken) as any;
      formRef.current.email.value = hashTokenValues?.email;

      setValidate({
        email: true,
        password: false,
      });
    } catch (ex) {
      navigate('/login');
    }
  }, [hashToken, formRef]);

  // Function for validating form values. If its not valid, submit button will be disabled
  const validateFormValues = async () => {
    const { email, password } = formRef?.current;

    const honeypotField = formRef?.current?.honeypot;
    if (honeypotField && honeypotField.value) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description:
          'Suspicious activity detected. For security reasons, please complete registration manually.',
      });
      return;
    }

    const newValidate = {
      email:
        window.location.href.includes('ai-beta') ||
        validator.isEmail(email.value),
      password: !isObjectTrue(validatePassword(password.value)),
    };

    setValidate(newValidate);
  };

  const areAllFieldsValid = (validation: Validate) => {
    return Object.values(validation).every((value) => value === true);
  };

  // * Debounce function to prevent too much rendering when form is changing
  const debounceHandler = _.debounce(validateFormValues, 1000);
  const generateUsernameFromEmail = (email: string) => {
    return email.split('@')[0];
  };

  const handleRegister = async (e: any) => {
    e.preventDefault();
    if (!isLoaded) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description:
          'reCAPTCHA is not loaded yet. Please try again in a moment.',
      });
      return;
    }

    executeCaptcha('register');

    const { email, password } = formRef?.current;

    const generatedUsername = generateUsernameFromEmail(email.value);

    const payload = {
      address: '',
      username: generatedUsername,
      email: email.value,
      password: password.value,
      account_type: 'twygr',
      app_source: COMMON.APP_SOURCE,
      logs_parameter: geoInfo
        ? {
            ip: geoInfo.ip,
            city: geoInfo.city,
            region: geoInfo.region,
            country: geoInfo.country,
            country_name: geoInfo.country_name,
            country_code: geoInfo.country_code,
            country_code_iso3: geoInfo.country_code_iso3,
            latitude: geoInfo.latitude,
            longitude: geoInfo.longitude,
          }
        : undefined,
      token: hashToken || null,
      share_id: localStorage.getItem('shareId') || undefined,
    };

    mutateAsync(payload, {
      onSuccess: () => {
        toast({
          variant: 'success',
          title: toastLang.success,
          description: authLang.register.success,
          duration: 3000,
        });

        if (window.location.href.includes('ai-beta') || hashToken) {
          navigate('/login');
        } else if (type === 'continue') {
          localStorage.removeItem('shareId');
          closeModal();
        } else {
          navigate(AUTH_ROUTES.VERIFY, { state: { email: email.value } });
        }
      },
      onError: (error: any) => {
        if (error instanceof AxiosError) {
          if (error.response?.data?.detail === 'User Not Verified') {
            navigate(AUTH_ROUTES.VERIFY, {
              state: { email: email.value, path: 'register' },
            });
          }
        }
      },
    });
  };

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

    mutateAsyncLogin(payload, {
      onSuccess: (response) => {
        clearTemporaryStorage();
        const { data } = response;
        const userUsingGoogleLogin: IUser = {
          ...data,
          profile_image: data?.profile_image || googleUserInfo?.picture,
        };

        setUser(userUsingGoogleLogin);
        setSalinaToken({
          access_token: data?.access_token,
          refresh_token: data?.refresh_token,
        });
        // window.location.href = MAIN_ROUTES.HOME;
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

          toast({
            variant: 'destructive',
            title: toastLang.error,
            description: errorLang.googleError,
          });
        }

        setGoogleUserAccessToken(undefined);
        removeGoogleUserInfo();
      },
    });
  };

  const handleOnRegisterWithGoogle = async () => {
    const payload = {
      username: `${googleUserInfo?.given_name || ''}${
        googleUserInfo?.family_name || ''
      }`,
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

    mutateAsync(payload, {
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
  };

  useEffect(() => {
    if (googleUserInfo) {
      handleOnLoginWithGoogle(googleUserInfo.id);
    }
  }, [googleUserInfo]);

  return (
    <div
      className={cn(
        'h-auto w-[25rem] select-none rounded-md bg-card-main p-[1.563rem] shadow-md',
        isShared && 'shadow-none',
      )}
    >
      <div className="mb-4 flex flex-col items-center justify-center gap-2">
        <Heading className="font-bold text-text-paragraph" level={4}>
          {authLang.register.heading}
        </Heading>
        <SubHeading className="text-text-paragraph" level={6}>
          {authLang.register.subHeading}
        </SubHeading>
      </div>
      <form
        ref={formRef}
        onChange={debounceHandler}
        onSubmit={(e) => handleRegister(e)}
      >
        <div className="mb-4 w-full">
          <div className="mb-3 hidden">
            <Input
              id="honeypot"
              name="honeypot"
              placeholder="Don't fill this out if you're human"
              type="text"
            />
          </div>

          <Input
            className="bg-input-and-foreground-main text-text-paragraph"
            id="email-input-register"
            name={authLang.placeholders.email.toLowerCase()}
            placeholder={authLang.placeholders.email}
            disabled={!!hashToken}
            maxLength={100}
            type="email"
          />
          <ValidationError
            errorText={errorLang.email}
            value={formRef?.current?.email?.value}
            validate={validate}
            inputName={authLang.placeholders.email.toLowerCase()}
          />
        </div>
        <Password name="password" className="mb-4" register />
        <ValidationError
          errorText={errorLang.password(passwordValidation)}
          value={formRef?.current?.password?.value}
          validate={validate}
          inputName="password"
        />

        <Button
          id="register-button"
          variant="secondary"
          disabled={isLoading || !areAllFieldsValid(validate)}
          className="my-3 h-8 w-full bg-text-main px-4 py-1 text-background-main hover:bg-text-main/80"
          icon={
            <div className={isLoading ? '' : 'hidden'}>
              <AnimatedLoader />
            </div>
          }
          type="submit"
        >
          Create account
        </Button>
      </form>
      <p className="mt-3 text-center text-xs text-text-paragraph">
        {authLang.register.agreement}{' '}
        <span
          className="cursor-pointer font-bold text-primary-500"
          onClick={() => {
            window.location.href = `${window.location.origin}/terms-of-service`;
          }}
        >
          {authLang.register.termsService}
        </span>{' '}
        and{' '}
        <span
          className="cursor-pointer font-bold text-primary-500"
          onClick={() => {
            window.location.href = `${window.location.origin}/privacy-policy`;
          }}
        >
          {authLang.register.privacy}
        </span>
      </p>

      <Button
        id="continue-button-google"
        variant="outline"
        disabled={isLoginLoading || isLoading}
        // TODO: Remove hidden when google login is working
        className="mb-1 mt-3 hidden h-8 w-full border border-solid border-stroke-main px-4 py-1 text-text-paragraph hover:bg-hover-main hover:text-text-paragraph/80"
        onClick={() => handleOnSignInWithGoogle()}
      >
        <div className="flex items-center justify-center gap-2">
          <Icon icon="logos:google-icon" />
          {authLang.register.google}
        </div>
      </Button>

      {/* TODO: Uncomment when google login is working */}
      {/* <Divider label="OR" /> */}

      <Button
        id="login-button-register"
        variant="outline"
        onClick={() => {
          if (isShared) {
            setModalConfig({
              modalOpen: true,
              modalChildren: <Login type={type} />,
              modalClass: 'w-[min(90%,26rem)] overflow',
            });
          } else {
            navigate(`${AUTH_ROUTES.LOGIN}`);
          }
        }}
        className={cn(
          'mb-2 mt-3 h-8 w-full bg-text-main px-4 py-1 text-background-main hover:bg-text-main/80',
          theme === 'light' &&
            'bg-transparent text-text-paragraph hover:bg-hover-main',
        )}
      >
        {authLang.accountExist}
      </Button>
    </div>
  );
};

export default Register;
