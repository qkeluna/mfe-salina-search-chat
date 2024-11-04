import { ChatBubbleIcon, Folder } from '@/assets/icons';
import Note from '@/assets/icons/Note';
import { MAIN_ROUTES } from '@/routings/mainRoutes';

export const emptyDashboardLang = {
  Page: {
    Chats: {
      icon: (
        <ChatBubbleIcon className="size-6 text-[#050505] stroke-[#050505]" />
      ),
      heading: 'No chats created',
      label: 'You don’t have any chats yet, start a',
      cta: 'new chat here.',
      link: MAIN_ROUTES.HOME,
    },
    Notes: {
      icon: <Note className="size-6" />,
      heading: 'No notes created',
      label: 'You don’t have any notes yet, start',
      cta: 'creating a content.',
    },
    Files: {
      icon: <Folder />,
      heading: 'No files uploaded',
      label: 'It looks like you don’t have any files yet, start',
      cta: 'uploading a file.',
      link: '',
    },
  },
};
