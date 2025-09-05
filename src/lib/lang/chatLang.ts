import { MAIN_ROUTES } from '@/routings/mainRoutes';

export const chatLang = {
  share: `Kindly be aware that if you choose to share this conversation,
                it will become visible to the public, and others might be able
                to access its contents.`,

  links: [
    { label: 'Document', path: 'chat' },
    { label: 'Translate', path: 'translate', disabled: false },
    {
      label: 'Make with Salina',
      path: MAIN_ROUTES.DOCUMENT.MAKE_WITH_SALINA,
      disabled: false,
    },
  ],

  translate: {
    heading: 'Start translating your file',
    subheading: 'Select a language to translate to',
  },

  upload: `The file is still being processed. Please wait for it to complete.`,
  fileUploading: `Processing file`,
};
