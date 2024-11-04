import {
  folderAgentSchema,
  folderSchema,
  getFolderRequestSchema,
  getFolderResponseSchema,
} from '@/schema/agent';
import { z } from 'zod';

export type IAgentFolderRequestPayload = z.infer<typeof getFolderRequestSchema>;
export type IAgentFolderResponsePayload = z.infer<
  typeof getFolderResponseSchema
>;
export type IAgentFolder = z.infer<typeof folderSchema>;
export type IAgentFolderDetails = z.infer<typeof folderAgentSchema>;
