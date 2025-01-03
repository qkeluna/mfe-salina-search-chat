import { useAxios } from '@/hooks/useAxios';
import { useQuery } from 'react-query';

const { GET } = useAxios();

export const useYandexCountries = () => {
  const getYandexSupportedLanguagesDao = async () => {
    const response = await GET<any>({
      url: `${window.location.origin}${import.meta.env.BASE_URL}/yandex.json`,
    });
    return response.data;
  };

  const getYandexSupportedLanguages = () => {
    return useQuery(['yandex'], () => getYandexSupportedLanguagesDao(), {
      staleTime: Infinity,
    });
  };

  return {
    getYandexSupportedLanguages,
  };
};
