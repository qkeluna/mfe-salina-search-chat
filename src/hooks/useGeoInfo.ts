import { IIPInfoResponse } from '@/lib/typings/IGeolocation';
import axios from 'axios';
import { useState } from 'react';
import { useQuery } from 'react-query';

export const useGeoInfo = () => {
  const [responseData, setResponseData] = useState<IIPInfoResponse>();
  const [fetched, setFetched] = useState(false);

  useQuery(
    ['geo_info'],
    () =>
      axios.get<IIPInfoResponse>('https://ipapi.co/json/').then((response) => {
        setResponseData(response.data);
        setFetched(true);
      }),
    {
      enabled: !fetched,
      staleTime: Infinity,
      cacheTime: Infinity,
    },
  );

  return responseData;
};
