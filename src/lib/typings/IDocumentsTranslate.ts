import {
  translateDocsMDRequestSchema,
  translateProgressResponseSchema,
  translateDocsRequestSchema,
  translateDocsResponseSchema,
  updateTranslatedDocsRequestSchema,
  paginatedTranslateDocsRequestSchema,
  paginatedTranslateDocsResponseSchema,
  translateDocsProgressRequestSchema,
  editTranslateProgressResponseSchema,
} from '@/schema/bebot';
import { z } from 'zod';

export type IDocumentsTranslateRequest = z.infer<
  typeof translateDocsRequestSchema
>;

export type IDocumentsTranslateProgressRequest = z.infer<
  typeof translateDocsProgressRequestSchema
>;

export type IDocumentsTranslateResponse = z.infer<
  typeof translateDocsResponseSchema
>;

export type IDocumentsTranslateMDRequest = z.infer<
  typeof translateDocsMDRequestSchema
>;

export type ITranslateProgressResponse = z.infer<
  typeof translateProgressResponseSchema
>;

export type IEditTranslateProgressResponse = z.infer<
  typeof editTranslateProgressResponseSchema
>;

export type IUpdateTranslatedDocsRequest = z.infer<
  typeof updateTranslatedDocsRequestSchema
>;

export type IPaginatedTranslateDocsRequest = z.infer<
  typeof paginatedTranslateDocsRequestSchema
>;

export type IPaginatedTranslateDocsResponse = z.infer<
  typeof paginatedTranslateDocsResponseSchema
>;
