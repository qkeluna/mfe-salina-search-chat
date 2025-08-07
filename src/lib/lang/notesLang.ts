import { MenuItem } from './myFilesLang';

export const notesLang = {
  // Array of sorting options available for notes
  sort: [
    {
      for: 'title',
      label: 'A-Z',
      value: 'title-asc',
    },
    {
      for: 'title',
      label: 'Z-A',
      value: 'title-desc',
    },
    {
      for: 'date',
      label: 'Latest',
      value: 'date-created-desc',
    },
    {
      for: 'date',
      label: 'Oldest',
      value: 'date-created-asc',
    },
    {
      for: 'date',
      label: 'Last Updated',
      value: 'date-updated-desc',
    },
  ] as MenuItem[],
};
