/* eslint-disable no-useless-escape */
export const MAXIMUM_UPLOADS = 2;
export const MAXIMUM_CHARACTERS_CLOSECAPTION = 120;
export const MAXIMUM_FILES_UPLOADS = 1;
export const MAXIMUM_FILES = 10;
export const MAXIMUM_LINKS = 10;
export const MAX_FILE_SIZE_MB = 25; // file upload
export const FOLDERS_LIMIT = 15; // * limit for infinite folders rendering (every page render)
export const FILES_LIMIT = 12; // * limit for infinite files rendering (every page render )
export const MINIMUM_DURATION = 30;
export const YT_VIDEO_DETAILS_API = 'https://www.youtube.com/oembed?url=';
export const TIMESTAMP_FORMTAT_REGEX = /^\d{2}:\d{2}:\d{2}\.\d{3}$/;

// export const URL_REGEX =
//   /^(?:(?:(?:https?:)?\/\/)?(?:www|m)\.)?(?:(?:youtube\.com|youtu.be)|)(?:\/(?:[\w\-]+\?v=|embed\/|v\/)?)([\w\-]+)(\S+)?|(?:https?:\/\/)?(?:www\.)?soundcloud\.com\/([a-zA-Z0-9-_]+)\/?(?:\/sets\/([a-zA-Z0-9-_]+))?|(?:https?:\/\/)?(?:www\.)?mixcloud\.com\/((?!live)[a-zA-Z0-9-_]+)\/([a-zA-Z0-9-_]+)\/?|(https?:\/\/)?(www\.)?(music\.)?youtube\.com\/(watch\?v=|playlist\?list=)([a-zA-Z0-9_-]+)(\S+)?$/;

export const URL_REGEX =
  /^((https:\/\/)?(www|m|music)\.youtube\.com\/watch\?v=[a-zA-Z0-9_-]{11})|^((https:\/\/)?(www\.)?soundcloud\.com\/([a-zA-Z0-9-_]+)\/(sets)\/([a-zA-Z0-9-_]+))$|^((https:\/\/)?(www)\.mixcloud\.com\/((?!live)[a-zA-Z0-9-_]+)\/([a-zA-Z0-9-_]+)(\/)?)$/;

// get all character including line breaks
// /^([\s\S]*)?(?=\s*"marker":\s*"End of Sources"*)/;
// ([\s\S]*)End of Sources"*

export const FOOTNOTES_REGEX =
  /^([\s\S]*)?(?=\s*"marker":\s*"End of Sources"*)/;

export const FOOTNOTES_CONTAINER_REGEX = /\[\d+\]\s*:\s*#\s*\((\d+)\)/g;

export const EXTENSION_NAME_REGEX = /\.[^.]*$/g;

export const MARKDOWN_CLEANUP_REGEX =
  /(\*|_){1,3}|`{1,3}[\s\S]*?`{1,3}|#{1,6}\s|(\[([^\]]+)\]\([^\)]+\))|(\[([^\]]+)\]\[[^\]]+\])|^\s*[-*+]\s|^\s*\d+\.\s|^\s*>\s|~~|<[^>]+>|!\[[^\]]*\]\([^)]+\)|\|[-:\s|]*\n|\|(?:\s*[-|]+\s*)+\|?|\|/gm;

//  (?:https?:\/\/)?tunein\.com\/podcasts\/[a-zA-Z0-9-]+\/[a-zA-Z0-9-]+\/\?topicId=\d+?\/?
// (?:https?:\/\/)?(?:www\.)?bbc\.co\.uk\/sounds\/play\/?[A-Za-zÀ-ȕ0-9(),-_., ]+?
// (?:https?:\/\/)?(?:www\.)?facebook\.com\/(?:[a-zA-Z0-9.]+\/)?([a-zA-Z0-9.]+)
// |(?:https?:\/\/)?(?:www\.)?twitch\.tv\/([a-zA-Z0-9_]{4,25})
// (?:https?:\/\/)?(?:www\.)?vimeo\.com\/(?:channels\/[a-zA-Z0-9-_]+\/)?([0-9]+)|
// |(?:https?:\/\/)?(?:www\.)?([a-zA-Z0-9]+\.)?wistia\.com\/(medias\/)?([a-zA-Z0-9]+)
// (?:https?:\/\/)?(?:www\.)?dailymotion\.com\/video\/([a-zA-Z0-9]+)(?:_[a-zA-Z0-9]+)?|
// |(?:https?:\/\/)?(www\.)?spreaker\.com\/episode\/[a-zA-Z0-9!@#$%^&*()\-_=+[\]{};:'",.<>/?]+?
// /^(https?:\/\/)?(www\.)?(youtube\.com|youtu\.be|reddit\.com|tiktok\.com|arxiv\.org)\//i;
export const LINK_REGEX =
  /^((https:\/\/)?(www|m|music)\.youtube\.com\/watch\?v=[a-zA-Z0-9_-]{11})$|^((https:\/\/)?(www\.)?reddit\.com\/r\/[a-zA-Z0-9-_]+\/comments\/[a-zA-Z0-9-_]+\/[a-zA-Z0-9-_]+)|^((https:\/\/)?(www\.)?tiktok\.com\/)|^((https:\/\/)?(www\.)?arxiv\.org\/[a-zA-Z0-9-_/]*)$/;

export const MAX_LANG_PER_COL = 15;
export const MAX_RETRY_TRANSLATE = 10;
export const MAX_RETRY = 20;
export const REDIRECT_TIMEOUT = 6000;

export const TRANSCRIPT_YT = 'youtube_link';

export const transcriptionTabs = {
  CLOSECAPTION: 'closecaption',
  TRANSCRIPT: 'transcript',
};

export const playerConfig = {
  youtube: {
    playerVars: {
      rel: 0,
    },
  },
  // file: {
  //   attributes: {
  //     crossOrigin: 'anonymous',
  //   },
  //   forceHLS: true,
  // },
  twitch: {
    options: {
      parent: [
        'localhost',
        'transcribe-staging.salina.page',
        'transcribe.salina.page',
      ],
    },
  },
  facebook: {
    attributes: {
      // width: '100%',
      // innerHeight: '100%',

      // width: '100%',
      // innerHeight: '100%',

      style: {
        width: '100px',
      },
    },
    appId: `${Math.random() * 999}`,
  },
  mixcloud: {
    options: {
      open: true,
    },
  },
};

// chatpayloads for buboy agent chat
export const initialChatPayloads = {
  message: '',
  chatThreadId: '',
  agentId: '',
  model: 'gpt-4',
  platform: 'bebot',
  mode: 'search',
  is_ai_search: false,
  remaining_tokens: 100000,
  user_id: '',
  selected_focus: undefined,
};

export const chatInitialValues = {
  chatScrapedLinks: [],
  conversation: undefined,

  latestChat: undefined,
  activeBot: undefined,

  fileStatus: undefined,
  chatJoinedTextResponse: '',
  chatMessage: '',

  replyCount: 0,
  fileProgress: undefined,

  progressLoading: false,
  botIsTyping: false,
  doneTyping: true,
  requestIsFeedback: false,
  isShare: false,
  isScrollRefetch: false,

  refetch: () => {},
};

export const shareInitialValues = {
  shareModalOpen: false,
  isShareMode: false,
  shareLink: '',
};

const personaInitialValues = {
  date_created: '',
  date_updated: '',
  is_default: false,
  persona_name: '',
  prompt: '',
  user_id: '',
  _id: '',
};

export const agentInitialValue: any = {
  _id: '',
  agent_name: '',
  agent_description: '',
  prompt: '',
  model: '',
  is_suggest_replies: false,
  date_created: '',
  date_upload: '',
  chat_thread_id: '',
  agent_shared_by: '',
  default_agent: false,
  folder_id: '',
  avatar: '',
  agent_tags: [],
  is_public: false,
  user_id: '',
  agent_share_count: 0,
  agent_likes_count: 0,
  img_link: '',
  created_by: '',
  percentage: 0,
  status: '',
  agent_type: '',
  // status: 'agent_processing' || 'Success',
  // agent_type: 'chat_bot' || 'instruct_bot',
  persona: personaInitialValues,
  welcome_message: '',
  is_clonable: false,
  share_id: '',
  prompt_variables: '',
  reference_files: [],
  role: '',
  shared_with: [],
  agent_total_likes: 0,
  agent_daily_likes: 0,
  agent_total_mission: 0,
  agent_daily_mission: 0,
  agent_total_share: 0,
  agent_total_view: 0,
};

export const carouselTranslateAmount = 200; // px value

const sortByDate = [
  {
    value: 'date-updated-desc',
    label: 'Latest',
  },
  {
    value: 'date-created-asc',
    label: 'Oldest',
  },
];

export const SortAgents = [
  {
    value: 'agent-name-asc',
    label: 'A - Z',
  },
  {
    value: 'agent-name-desc',
    label: 'Z - A',
  },

  ...sortByDate,
];

export const SortChatroom = [
  {
    value: 'chatroom-name-asc',
    label: 'A - Z',
  },
  {
    value: 'chatroom-name-desc',
    label: 'Z - A',
  },

  ...sortByDate,
];

export const SortProjects = [
  {
    value: 'project-name-asc',
    label: 'A - Z',
  },
  {
    value: 'project-name-desc',
    label: 'Z - A',
  },

  ...sortByDate,
];

export const SortFolder = [
  {
    value: 'folder-name-asc',
    label: 'A - Z',
  },
  {
    value: 'folder-name-desc',
    label: 'Z - A',
  },

  ...sortByDate,
];

export const FILE_TYPES = ['docx', 'pptx', 'pdf', 'xlsx', 'txt'];

export const supportedFormats = [
  'mp4',
  'mov',
  'flv',
  'aac',
  'm4a',
  'm4v',
  'avi',
  'ogg',
  'ogv',
  'wav',
  'webm',
  'wmv',
];

export const AUDIO_FILES = [
  'AAC',
  'FLAC',
  'FLV',
  'M4A',
  'M4V',
  'MP3',
  'OGG',
  'WAV',
];

/**
 * Keywords to check if the chat response process in activity sidebar is done
 */
export const processDoneKeywords = [
  'ready',
  'done',
  'finished',
  'complete',
  'generated successfully',
];

/**
 * Keywords to check if the chat response process in activity sidebar is generating a response
 */
export const processGeneratingKeywords = [
  'Generating',
  'Formulating',
  'Preparing',
  'Composing',
  'Creating',
  'Crafting',
  'Associating',
  'Generate',
  'formulate',
  'compose',
  'appropriate',
  'working',
  'together',
  'thoughts',
  'thinking',
  'through',
  'crafting',
];

export const SIDEBAR_ICONS = ['activity-tracker', 'agents'];
