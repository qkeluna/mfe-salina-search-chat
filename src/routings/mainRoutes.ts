export const MAIN_ROUTES = {
  DEFAULT: '/',
  HOME: '/home',
  CHAT_HOMEPAGE: '/chats',
  CHAT: '/chats/chat',

  DOCUMENT: {
    VIEW: '/document',
    CHAT: 'chat',
    TRANSLATE: 'translate',
    MAKE_WITH_AI: 'makewithai',
  },

  DOCUMENT_VIEW: '/document',
  CHAT_WITH_DOCUMENT: 'chat',
  FILES: '/files',
  NOTES: '/notes',
  CONNECT: '/connect',
  ACCOUNT_SETTINGS: '/account/settings',
  RELEASE_NOTES: '/release-notes',
  CREDITS: '/account/credits',
  AGENTS: {
    MY_AGENTS: '/my-agents',
    DEFAULT: '/agents',
    VIEW_CHAT_BOT: '/agents/chat-bot',
    VIEW_INSTRUCT_BOT: '/agents/instruct-bot',
    CREATE_CHAT: '/agents/create/chat-bot',
    INSTRUCT_CHAT: '/agents/create/instruct-bot',
    CHAT_AGENTS: '/agents/chat',
    EMBED_CHAT_BOT_CUSTOMIZE: '/agents/embed/chat-bot',
    EMBED_INSTRUCT_BOT_CUSTOMIZE: '/agents/embed/instruct-bot',
  },
  CHAT_WITH_AGENTS: '/chat/agent',
  VIDEO: 'video',
  CREATE: 'create',
  CHAT_WITH_VIDEO: 'chat',
  TRANSCRIPTION: '/transcription',
  VIDEO_UPLOAD: '/video',
  VIDEO_TRANSCRIPTION: 'transcription',
  VIDEO_CLOSEDCAPTION: 'closecaption',
  CLOSEDCAPTION: 'closecaption', // transcription outlet
  MAKE_WITH_AI: 'makewithai', // transcription outlet
  SENTENCE: 'sentence', // transcription outlet
  CHAPTER: 'chapter', // transcription outlet

  LEARN: 'learn',
  // learn outlet
  SUMMARY: 'summary',
  CONCEPT_MAP: ':agentName',
  // CHAPTER: 'chapter',
  TOPIC_SENTENCES: 'topic-sentences',
  ANNOTATED_OUTLINE: 'annotated-outline',
  ENTITIES: 'entities',
  SENTIMENT: 'sentiment',
  QUIZ: 'quiz',
  ABSTRACT_AND_CONCLUSION: 'abstract-and-conclusions',

  // end of learn outlet
};
