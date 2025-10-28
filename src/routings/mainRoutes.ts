export const MAIN_ROUTES = {
  DEFAULT: '/',
  HOME: '/home',

  // Chat Dashboard
  CHAT_HOMEPAGE: '/chats',

  // Normal Chat
  CHAT: '/chats/chat',

  // Chatroom
  CHATROOM: '/chats/playground/chatroom',

  // Chat With Document
  DOCUMENT: {
    VIEW: '/chats/document',
    CHAT: 'chat',
    TRANSLATE: 'translate',
    MAKE_WITH_SALINA: 'makewithsalina',
  },

  CHAT_WITH_AGENTS: '/chat/agent',

  // Projects
  PROJECTS: {
    DASHBOARD: '/chats/projects',
    WORKSPACE: ':id',
  },

  AGENTS: {
    MY_AGENTS: '/my-agents',
    CREATE_CHAT: '/my-agents/agents/create/chat-bot',
    INSTRUCT_CHAT: '/my-agents/agents/create/instruct-bot',
  },

  FILES: '/files',
  NOTES: '/notes',
  TRANSCRIPTION: '/transcription',
  VIDEO_UPLOAD: '/transcriptions',

  CONNECT: '/connect',
  ACCOUNT_SETTINGS: '/home/account/settings',
  RELEASE_NOTES: '/home/release-notes',
  CREDITS: '/account/credits',
  PRIVACY_POLICY: '/home/privacy-policy',
  TERMS_OF_SERVICE: '/home/terms-of-service',
};
