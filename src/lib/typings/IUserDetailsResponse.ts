import { IUser } from './IUser';

export type UserDetailsResponse<T> = {
  success: boolean;
  server_response: string;
  data?: T;
};

export type UserData = {
  // _id: string;
  // email: string;
  // first_name: string;
  // last_name: string;
  // address: string;
  // token: string;
  // username: string;
  is_user_verified: boolean;
  // user_status?: any;
  // date_created: string;
  // date_updated?: any;
  salina_plan: Plan;
  bebot_plan: Plan;
  buboy_plan: Plan;
} & IUser;

type Plan = {
  current_postpaid_plan_id?: any;
  current_prepaid_plan_id?: any;
  free_plan_id: string;
};
