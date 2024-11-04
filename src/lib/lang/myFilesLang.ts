export type MenuItem = {
  label: string;
  value: string;
  for: string;
};

export const myFilesLang = {
  createFolderLang: 'Create folder',
  uploadFileLang: 'Upload File',

  emptyCard: {
    heading: 'Upload your file',
    subHeading:
      "Include the files you're currently working on and collaborate with your team.",
    button: 'Upload file',
  },

  menuItem: [
    {
      for: 'name',
      label: 'A-Z',
      value: 'name-asc',
    },
    { for: 'name', label: 'Z-A', value: 'name-desc' },
    { for: 'date', label: 'Oldest', value: 'date-created-asc' },
    { for: 'date', label: 'Latest', value: 'date-created-desc' },
  ] as MenuItem[],

  fileTypes: [
    {
      label: 'All',
      value: 'all',
    },
    {
      label: 'Document',
      value: 'document',
    },
    {
      label: 'Video',
      value: 'video',
    },
    {
      label: 'Audio',
      value: 'audio',
    },
    {
      label: 'Folders',
      value: 'folders',
    },
  ] as MenuItem[],
};
