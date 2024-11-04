/* eslint-disable import/no-extraneous-dependencies */
import { UserSchema } from '@/schema/user';
import { z } from 'zod';

export type IUser = z.infer<typeof UserSchema>;
