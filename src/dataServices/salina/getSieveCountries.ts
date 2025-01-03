import { useAxios } from '@/hooks/useAxios';
import { useQuery } from 'react-query';

const { GET } = useAxios();

export const useSieveSupportedLanguages = () => {
  const getSieveSupportedLanguagesDao = async () => {
    const response = await GET<any>({
      url: `${window.location.origin}${import.meta.env.BASE_URL}/sieve.json`,
    });
    return response.data;
  };

  const getSieveSupportedLanguages = () => {
    return useQuery(['sieve'], () => getSieveSupportedLanguagesDao(), {
      staleTime: Infinity,
    });
  };

  return {
    getSieveSupportedLanguages,
  };
};
