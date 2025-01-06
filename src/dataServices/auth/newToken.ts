import { IToken } from '@/lib/typings/IAuth';
import { AUTH } from '@/shared/endpoints/endpoints';
import { useAuthStore } from '@/zustand/stores/authStore';
import axios from 'axios';

const newTokenService = () => {
  const { salinaToken } = useAuthStore.getState(); // Make sure to use .getState() to access the state directly

  const getNewToken = async () => {
    const response = await axios.get<IToken>(AUTH.NEW_TOKEN, {
      headers: {
        Authorization: `Bearer ${salinaToken.refresh_token}`,
      },
    });

    return response.data;
  };

  return {
    getNewToken,
  };
};

export default newTokenService;
