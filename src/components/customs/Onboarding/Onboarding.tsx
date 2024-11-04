/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/no-array-index-key */
import { Button } from '@/components/ui';
import { ONBOARDING } from '@/lib/lang/onboardingLang';
import { CONFIG } from '@/config/config';
import sign from 'jwt-encode';
import { useAuthStore } from '@/zustand/stores/authStore';
import { onBoardingService } from '@/dataServices/salina/onBoardingService';
import { useMutation } from 'react-query';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import { toastLang } from '@/lib/lang/toastLang';
import { toast } from '@/components/ui/use-toast';
import { useOnboardingStore } from '@/zustand/stores/onboardingStore';

const Onboarding = () => {
  // const [activeIndex, setActiveIndex] = useState(0);

  const { user } = useAuthStore();
  const { onBoardingValues } = useOnboardingStore();

  const { postOnboardingDetails } = onBoardingService();
  const { mutateAsync: onboardingMutation, isLoading: onboardingLoading } =
    useMutation(postOnboardingDetails);

  // const updateIndex = (newIndex: number) => {
  //   if (newIndex < 0) {
  //     setActiveIndex(0);
  //     return;
  //   }
  //   if (newIndex >= ONBOARDING.PAGES.length) {
  //     setActiveIndex(ONBOARDING.PAGES.length - 1);
  //     return;
  //   }
  //   setActiveIndex(newIndex);
  // };

  const handleNavigate = () => {
    const signedToken = sign(
      { access_token: user.token },
      CONFIG.ACCESS_SECRET
    );

    if (CONFIG.SALINA_TRANSCODER_URL) {
      window.location.href = `${CONFIG.SALINA_TRANSCODER_URL}?token=${signedToken}`;
    }
  };

  const handleWalkthroughDone = async () => {
    const { firstName, userType } = onBoardingValues;

    const onBoardingPayload = {
      first_name: firstName,
      user_account_type: userType,
      // work_info: {
      //   company_name: companyName,
      //   role,
      //   work,
      // },
      // interests,
      // discovered_from_platform: platforms,
    };

    // const { clearStorage } = useOnboardingStore.persist;

    try {
      await onboardingMutation(onBoardingPayload);
      handleNavigate();

      // setUser(newUsername);

      // clearStorage();
    } catch (errorResponse) {
      const { message, serverResponse } =
        extractServerErrorMessage(errorResponse);

      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: message || serverResponse || 'Onboarding Error',
      });
    }
  };

  return (
    <div className="mt-2 max-h-[80vh] scrollbar">
      {ONBOARDING.PAGES.length > 0 && (
        <div key={`Onboarding-item-${ONBOARDING.PAGES[0].id}`} className="">
          {ONBOARDING.PAGES[0].page}
        </div>
      )}

      <div className="flex justify-center items-center mt-6">
        <Button
          id="next-button-onboarding"
          onClick={handleWalkthroughDone}
          disabled={onboardingLoading}
        >
          Continue
        </Button>
      </div>
    </div>
  );
};

export default Onboarding;
