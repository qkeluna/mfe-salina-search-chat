/* eslint-disable import/no-extraneous-dependencies */
import { ResponseSchema } from '@/schema/common';
import { UserSchema } from '@/schema/user';
import { UseQueryOptions } from 'react-query';
import { z } from 'zod';

export type IResponse = z.infer<typeof ResponseSchema>;
export interface VerifyResponse extends Omit<IResponse, 'data'> {
  data?: z.infer<typeof ResponseSchema>['data'] | z.infer<typeof UserSchema>;
}

export type IUseQueryOptions<T> = Omit<
  UseQueryOptions<T>,
  | 'refetchInterval'
  | 'refetchOnWindowFocus'
  | 'refetchOnReconnect'
  | 'refetchOnMount'
  | 'useErrorBoundary'
  | 'onFetch'
  | 'context'
  | 'behavior'
>;
