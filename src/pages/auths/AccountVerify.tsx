/* eslint-disable consistent-return */
/* eslint-disable no-nested-ternary */
import { AnimatedLoader } from '@/components/customs/AnimatedLoader/AnimatedLoader';
import Heading from '@/components/customs/Typography/Heading';
import SubHeading from '@/components/customs/Typography/SubHeading';
import { verificationService } from '@/dataServices/auth/verification';
import { authLang } from '@/lib/lang/authLang';
import { errorLang } from '@/lib/lang/errorLang';
import { IUser } from '@/lib/typings/IUser';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useEffect, useState } from 'react';
import {
  AiFillCheckCircle,
  AiFillExclamationCircle,
  AiFillInfoCircle,
} from 'react-icons/ai';
import { useLocation, useNavigate } from 'react-router-dom';

interface IContent {
  status: 'loading' | 'success' | 'info' | 'failed';
  title: string;
  message: string;
}

const AccountVerify = () => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const { setUser, setSalinaToken } = useAuthStore();

  const params = new URLSearchParams(search);
  const token = params.get('token');

  const { verify } = verificationService();
  const {
    data: verifyData,
    isLoading,
    isSuccess,
    isError,
  } = verify(token as string);

  const [content, setContent] = useState<IContent>({
    status: 'loading',
    title: authLang.accountVerify.verifiying,
    message: authLang.accountVerify.verifyingMessage,
  });

  const renderIcon = (status: 'loading' | 'success' | 'info' | 'failed') => {
    switch (status) {
      case 'loading':
        return <AnimatedLoader className="text-white" />;
        break;
      case 'info':
        return <AiFillInfoCircle className="text-3xl text-blue-500" />;
        break;
      case 'success':
        return <AiFillCheckCircle className="text-3xl text-green-500" />;
        break;
      case 'failed':
        return <AiFillExclamationCircle className="text-3xl text-red-500" />;
        break;
      default:
        break;
    }
  };

  //   const [status, setStatus] = useState<
  //     'loading' | 'success' | 'info' | 'failed'
  //   >('loading');
  //   const [title, setTitle] = useState(authLang.accountVerify.verifiying);
  //   const [message, setMessage] = useState<string>(
  //     'Verifying your account. Please wait',
  //   );

  useEffect(() => {
    if (token && isLoading) {
      setContent((prev) => ({ ...prev, status: 'loading' }));
    } else if (isSuccess) {
      setContent({
        status: 'success',
        title: authLang.accountVerify.verified,
        message: verifyData?.server_response || authLang.accountVerify.success,
      });

      if (verifyData?.data && !Array.isArray(verifyData.data)) {
        setUser(verifyData.data as IUser);
        navigate(MAIN_ROUTES.HOME);
        setSalinaToken({
          access_token: verifyData?.data?.access_token!,
          refresh_token: verifyData?.data?.refresh_token!,
        });
      } else {
        navigate(AUTH_ROUTES.LOGIN);
      }
    } else if (isError) {
      setContent((prev) => ({
        ...prev,
        status: 'failed',
        message: 'errorLang.verifyError',
      }));
    } else {
      setContent({
        status: 'failed',
        title: errorLang.failedVerify,
        message: errorLang.verifyTokenError,
      });
    }
  }, [isLoading, isSuccess, isError, token]);

  return (
    <div className="rounded-md bg-card-main shadow-md w-[25rem] h-auto p-[1.563rem] select-none">
      <div className="flex justify-center gap-4 m-2">
        {renderIcon(content.status)}
      </div>
      <div className="flex flex-col items-center justify-center gap-2">
        <Heading className="font-bold" level={4}>
          {content.title}
        </Heading>
        <SubHeading className="text-text-paragraph" level={6}>
          {content.message}
        </SubHeading>
      </div>
      {/* <Button
        id="back-to-login-button-verify"
        variant="outline"
        className=" w-full px-4 py-1 h-8 font-semibold text-sm mt-10 bg-text-main hover:bg-text-main/80 text-background-main"
        onClick={() => navigate(AUTH_ROUTES.LOGIN)}
      >
        {authLang.backToLogin}
      </Button> */}
    </div>
  );
};

export default AccountVerify;
