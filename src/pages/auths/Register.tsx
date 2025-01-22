/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable import/no-cycle */
/* eslint-disable no-unsafe-optional-chaining */
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import { Divider } from '@/components/customs/Divider/Divider';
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
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/routings/publicRoutes';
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
import { useTheme } from '@/providers/ThemeProvider';
import ValidationError from '@/components/customs/FormFields/ValidationError';
import Password from '@/components/customs/FormFields/Password';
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
  const { setModalConfig } = useMainStore(['setModalConfig']);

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
    // username: false,
    // fname: false,
    // lname: false,
    email: false,
    password: false,
  });

  // this block is for enabling registration access for inited users

  useEffect(() => {
    // console.log('type', type);
    // if (window.location.href.includes('ai-beta')) {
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
        // fname: false,
        // lname: false,
        // username: false,
        email: true,
        password: false,
      });
    } catch (ex) {
      // console.log(ex);
      navigate('/login');
    }
    // }
  }, [hashToken, formRef]);

  // end of block for enabling registration access for inited users

  // * Function for validating form values. If its not valid, submit button
  // * will be disabled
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
    // if (!isVerified) return;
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
    };

    mutateAsync(payload, {
      onSuccess: () => {
        toast({
          variant: 'success',
          title: toastLang.success,
          description: authLang.register.success,
        });

        if (window.location.href.includes('ai-beta') || hashToken) {
          navigate('/login');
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

    // try {
    //   await mutateAsync(payload);

    //   // redirect
    // } catch {}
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

  // useEffect(() => {
  //   if (isObjectTrue(validate)) {
  //     setIsVerified(false);
  //   }
  // }, [validate]);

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
      <div className="flex flex-col items-center justify-center gap-2 mb-4">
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
        <div className="w-full mb-4">
          {/* <div className="flex items-start justify-between gap-2 my-4">
            <div>
              <Input
                className="bg-input-and-foreground-main text-text-paragraph"
                id="fname-input-register"
                name="fname"
                placeholder={authLang.placeholders.fname}
                type="text"
              />
              <ValidationError
                errorText={errorLang.name}
                value={formRef?.current?.fname?.value}
                validate={validate}
                inputName="fname"
              />
            </div>
            <div>
              <Input
                className="bg-input-and-foreground-main text-text-paragraph"
                id="lname-input-register"
                name="lname"
                placeholder={authLang.placeholders.lname}
                type="text"
              />
              <ValidationError
                errorText={errorLang.name}
                value={formRef?.current?.lname?.value}
                validate={validate}
                inputName="lname"
              />
            </div>
          </div> */}

          {/* <Input
            id="username-input-register"
            name="username"
            placeholder={authLang.placeholders.username}
            type="text"
            maxLength={20}
            className="my-4 bg-input-and-foreground-main text-text-paragraph"
            autoComplete="off"
          /> */}

          <div className="hidden mb-3">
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
            disabled={!!hashToken} //! !(window.location.href.includes('ai-beta') || hashToken)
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
        {/* {!isObjectTrue(validate) && (
          <>
            <ReCAPTCHA
              theme={theme === 'light' ? 'light' : 'dark'}
              onExpired={handleCaptchaExpire}
              onChange={handleCaptchaChange}
              ref={recaptchaRef}
              sitekey={CONFIG.RECAPTCHA_SITE_KEY}
              className="g-recaptcha rc-anchor-normal ml-[27px] "
            />
            {captchaEmpty && (
              <span className="text-red-500">ReCaptcha is required</span>
            )}
          </>
        )} */}

        <Button
          id="register-button"
          variant="secondary"
          disabled={isLoading || !areAllFieldsValid(validate)}
          className="w-full h-8 px-4 py-1 my-3 bg-text-main hover:bg-text-main/80 text-background-main"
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
      <p className="mt-3 text-xs text-center text-text-paragraph">
        {authLang.register.agreement}{' '}
        <span
          className="font-bold cursor-pointer text-primary-500"
          onClick={() => navigate(`${PUBLIC_ROUTES.TERMS_OF_SERVICE}`)}
        >
          {authLang.register.termsService}
        </span>{' '}
        and{' '}
        <span
          className="font-bold cursor-pointer text-primary-500"
          onClick={() => navigate(`${PUBLIC_ROUTES.PRIVACY_POLICY}`)}
        >
          {authLang.register.privacy}
        </span>
      </p>

      <Button
        id="continue-button-google"
        variant="outline"
        disabled={isLoginLoading || isLoading}
        className={cn(
          'w-full px-4 py-1 h-8 mb-1 mt-3 border border-solid border-stroke-main hover:bg-hover-main text-text-paragraph hover:text-text-paragraph/80',
          // window.location.href.includes('ai-beta') && 'hidden',
        )}
        onClick={() => handleOnSignInWithGoogle()}
      >
        <div className="flex items-center justify-center gap-2">
          <Icon icon="logos:google-icon" />
          {authLang.register.google}
        </div>
      </Button>

      {/* {!window.location.href.includes('ai-beta') && <Divider label="OR" />} */}
      <Divider label="OR" />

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
          'w-full px-4 py-1 mb-2 mt-3 h-8 bg-text-main hover:bg-text-main/80 text-background-main',
          theme === 'light' &&
            'bg-transparent hover:bg-hover-main text-text-paragraph',
        )}
      >
        {authLang.accountExist}
      </Button>
    </div>
  );
};

export default Register;
