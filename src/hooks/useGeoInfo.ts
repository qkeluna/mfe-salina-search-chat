import { IIPInfoResponse } from '@/lib/typings/IGeolocation';
import { useLogStore } from '@/zustand/stores/logStore';
import axios, { AxiosError } from 'axios';
import { useQuery } from 'react-query';

/**
 * Fetches geolocation information based on the user's IP address.
 *
 * Features:
 * - Caches data in localStorage for 24 hours
 * - Prevents redundant API calls
 * - Handles 429 rate limit errors
 * - Integrates with global log store
 *
 * @returns {IIPInfoResponse | undefined} The geolocation data or undefined if not fetched yet.
 */
export const useGeoInfo = () => {
  const {
    logsParameter,
    setLogsParameter,
    setLastFetchTimestamp,
    shouldRefetch,
  } = useLogStore();

  const { data } = useQuery<IIPInfoResponse, AxiosError>(
    ['geo_info'],
    async () => {
      try {
        const response = await axios.get<IIPInfoResponse>(
          'https://ipapi.co/json/',
          {
            timeout: 10000, // 10 second timeout
          },
        );

        setLogsParameter(response.data);
        setLastFetchTimestamp(Date.now());

        return response.data;
      } catch (err) {
        const axiosError = err as AxiosError;

        // Handle 429 rate limit errors
        if (axiosError.response?.status === 429) {
          console.warn(
            'IP geolocation API rate limit reached. Using cached data if available.',
          );

          // Return cached data if available, otherwise throw
          if (logsParameter) {
            return logsParameter;
          }
        }

        // Log other errors but don't crash the app
        console.error('Failed to fetch geolocation data:', axiosError.message);

        throw err;
      }
    },
    {
      enabled: shouldRefetch(), // Only fetch if cache is stale or missing
      staleTime: 24 * 60 * 60 * 1000, // 24 hours
      cacheTime: 24 * 60 * 60 * 1000, // 24 hours
      retry: (failureCount, err) => {
        if ((err as AxiosError).response?.status === 429) {
          return false;
        }
        // Retry other errors up to 2 times
        return failureCount < 2;
      },
      retryDelay: (attemptIndex) => {
        return Math.min(1000 * 2 ** attemptIndex, 10000);
      },
    },
  );

  // Return cached data from store if available, otherwise return fresh data
  return logsParameter || data;
};
