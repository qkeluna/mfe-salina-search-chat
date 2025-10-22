import { noteSchema } from '@/schema/bebot';
import { ResponseMetaPaginationSchema } from '@/schema/common';
import { z } from 'zod';

export interface IGetNotesResponsePayload {
  success: boolean;
  server_response: string;
  data: z.infer<typeof noteSchema>[];
  metadata: z.infer<typeof ResponseMetaPaginationSchema>;
}

export interface IUpdateNoteFilesPayload {
  id: string;
  action: string;
  file_ids?: string[];
  worknote_ids?: string[];
}
