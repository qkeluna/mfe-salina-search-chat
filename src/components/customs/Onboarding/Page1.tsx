/* eslint-disable import/no-cycle */
import { Input, Label } from '@/components/ui';
import { ONBOARDING } from '@/lib/lang/onboardingLang';
import PersonWaving from '@/assets/onboarding/PersonWaving.svg';
import { useOnboardingStore } from '@/zustand/stores/onboardingStore';

const Page1 = () => {
  const { setOnboardingValues } = useOnboardingStore();
  // const { theme } = useTheme();

  return (
    <div className="flex flex-col items-center justify-center w-full gap-6">
      <img
        src={PersonWaving}
        alt="Person Waving"
        className="fixed bottom-0 left-0"
      />

      <div className="space-y-2 text-center">
        <p className="text-icon-main font-bold text-2xl">
          {ONBOARDING.FirstPage.Heading}
        </p>

        <p className="max-w-xs">{ONBOARDING.FirstPage.SubHeading}</p>
      </div>

      <div className="space-y-1 w-full max-w-xs">
        <Label className="self-start">Tell us your name</Label>
        <Input
          onChange={(e) => {
            setOnboardingValues({ firstName: e.target.value });
          }}
          placeholder="name"
        />
      </div>
    </div>
  );
};

export default Page1;
