/* eslint-disable import/no-extraneous-dependencies */
import { get, set, del, clear } from 'idb-keyval';

export const IDBFactory = {
  getItem: async (name: string) => {
    if (typeof indexedDB === 'undefined') return null;
    const value = await get(name);
    return value || null;
  },
  setItem: async (name: string, value: any) => {
    if (typeof indexedDB === 'undefined') return;
    set(name, value);
  },
  removeItem: async () => {},
  deleteItem: async ({ keys }: { keys: String[] }) => {
    keys.forEach((element) => {
      del(`${element}`);
    });
  },

  clearItems: async () => {
    clear();
  },
};
