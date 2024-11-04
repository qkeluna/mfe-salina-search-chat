import { useAxios } from '@/hooks/useAxios';
import { SALINA } from '@/shared/endpoints/endpoints';
import { UserDetailsResponse } from '@/lib/typings/IUserDetailsResponse';
import { transformPayload } from '@/lib/transformPayload';

const { POST } = useAxios();

type WorkInfoProps = {
  company_name: string;
  role: string;
};

type OnBoardingPayloadProps = {
  first_name: string;
  user_account_type: string;
  work_info?: WorkInfoProps;
  interests?: string[];
  discovered_from_platform?: string[];
};

export const onBoardingService = () => {
  const postOnboardingDetails = (payload: OnBoardingPayloadProps) => {
    const transformedPayload = transformPayload(payload);

    const data = new FormData();
    data.append('token', transformedPayload);

    const response = POST<UserDetailsResponse<OnBoardingPayloadProps>>({
      url: SALINA.ONBOARDING.POST_DETAILES,
      data,
      // @ts-ignore
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response;
  };
  return {
    postOnboardingDetails,
  };
};
