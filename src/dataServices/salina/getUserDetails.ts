import { useAxios } from '@/hooks/useAxios';
import { transformPayload } from '@/lib/transformPayload';
import { SALINA } from '@/shared/endpoints/endpoints';
import { useQuery } from 'react-query';
import {
  UserDetailsResponse,
  UserData,
} from '@/lib/typings/IUserDetailsResponse';

const { GET } = useAxios();

const getUserDetails = () => {
  const userDetails = async () => {
    const transformedPayload = transformPayload();

    const data = new FormData();
    data.append('access_token', transformedPayload);

    const response = await GET<UserDetailsResponse<UserData>>({
      url: SALINA.GET_USER_DETAILS,
      params: {
        token: transformedPayload,
      },
    });
    return response.data;
  };

  const displayUserDetails = () => {
    return useQuery({
      queryKey: ['salina_userDetails'],
      queryFn: () => userDetails(),
      staleTime: Infinity,
      cacheTime: Infinity,
    });
  };

  return {
    displayUserDetails,
    userDetails,
  };
};

export default getUserDetails;
