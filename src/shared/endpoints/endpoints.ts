import { CONFIG } from '@/config/config';

export const AUTH = {
  CAPTCHA: `${CONFIG.API_URL}/auth/captcha`,
  LOGIN: `${CONFIG.API_URL}/auth/v1/auth/login`,
  REGISTER: `${CONFIG.API_URL}/auth/v1/user/register`,
  VERIFY: `${CONFIG.API_URL}/auth/verify`,
  FORGOT_PASSWORD: `${CONFIG.API_URL}/auth/forgot_password`,
  CHANGE_PASSWORD: `${CONFIG.API_URL}/auth/change_password`,
  LOGOUT: `${CONFIG.API_URL}/auth/logout`,
  UPDATE: `${CONFIG.API_URL}/user/update`,
  RESEND: `${CONFIG.API_URL}/auth/resend_verification`,
  NEW_TOKEN: `${CONFIG.API_URL}/auth/v1/auth/new_tokens`,
};

export const GOOGLE = {
  USER_INFO: import.meta.env.VITE_APP_GOOGLE_USERINFO_API,
};

export const BUBOY = {
  ONBOARDING: {
    STORE_AGENT: `${CONFIG.BUBOY_API_URL}/agents/share/list`,
  },

  AGENTS: {
    HOMEPAGE: `${CONFIG.BUBOY_API_URL}/agents/homepage`,
    LEARN: `${CONFIG.BUBOY_API_URL}/agents/unified_agents`,
    TAGS: `${CONFIG.BUBOY_API_URL}/agents/tags`,
    TAG: `${CONFIG.BUBOY_API_URL}/agents/agent-tags`,
    ALL: `${CONFIG.BUBOY_API_URL_V2}/buboy/agents`,
    CREATE: `${CONFIG.BUBOY_API_URL}/agents/create`,
    UPDATE: `${CONFIG.BUBOY_API_URL}/agents/update`,
    DELETE: `${CONFIG.BUBOY_API_URL}/agents/delete`,
    SHARE: `${CONFIG.BUBOY_API_URL}/agents/share`,
    LIST: `${CONFIG.BUBOY_API_URL}/agents/check_agent`,
    PERSONA: {
      GET_ALL_PERSONA: `${CONFIG.BUBOY_API_URL}/agents/persona`,
      CREATE_PERSONA: `${CONFIG.BUBOY_API_URL}/agents/persona/create`,
      UPDATE_PERSONA: `${CONFIG.BUBOY_API_URL}/agents/persona/update`,
      DELETE_PERSONA: `${CONFIG.BUBOY_API_URL}/agents/persona/delete`,
    },
    CATEGORY: {
      GET_ALL_CATEGORY: `${CONFIG.BUBOY_API_URL}/agents/category`,
      CREATE_CATEGORY: `${CONFIG.BUBOY_API_URL}/agents/category/create`,
      UPDATE_CATEGORY: `${CONFIG.BUBOY_API_URL}/agents/category/update`,
      DELETE_CATEGORY: `${CONFIG.BUBOY_API_URL}/agents/category/delete`,
    },
    STATS: {
      VIEW: `${CONFIG.BUBOY_API_URL}/agents/stats/view`,
      SHARE: `${CONFIG.BUBOY_API_URL}/agents/stats/share`,
      PROMPT: `${CONFIG.BUBOY_API_URL}/agents/stats/prompt`,
    },
    LIKES: `${CONFIG.BUBOY_API_URL}/agents/likes/action`,
    FEEDBACK: `${CONFIG.BUBOY_API_URL}/agents/likes`,
    ALL_FOLDERS: `${CONFIG.BUBOY_API_URL}/agents/folder`,
    CREATE_FOLDER: `${CONFIG.BUBOY_API_URL}/agents/folder/create`,
    UPDATE_FOLDER: `${CONFIG.BUBOY_API_URL}/agents/folder/update`,
    DELETE_FOLDER: `${CONFIG.BUBOY_API_URL}/agents/folder/delete`,
    REMOVE_AGENT: `${CONFIG.BUBOY_API_URL}/agents/folder/remove_agent`,
    CHAT_THREADS: {
      ALL: `${CONFIG.BUBOY_API_URL}/chat_threads`,
      CREATE: `${CONFIG.BUBOY_API_URL}/chat_threads/create`,
      FILES: `${CONFIG.BUBOY_API_URL}/chat_threads/chat_thread`,
      UPDATE: `${CONFIG.BUBOY_API_URL}/chat_threads/update`,
    },
    ALL_ICONS: `${CONFIG.BUBOY_API_URL}/agents/icons`,
    MESSAGE: {
      ALL: `${CONFIG.BUBOY_API_URL}/messages`,
      ALL_LOGOUT: `${CONFIG.BUBOY_API_URL}/agents/guest/messages`,
      SHARE_CREATE_CHAT: `${CONFIG.BUBOY_API_URL}/agents/guest/chat_thread/create`,
      SHARE_CREATE: `${CONFIG.BUBOY_API_URL}/messages/share/create`,
      DECRYPT_MESSAGE: `${CONFIG.BUBOY_API_URL}/messages/share/decrypt_url`,
      SHARED_MESSAGE: `${CONFIG.BUBOY_API_URL}/messages/share`,
      DELETE: `${CONFIG.BUBOY_API_URL}/messages/delete`,
      UPDATE: `${CONFIG.BUBOY_API_URL}/messages/update`,
      CONTINUE_CHAT: `${CONFIG.BUBOY_API_URL}/messages/share/chat`,
    },
    LLM: {
      CHAT: `${CONFIG.BUBOY_LLM_API_URL}/agents/variable-chat-completion`,
      SUGGESTED_REPLIES: `${CONFIG.BUBOY_LLM_API_URL}/message/suggest-reply`,
      TEST_PROMPT: `${CONFIG.BUBOY_LLM_API_URL}/agents/testing/variable-chat-completion`,
    },
    AGENTFILES: `${CONFIG.BUBOY_API_URL}/agents/agent_file`,
    FILES: `${CONFIG.BUBOY_API_URL}/agents/files`,
    UPLOAD: `${CONFIG.BUBOY_API_URL}/agents/files/upload`,
    FILE_DELETE: `${CONFIG.BUBOY_API_URL}/agents/files/delete`,
  },

  FILES: {
    UPLOAD_URL: `${CONFIG.BUBOY_API_URL_V2}/files/upload_url`,
    COMPLETE_UPLOAD: `${CONFIG.BUBOY_API_URL_V2}/files/complete-upload`,
    PRESIGNED_URL: `${CONFIG.BUBOY_API_URL_V2}/files/presigned-url`,
    ABORT_UPLOAD: `${CONFIG.BUBOY_API_URL_V2}/files/abort-upload`,
  },

  MAKEWITHAI: {
    AGENTS: `${CONFIG.BUBOY_API_URL_V2}/buboy/make-with-ai`,
  },
};

export const BEBOT = {
  UPLOAD: {
    CREATE: `${CONFIG.BEBOT_API_URL_V2}/upload/create`,
    DELETE: `${CONFIG.BEBOT_API_URL_V2}/upload/delete`,
    FILES: `${CONFIG.BEBOT_API_URL_V2}/upload/files`,
    PROGRESS: (fileId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/upload/progress_bar/${fileId}`,
    UPDATE: `${CONFIG.BEBOT_API_URL_V2}/upload/update`,
    GET_URL: `${CONFIG.BEBOT_API_URL_V2}/upload/url`,
    PROCESS_REFERENCE: `${CONFIG.BEBOT_API_URL_V2}/queue/process-reference`,
    UPDATE_REFERENCE: `${CONFIG.BEBOT_API_URL_V2}/queue/update`,
    PROGRESS_REFERENCE: `${CONFIG.BEBOT_API_URL_V2}/queue/progress`,
    VIDEO_FILES: `${CONFIG.BEBOT_API_URL_V2}/upload/transcription/create`,
  },
  GET: {
    FILES: `${CONFIG.BEBOT_API_URL_V2}/upload/files`,
  },
  CHATROOM: {
    CREATE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/create`,
    UPDATE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/update`,
    DELETE: (fileId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/chatroom/delete/${fileId}`,
    ROOMS: `${CONFIG.BEBOT_API_URL_V2}/chatroom/rooms`,
    AUTO_GENERATE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/auto-generate-title`,
    ADD_REFERENCE: `${CONFIG.BEBOT_API_URL_V2}/chatroom/add_reference`,
  },
  CHAT: {
    HISTORY: `${CONFIG.BEBOT_API_URL_V2}/chat/history`,
    DELETE: (chatId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/chat/delete/${chatId}`,
    UPDATE: `${CONFIG.BEBOT_API_URL_V2}/chat/update`,
    SHARE: {
      CREATE: `${CONFIG.BEBOT_API_URL_V2}/share/create`,
      HISTORY: (shareId: string) =>
        `${CONFIG.BEBOT_API_URL_V2}/share/history/${shareId}`,
      CONTINUE: `${CONFIG.BEBOT_API_URL_V2}/share/continue`,
    },
    FEEDBACK: `${CONFIG.BEBOT_API_URL_V2}/chat/feedback`,
    SELECT_AGENT: `${CONFIG.BEBOT_API_URL_V2}/chat/select_agent`,
    MINIMAP: (chatId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/chat/minimap/${chatId}`,
    MINIMAP_SHARECHAT: (shareId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/chat/public/minimap/${shareId}`,
  },
  LLM: {
    QUERY: `${CONFIG.BEBOT_LLM_API_URL}/input/query`,
    UNIFIED_QUERY: `${CONFIG.BEBOT_LLM_API_URL}/input/unified/query`,
    AI_SEARCH: `${CONFIG.BEBOT_LLM_API_URL}/input/unified/search-query`,
    ON_DEMAND: `${CONFIG.BEBOT_LLM_API_URL}/input/unified/on-demand-search-query`,
    MAKE_WITH_AI: `${CONFIG.BEBOT_LLM_API_URL_V1}/agents/make-with-ai/`,
    CHAT_BOT: `${CONFIG.BEBOT_LLM_API_URL}/agents/chatbot`,
    CHAT_BOT_SUMMARY: `${CONFIG.BEBOT_LLM_API_URL}/agents/chatbot/summary`,

    // New Endpoints
    NORMAL_CHAT: `${CONFIG.BEBOT_LLM_API_URL_V1}/chat/`,
    WEB_SEARCH: `${CONFIG.BEBOT_LLM_API_URL_V1}/searches/chat`,
    GENERATE_IMAGE: `${CONFIG.BEBOT_LLM_API_URL_V1}/images/generate`,
    CHAT_WITH_FILE: `${CONFIG.BEBOT_LLM_API_URL_V1}/files/chat`,
    CHAT_WITH_FILE_SUMMARY: `${CONFIG.BEBOT_LLM_API_URL_V1}/files/summarize`,
    CHAT_WITH_FILE_MICROSUMMARIZE: `${CONFIG.BEBOT_LLM_API_URL_V1}/files/microsummarize`,
    CHAT_WITH_AGENT: `${CONFIG.BEBOT_LLM_API_URL_V1}/agents/chat`,
    CHAT_BOT_CHAT: `${CONFIG.BEBOT_LLM_API_URL_V1}/agents/chatbot/chat`,
    CHAT_WITH_PROJECT: `${CONFIG.BEBOT_LLM_API_URL_V1}/projects/chat`,
    CHAT_MODELS: `${CONFIG.BEBOT_API_URL_V2}/llm/models`,
  },
  PROJECTS: {
    CREATE: `${CONFIG.BEBOT_API_URL_V2}/project/create`,
    GET: `${CONFIG.BEBOT_API_URL_V2}/project/`,
    GET_SINGLE_PROJECT: (projectId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/project/${projectId}`,
    DELETE: `${CONFIG.BEBOT_API_URL_V2}/project/delete`,
    PUT: `${CONFIG.BEBOT_API_URL_V2}/project/update`,
    UPDATE_FILES: `${CONFIG.BEBOT_API_URL_V2}/project/update/files`,
    UPDATE_NOTES: `${CONFIG.BEBOT_API_URL_V2}/project/update/notes`,
    UPDATE_ROOMS: `${CONFIG.BEBOT_API_URL_V2}/project/update/chat-rooms`,
  },
  SUMMARIZER: {
    CREATE: '/summarizer/create',
    SEARCH: '/summarizer',
  },
  UTILS: {
    SUGGESTED_REPLIES: `${CONFIG.BEBOT_LLM_API_URL}/utils/suggest-reply`,
    CONTEXT_CLEARED: `${CONFIG.BEBOT_LLM_API_URL_V1}/helpers/clear-context`,
    MODEL: '/model',
    CHAPTERS: `${CONFIG.BEBOT_LLM_API_URL}/utils/chapterization`,
  },
  FOLDER: {
    FOLDER: `${CONFIG.BEBOT_API_URL_V2}/folder/`,
    CREATE: `${CONFIG.BEBOT_API_URL_V2}/folder/create`,
    UPDATE: `${CONFIG.BEBOT_API_URL_V2}/folder/update`,
    DELETE: (folderId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/folder/delete/${folderId}`,
  },
  GOOGLE: {
    CALENDAR_OAUTH_SCREEN: `${CONFIG.BEBOT_API_URL}/google_calendar_oauth/url`,
    CALENDAR_LINK_ACCOUNT: `${CONFIG.BEBOT_API_URL}/google_calendar_oauth/link_account`,
    EMAIL: `${CONFIG.BEBOT_API_URL}/email/url`,
    EMAIL_LINK_ACCOUNT: `${CONFIG.BEBOT_API_URL}/email/link_account`,
    UNLINK_CALENDAR: `${CONFIG.BEBOT_API_URL}/google_calendar_oauth/unlink_account`,
    UNLINK_EMAIL: `${CONFIG.BEBOT_API_URL}/email/unlink_account`,
  },
  DOCUMENT: {
    CREATE_TRANSLATION: `${CONFIG.BEBOT_API_URL_V2}/document/translate/create`,
    EDIT_TRANSLATION: (fileId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/document/translate/edit/${fileId}`,
    EDIT_TRANSLATION_PROGRESS: `${CONFIG.BEBOT_API_URL_V2}/document/translate/edit`,
    PAGINATED_TRANSLATED: `${CONFIG.BEBOT_API_URL_V2}/document/translate/paginated-translated`,
    TRANSLATION_PROGRESS: (processId: string, language: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/document/process_id/${processId}/${language}`,
    ORIGINAL_MARKDOWN: {
      ORIGINAL_DOCUMENT: `${CONFIG.BEBOT_API_URL}/document/original_md`,
      ORIGINAL_DOCUMENT_PAGINATED: `${CONFIG.BEBOT_API_URL_V2}/document/translate/paginated-original`,
      UPDATE_DOCUMENT: `${CONFIG.BEBOT_API_URL_V2}/document/update`,
    },
    DOWNLOAD_AS_PDF: `${CONFIG.BEBOT_API_URL_V2}/document/translate/download_as_pdf`,
    DOWNLOAD_AS_DOC: `${CONFIG.BEBOT_API_URL_V2}/document/translate/download_as_doc`,
    DOWNLOAD_AS_TEXT: `${CONFIG.BEBOT_API_URL_V2}/document/translate/download_as_txt`,
  },
};

export const SALINA = {
  GET_USER_DETAILS: `${CONFIG.API_URL}/user/me`,

  GET_LINK_METADATA: `${CONFIG.API_URL}/api-services/youtube/extract_info`,
  ON_DEMAND_TRANSLATE: `${CONFIG.API_URL}/api-services/translate`,

  ONBOARDING: {
    POST_DETAILES: `${CONFIG.API_URL}/user/onboarding`,
  },
  NOTES: {
    GET_NOTES: `${CONFIG.BEBOT_API_URL_V2}/note/notes`,
    CREATE_NOTE: `${CONFIG.BEBOT_API_URL_V2}/note/create`,
    UPDATE_NOTE: `${CONFIG.BEBOT_API_URL_V2}/note/update`,
    DELETE_NOTE: (noteId: string) =>
      `${CONFIG.BEBOT_API_URL_V2}/note/delete/${noteId}`,
    UPDATE_FILES_NOTE: `${CONFIG.BEBOT_API_URL_V2}/note/update/files`,
  },

  TRANSLATED_TRANSCRIPT: {
    POST: {
      ADD_SEGMENT: `${CONFIG.API_URL}/transcript/translation/add_segment`,
      UPDATE_SEGMENT: `${CONFIG.API_URL}/transcript/translation/update_segment`,
      UPDATE_SENTENCE: `${CONFIG.API_URL}/transcript/translation/sentence/update`,
      APPLY_ALL_SUGGESTED_CHANGE: `${CONFIG.API_URL}/transcript/sentence/apply_all`,
    },

    DELETE: {
      DELETE_SEGMENT: `${CONFIG.API_URL}/transcript/translation/delete_segment`,
    },
  },

  TRANSCRIPT: {
    POST: {
      TRANSCRIPT_ANALYZER: `${CONFIG.API_URL}/transcript/transcript_analyzer`,
      UPDATE_SEGMENT: `${CONFIG.API_URL}/transcript/update_segment`,
      ADD_SEGMENT: `${CONFIG.API_URL}/transcript/add_segment`,
      REPROCESS_SUGGETED_CORRECTION: `${CONFIG.API_URL}/transcript/reprocess`,
      UPDATE_SENTENCE: `${CONFIG.API_URL}/transcript/sentence/update`,
    },

    GET: {
      SENTENCES: `${CONFIG.API_URL}/transcript/sentence`,
      TRANSLATED_SENTENCE: `${CONFIG.API_URL}/transcript/sentence_translation`,
      CHAPTERS: `${CONFIG.API_URL}/transcript/chapter`,
    },

    DELETE: {
      SEGMENT: `${CONFIG.API_URL}/transcript/delete_segment`, // close caption
    },
  },

  TRANSCRIBE: {
    UPLOAD_LINK: `${CONFIG.API_URL}/transcribed/upload_video_url`,
    PROCESS_LINK: `${CONFIG.API_URL}/transcribed/process_video_url`,
    REPROCESS_LINK: `${CONFIG.API_URL}/transcribed/reprocess_yt`,
    GET_INFO: `${CONFIG.SALINA_API_URL_V1}/transcribe/`,
    FILE_UPLOAD: `${CONFIG.API_URL}/transcribed/create`,
    GET_FILE_URL: `${CONFIG.API_URL}/transcribed/video_stream`,
    UPDATE_PROOFREAD: `${CONFIG.API_URL}/transcribed/update/proofread_timestamps`,
    UPDATE_TIMESTAMPS: `${CONFIG.API_URL}/transcribed/update/update_timestamp`,
    ADD_TIMESTAMPS: `${CONFIG.API_URL}/transcribed/update/add_timestamp`,
    DELETE_TIMESTAMP: `${CONFIG.API_URL}/transcribed/update/delete_timestamp`,
    TAGS: {
      ADD: '/transcribed/tags/add',
      REMOVE: '/transcribed/tags/remove',
    },

    TRANSLATE: {
      CREATE: `${CONFIG.API_URL}/transcribed/translation/create`,
      GET: `${CONFIG.API_URL}/transcribed/translation/show`,
      TEXT: `${CONFIG.API_URL}/text_translate`,
      UPDATE_TIMESTAMP: `${CONFIG.API_URL}/transcribed/translation/update/update_timestamp`,
      ADD_TIMESTAMP: `${CONFIG.API_URL}/transcribed/translation/update/update_timestamp`,
    },

    AUDIO_STREAM: `${CONFIG.API_URL}/transcribed/audio_stream`,
    EXPORT: `${CONFIG.API_URL}/transcribed/download_`,
    EXPORT_TRANSLATION: `${CONFIG.API_URL}/transcribed/translation/download_`,
    GENERATE_SHARE_LINK: `${CONFIG.API_URL}/transcribed/share/create`,
    GET_SHARE_DETAILS: `${CONFIG.API_URL}/transcribed/share/details`,
    GET_TRANSCRIBE_SHARE: `${CONFIG.API_URL}/transcribed/share`,
    GET_SHARE_FILE_LINK: `${CONFIG.API_URL}/transcribed/share/video_stream`,
    SHARE_AUDIO_STREAM: `${CONFIG.API_URL}/transcribed/share/audio_stream`,

    SYNC: {
      UPDATE: `${CONFIG.API_URL}/sync/transcript`,
      TRANSLATION: {
        UPDATE: `${CONFIG.API_URL}/sync/translation`,
      },
    },
  },

  SUMMARY: {
    PROCESS_SUMMARY: `${CONFIG.BEBOT_LLM_API_URL}/utils/summarization`,
  },

  CHAPTER: {
    PROCESS_CHAPTER: `${CONFIG.BEBOT_LLM_API_URL}/utils/chapterization`,
  },

  WEBSOCKET: {
    DL_PROGRESS: `${CONFIG.WS_URL}/socket/download_progress/`,
    DL_STATUS: `${CONFIG.WS_URL}/socket/download_status/`,
    DL_ACTION: `${CONFIG.WS_URL}/socket/download_action/`,
    LLM_UNIFIED: `${CONFIG.API_URL}/test/unified/query`,
  },
  CHAT: {
    CREATE_VIDEO_CHAT: `${CONFIG.BEBOT_API_URL}/transcription/create`,
    CREATE_CHAT_ROOM: `${CONFIG.BEBOT_API_URL}/transcription/chatroom`,
    LLM_CHAT: `${CONFIG.BEBOT_LLM_API_URL}/input/salina/query`,
    LLM_SUGGESTED: `${CONFIG.BEBOT_LLM_API_URL}/utils/suggest-reply`,
    CHAT_HISTORY: `${CONFIG.BEBOT_API_URL}/transcription/chat_history`,
    TRANSCRIPTION_CHAT: `${CONFIG.BEBOT_API_URL}/transcription`,
    GET_CHAT_ROOM: `${CONFIG.BEBOT_API_URL}/chatroom/rooms`,
    CHAT_FEEDBACK: `${CONFIG.BEBOT_API_URL}/chat/feedback`,
    CHAT_SHARE: '/share/create',
    CHAT_DELETE: `${CONFIG.BEBOT_API_URL}/chat/delete`,
  },

  NEW_WORKFLOW: {
    CREATE_PROCESS_ID: `${CONFIG.SALINA_API_URL_V1}/transcribe/process_id`,
    UPLOAD_VIDEO: `${CONFIG.SALINA_API_URL_V1}/transcribe/upload_file`,
    COMPLETE_UPLOAD: `${CONFIG.SALINA_API_URL_V1}/transcribe/complete_upload`,
    PROCESS_VIDEO: `${CONFIG.API_URL}/transcribed/process_video`,
    GET_FILE_URL: `${CONFIG.SALINA_API_URL_V1}/transcribe/get_file_url`,
    ABORT_UPLOAD: `${CONFIG.API_URL}/transcribed/abort_upload`,
    GET_JSON_WAVEFORM: `${CONFIG.API_URL}/api-services/waveform/json`,
    WS_PROGRESSIVE_RESPONSE: `${CONFIG.API_URL}/ws`,
    SIEVE: `${CONFIG.SALINA_API_URL_V1}/transcribe/sieve/job/push`,
    PUSH: `${CONFIG.SALINA_API_URL_V1}/transcribe/sieve/job/push`,
    GENERATE_SUMMARY: `${CONFIG.BEBOT_LLM_API_URL}/utils/summarization`,
    SYNC_TRANSCRIPTION: `${CONFIG.API_URL}/sync/transcript`,
    VIDEO_SUBTITLE: `${CONFIG.SALINA_API_URL_V1}/transcribe/subtitle`,
  },
};

export const NEW_WORKFLOW = {
  push: `${CONFIG.SALINA_API_URL_V1}/sieve/job/push`,
  PUSH_REPROCESS: `${CONFIG.SALINA_API_URL_V1}/transcribe/v2/reprocess_transcription`,
  ABORT_UPLOAD: `${CONFIG.API_URL}/sieve/job/abort`,
};

export const WORKNOTE = {
  // GET endpoints
  GET_USER_WORKNOTES: `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes`,
  GET_USER_WORKNOTE_BY_ID: (id: string) =>
    `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/${id}`,
  GET_WORKNOTE_VERSIONS: (id: string) =>
    `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/${id}/versions`,
  GET_DOWNLOAD_EXPORTED_WORKNOTE: (id: string, format: string) =>
    `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/export/${id}/${format}`,
  GET_DOWNLOAD_EXPORTED_WORKNOTE_GENERIC: `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/export`,

  // POST endpoints
  CREATE_WORKNOTE: `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/create`,
  RESTORE_WORKNOTE_VERSION: `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/restore`,
  RESTORE_WORKNOTE_EDIT_HISTORY: `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/restore-edit`,
  COMPARE_WORKNOTE_VERSION: `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/compare`,
  EXPORT_WORKNOTE: `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/export`,
  ADD_WORKNOTE_TO_FILES: `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/tofile`,

  // PUT endpoints
  UPDATE_WORKNOTE: `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/update`,

  // DELETE endpoints
  DELETE_WORKNOTE: (id: string) =>
    `${CONFIG.BEBOT_API_URL_V2}/worknote/worknotes/delete/${id}`,

  // Smart suggestions
  SMART_SUGGESTIONS: `${CONFIG.BEBOT_LLM_API_URL_V1}/helpers/smart-suggestion`,
};
