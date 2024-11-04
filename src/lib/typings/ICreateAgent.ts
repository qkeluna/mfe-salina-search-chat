import {
  categorySchema,
  createAgentResponseSchema,
  createAgentSchema,
  createCategorySchema,
  createPersonaSchema,
  getAllCategoryRequestSchema,
  getAllCategoryResponseSchema,
  getAllPersonaRequestSchema,
  getAllPersonaResponseSchema,
  personaSchema,
  updateCategorySchema,
  updatePersonaSchema,
} from '@/schema/agent';
import { z } from 'zod';

export type ICreateAgentRequestPayload = z.infer<typeof createAgentSchema>;
export type ICreateAgentResponsePayload = z.infer<
  typeof createAgentResponseSchema
>;

export type IPersona = z.infer<typeof personaSchema>;
export type IPersonaRequestPayload = z.infer<typeof getAllPersonaRequestSchema>;
export type IPersonaResponsePayload = z.infer<
  typeof getAllPersonaResponseSchema
>;
export type ICreatePersonaRequestPayload = z.infer<typeof createPersonaSchema>;
export interface ICreatePersonaResponsePayload {
  success: boolean;
}

export type IUpdatePersonaRequestPayload = z.infer<typeof updatePersonaSchema>;
export interface IUpdatePersonaResponsePayload {
  success: boolean;
}

export interface IDeletePersonaRequestPayload {
  persona_id: string;
}
export interface IDeletePersonaResponsePayload {
  success: boolean;
}

export type ICategory = z.infer<typeof categorySchema>;
export type ICategoryRequestPayload = z.infer<
  typeof getAllCategoryRequestSchema
>;
export type ICategoryResponsePayload = z.infer<
  typeof getAllCategoryResponseSchema
>;

export type ICreateCategoryRequestPayload = z.infer<
  typeof createCategorySchema
>;
export interface ICreateCategoryResponsePayload {
  success: boolean;
}

export type IUpdateCategoryRequestPayload = z.infer<
  typeof updateCategorySchema
>;
export interface IUpdateCategoryResponsePayload {
  success: boolean;
}

export interface IDeleteCategoryRequestPayload {
  category_id: string;
}
export interface IDeleteCategoryResponsePayload {
  success: boolean;
}
