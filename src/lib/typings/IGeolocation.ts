import { IPInfoResponse, LogsParams } from '@/schema/geolocation';
import { z } from 'zod';

export type IIPInfoResponse = z.infer<typeof IPInfoResponse>;
export type ILogsParams = z.infer<typeof LogsParams>;
