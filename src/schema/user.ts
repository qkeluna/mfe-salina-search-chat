/* eslint-disable import/no-extraneous-dependencies */
import { z } from 'zod';

export const UserSchema = z.object({
  _id: z.string(),
  email: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  address: z.string(),
  token: z.string(),
  access_token: z.string(),
  refresh_token: z.string(),
  google_access_token: z.string().nullable().optional(),
  id_token: z.string().nullable().optional(),
  is_user_verified: z.boolean(),
  account_type: z.string(),
  user_status: z.string(),
  date_created: z.string(),
  date_update: z.string().nullable().optional(),
  username: z.string(),
  salina_walkthrough: z.boolean().optional(),
  profile_image: z.any().optional(),
  discovered_from_platform: z.array(z.string().optional()).optional(),
  user_account_type: z.string().optional(),
  interests: z.array(z.string().optional()).optional(),
  work_info: z
    .object({
      company_name: z.string(),
      role: z.string(),
    })
    .optional(),
  is_gmail_account_linked: z.boolean(),
  is_google_calendar_account_linked: z.boolean(),
});
