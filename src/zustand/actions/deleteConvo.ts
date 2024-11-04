/* eslint-disable import/no-cycle */
import { IChat } from '@/zustand/stores/AppEvents';

export const deleteChat = (id: string, set: any, get: any) => {
  const { convo } = get();

  const filteredConvo = convo?.filter((chat: IChat) => chat.chat_id !== id);

  set((state: any) => ({ ...state, convo: filteredConvo }));
};
