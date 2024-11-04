import { Google } from '@/assets/icons';
import EmailVerifyCard from '@/components/customs/EmailVerify/EmailVerifyCard';
import Heading from '@/components/customs/Typography/Heading';
import { Button } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { verificationService } from '@/dataServices/auth/verification';
import { authLang } from '@/lib/lang/authLang';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import { COMMON } from '@/shared/common/common';
import { useEffect, useState } from 'react';
import { useMutation } from 'react-query';
import { useLocation, useNavigate } from 'react-router-dom';

const Verify = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { state } = location;

  // countdown
  const lsCountdown = localStorage.getItem('countdown');
  const [countdown, setCountdown] = useState<number>(Number(lsCountdown) || 60);

  // resend verification
  const { resendEmailVerification } = verificationService();
  const { mutateAsync: resendEmailVerificationMutation } = useMutation(
    resendEmailVerification,
  );

  const isGmailUser = state?.email?.toLowerCase().endsWith('@gmail.com');

  const handleResend = async () => {
    const payload = {
      email: location.state.email,
      app_source: COMMON.APP_SOURCE,
    };

    try {
      await resendEmailVerificationMutation(payload);
      toast({
        variant: 'success',
        title: toastLang.success,
        description: authLang.verify.step(state?.email),
      });
      setCountdown(60);
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenGmail = () => {
    window.open('https://mail.google.com', '_blank', 'noopener,noreferrer');
  };

  useEffect(() => {
    if (!state?.email) {
      navigate(AUTH_ROUTES.REGISTER);
    }
  }, [state]);

  useEffect(() => {
    if (state?.path === 'login' || state?.path === 'register') {
      handleResend();
    }
  }, [state]);

  useEffect(() => {
    if (countdown === 0) return;
    const count = countdown - 1;
    const test = setInterval(() => {
      setCountdown(count);
      localStorage.setItem('countdown', count.toString());
    }, 1000);
    // eslint-disable-next-line consistent-return
    return () => clearInterval(test);
  }, [countdown]);

  return (
    <div className="rounded-md bg-card-main shadow-md w-auto h-auto p-[1.563rem] select-none text-text-paragraph">
      <div className="flex flex-col items-center justify-center gap-2">
        <Heading className="font-bold" level={4}>
          {authLang.verify.heading}
        </Heading>
      </div>
      <EmailVerifyCard />
      <div className="flex w-full gap-2 mt-3">
        {isGmailUser && (
          <Button
            id="back-to-login-button-verify"
            onClick={handleOpenGmail}
            className="w-full col-span-1 px-4 py-1 text-sm"
            variant="secondary"
          >
            <span className="flex items-center justify-center w-full gap-2">
              <Google classname="size-4" />
              Open Gmail
            </span>
          </Button>
        )}
        <Button
          id="resend-button-verify"
          className={cn(
            'col-span-1 px-4 py-1 text-sm md:col-span-2 w-fit',
            !isGmailUser && 'w-full',
          )}
          variant="outline"
          onClick={handleResend}
          disabled={countdown > 0}
        >
          Resend Email {countdown !== 0 ? `in (${countdown})` : null}
        </Button>
      </div>
    </div>
  );
};

export default Verify;
