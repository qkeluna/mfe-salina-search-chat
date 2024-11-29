import {
  downloadDocsAsDocxRequestSchema,
  downloadDocsAsDocxResponseSchema,
  downloadDocsAsPDFRequestSchema,
  downloadDocsAsPDFResponseSchema,
  downloadDocsAsTxtRequestSchema,
  downloadDocsAsTxtResponseSchema,
} from '@/schema/bebot';
import { z } from 'zod';

export type IDownloadDocsAsPDFRequestPayload = z.infer<
  typeof downloadDocsAsPDFRequestSchema
>;

export type IDownloadDocsAsPDFResponsePayload = z.infer<
  typeof downloadDocsAsPDFResponseSchema
>;

export type IDownloadDocsAsTxtRequestPayload = z.infer<
  typeof downloadDocsAsTxtRequestSchema
>;

export type IDownloadDocsAsTxtResponsePayload = z.infer<
  typeof downloadDocsAsTxtResponseSchema
>;

export type IDownloadDocsAsDocxRequestPayload = z.infer<
  typeof downloadDocsAsDocxRequestSchema
>;
export type IDownloadDocsAsDocxResponsePayload = z.infer<
  typeof downloadDocsAsDocxResponseSchema
>;
