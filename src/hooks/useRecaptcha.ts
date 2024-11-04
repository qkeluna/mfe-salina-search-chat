import { useEffect, useState } from 'react';
import { useMutation } from 'react-query';
import { CONFIG } from '@/config/config';
import { captchaService } from '@/dataServices/auth/captcha';
import { toast } from '@/components/ui/use-toast';

declare global {
  interface Window {
    grecaptcha: {
      ready: (callback: () => void) => void;
      execute: (
        siteKey: string,
        options: { action: string },
      ) => Promise<string>;
    };
  }
}

export const useReCAPTCHA = () => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isVerified, setIsVerified] = useState(false);

  const { captcha } = captchaService();
  const { mutateAsync: mutateCaptcha } = useMutation(captcha);

  useEffect(() => {
    const loadReCaptchaScript = () => {
      const script = document.createElement('script');
      script.src = `https://www.google.com/recaptcha/api.js?render=${CONFIG.RECAPTCHA_SITE_KEY}`;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        window.grecaptcha.ready(() => {
          setIsLoaded(true);
        });
      };
      document.body.appendChild(script);
    };

    loadReCaptchaScript();

    return () => {
      // Clean up script tag on component unmount
      const script = document.querySelector(
        `script[src^="https://www.google.com/recaptcha/api.js"]`,
      );
      if (script) {
        document.body.removeChild(script);
      }
    };
  }, []);

  const executeCaptcha = async (
    action: string,
  ): Promise<number | undefined> => {
    if (!isLoaded) {
      // console.error('reCAPTCHA has not loaded yet.');
      return undefined;
    }

    try {
      const token = await window.grecaptcha.execute(CONFIG.RECAPTCHA_SITE_KEY, {
        action,
      });

      await mutateCaptcha({ captcha: token });
      setIsVerified(false);
      return undefined;
    } catch (error) {
      setIsVerified(false);
      toast({
        title: 'Error',
        description: 'Failed to verify captcha',
        variant: 'destructive',
      });
      return undefined;
    }
  };

  return {
    isLoaded,
    isVerified,
    executeCaptcha,
  };
};
