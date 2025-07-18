import Icon from '@/assets/icons/Icon';
import { MAIN_ROUTES } from '@/routings/mainRoutes';

export const emptyDashboardLang = {
  Page: {
    Chats: {
      icon: (
        <Icon.ChatBubbleIcon className="size-6 text-[#050505] stroke-[#050505]" />
      ),
      heading: 'No chats created',
      label: 'You don’t have any chats yet, start a',
      cta: 'new chat here.',
      link: MAIN_ROUTES.HOME,
    },
    ChatsCollection: {
      icon: (
        <Icon.ChatBubbleIcon className="size-6 text-[#050505] stroke-[#050505]" />
      ),
      heading: 'No chats created',
      label: 'You don’t have any chats yet, add a',
      cta: 'chatroom here.',
    },
    Notes: {
      icon: <Icon.Note className="size-6 text-[#050505] stroke-[#050505]" />,
      heading: 'No notes created',
      label: 'You don’t have any notes yet, start',
      cta: 'creating a content.',
    },
    Files: {
      icon: <Icon.Folder className="size-6 text-[#050505] stroke-[#050505]" />,
      heading: 'No files uploaded',
      label: 'It looks like you don’t have any files yet, start',
      cta: 'uploading a file.',
      link: '',
    },
    Projects: {
      icon: (
        <Icon.FolderLibrary className="size-6 text-[#050505] stroke-[#050505]" />
      ),
      heading: 'No projects created',
      label: 'You don’t have any projects yet, start',
      cta: 'creating a project.',
    },
  },
};
