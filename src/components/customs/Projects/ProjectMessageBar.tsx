import { toast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { bebotUploadService } from '@/dataServices/bebot/upload';
import { useResetChatState } from '@/hooks/useResetChatState';
import { convertFilesToUploadedFileProps } from '@/lib/helpers/fileConverter';
import { videoFileTypeChecker } from '@/lib/helpers/stringHelpers';
import { errorLang } from '@/lib/lang/errorLang';
import { homeLang } from '@/lib/lang/homeLang';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useCriticalOperationsStore } from '@/zustand/stores/criticalOperationsStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useLogStore } from '@/zustand/stores/logStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { AnimatePresence, motion } from 'framer-motion';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useNavigate } from 'react-router-dom';
import SendButtonGroup from '../MessageBar/SendButtonGroup';
import SourceButtonGroup from '../MessageBar/SourceButtonGroup';
import UploadFileCards from './UploadFileCards';

const ProjectMessageBar = ({
  projectIdToFetch,
}: {
  projectIdToFetch: string;
}) => {
  // Stores
  const { selectedSearchSource, selectedModelObject } = useMainStore([
    'selectedSearchSource',
    'selectedModelObject',
  ]);
  const { fileList, setFileList } = useFileStore();
  const { setRefetchSingleProject } = useProjectStore([
    'setRefetchSingleProject',
  ]);
  const { chatModels, setQuery } = useChatroomStore();
  const { uploadToApp, setUploadToApp } = useUploadStore();

  // States
  const [userQuery, setUserQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isMicActive, setIsMicActive] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null,
  );

  // Refs
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Hooks
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { resetChatState } = useResetChatState();
  const { logsParameter: geoInfo } = useLogStore();
  const { addOperation, removeOperation } = useCriticalOperationsStore();

  // Services and Mutations
  const { createChatRoom, getChatroomModels } = bebotChatroomService();
  const { upload } = bebotUploadService();

  const { mutateAsync: createChatroomMutation, isLoading: isCreatingChatroom } =
    useMutation(createChatRoom);
  const { mutateAsync: uploadMutation, isLoading: isFileUploading } =
    useMutation(upload);

  // Auto-resize textarea
  const autoResizeTextarea = () => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      const maxHeight = 80; // Max height for the textarea
      const newHeight = Math.min(textareaRef.current.scrollHeight, maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;

      const isTextOverflowing = textareaRef.current.scrollHeight > maxHeight;
      textareaRef.current.style.overflowY = isTextOverflowing
        ? 'auto'
        : 'hidden';
    }
  };

  // Handle typing state with debounce
  const handleTyping = useCallback(() => {
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, []);

  const resetChatroomState = () => {
    resetChatState({
      resetStores: {
        upload: true,
        transcribe: true,
        video: true,
        file: false,
        chatroom: true,
        main: false,
        chat: true,
        videoPlayer: true,
        appEvents: true,
        folder: true,
        chatBotResponse: true,
        chatDashboard: true,
      },
    });
  };

  const handleUpload = async () => {
    try {
      const response = await uploadMutation({
        file_upload: fileList,
        platform: 'unified',
        ...(projectIdToFetch && { project_id: projectIdToFetch }),
        logs_parameter: geoInfo
          ? {
              ip: geoInfo.ip,
              city: geoInfo.city,
              region: geoInfo.region,
              country: geoInfo.country,
              country_name: geoInfo.country_name,
              country_code: geoInfo.country_code,
              country_code_iso3: geoInfo.country_code_iso3,
              latitude: geoInfo.latitude,
              longitude: geoInfo.longitude,
            }
          : undefined,
      });

      if (userQuery !== '') {
        sessionStorage.setItem('query', userQuery);
      }

      window.location.replace(
        `${window.location.origin}${MAIN_ROUTES.CHAT}?file=${encodeURIComponent(
          response.data.files[0].file_name,
        )}&rid=${response.data.chat_room_id}`,
      );
    } catch (error: any) {
      toast({
        title: 'Error uploading files',
        description: error.response?.data.message || errorLang.tryAgain,
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  // Handles creating a chatroom redirecting to the chat page
  const handleCreateChatroom = async () => {
    try {
      resetChatroomState();

      const response = await createChatroomMutation({
        is_ai_search: true,
        ...(selectedModelObject && {
          chatroom_used_model: selectedModelObject,
        }),
        ...(projectIdToFetch && { project_id: projectIdToFetch }),
      });

      if (response.data) {
        if (fileList.length > 0) {
          const uploadedFileProps =
            await convertFilesToUploadedFileProps(fileList);

          const uploadData = {
            UploadedFiles: uploadedFileProps,
            uploadedTo: 'chat',
            currentChatRoomId: response.data,
          };

          setUploadToApp(uploadData);
          setFileList([]);
        }

        setRefetchSingleProject(true);

        await Promise.allSettled([
          queryClient.invalidateQueries(['infinite_projects']),
          queryClient.invalidateQueries(['chatrooms']),
          queryClient.invalidateQueries(['chat_history']),
        ]);

        sessionStorage.setItem('query', userQuery);
        sessionStorage.setItem('projectId', projectIdToFetch);
        setQuery(userQuery);

        navigate(
          `${MAIN_ROUTES.CHAT}?search=true&rid=${response.data}${selectedSearchSource ? `&source=${selectedSearchSource.key}` : ''}`,
        );
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: toastLang.error,
        description: error.response?.data.message || errorLang.tryAgain,
        duration: 3000,
      });
    }
  };

  // Main handler for sending messages
  const handleSend = async () => {
    if (
      isCreatingChatroom ||
      (uploadToApp.UploadedFiles.length > 0 &&
        uploadToApp.uploadedTo === 'myFiles')
    )
      return;

    const operationId = `message-${Date.now()}`;

    try {
      addOperation({
        id: operationId,
        type: 'sending_message',
        description: 'Sending message',
        startedAt: Date.now(),
        abortHandler: () => {
          setQuery('');
          setFileList([]);
          setUploadToApp({
            UploadedFiles: [],
            uploadedTo: 'chat',
            currentChatRoomId: '',
          });

          sessionStorage.removeItem('query');
          sessionStorage.removeItem('projectId');
        },
      });

      if (fileList.length > 0) {
        if (fileList.every((file) => videoFileTypeChecker(file.name))) {
          await handleCreateChatroom();
        } else if (fileList.every((file) => !videoFileTypeChecker(file.name))) {
          await handleUpload();
        }
      } else if (userQuery.trim()) {
        await handleCreateChatroom();
      }
    } catch (error: any) {
      toast({
        title: 'Error sending message',
        description: error.response?.data.message || errorLang.tryAgain,
        variant: 'destructive',
      });
    } finally {
      removeOperation(operationId);
    }

    setUserQuery('');

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  // Textarea handlers
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else {
      handleTyping();
    }
  };

  const handleQueryChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUserQuery(e.target.value);
    handleTyping();
  };

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const setUserMessageFromMicFn = (message: string) => {
    setUserQuery((prevQuery) =>
      prevQuery ? `${prevQuery} ${message}` : message,
    );
  };
  // End of textarea handlers

  // Removes a file from the file list
  const handleRemoveFile = (name: string) => {
    const filteredFiles = fileList.filter((f) => f.name !== name);
    setFileList([...filteredFiles]);
  };
  // End of file attachment button handlers

  // Auto-resize textarea on query change
  useEffect(() => {
    autoResizeTextarea();
  }, [userQuery]);

  // Get chatroom models
  useEffect(() => {
    if (chatModels.length === 0) {
      getChatroomModels();
    }
  }, [chatModels]);

  return (
    <div
      className={cn(
        'relative flex min-h-[110px] w-full flex-col items-start rounded-2xl bg-message-bar-main p-4 shadow-messageBar transition-all duration-300 ease-in-out',
        (isFocused || isMicActive) && 'shadow-messageBarFocused',
      )}
    >
      {/* Input Area */}
      <div className="relative w-full flex-1">
        <textarea
          id="query-bar-textarea-projects"
          maxLength={54000}
          ref={textareaRef}
          value={userQuery}
          onChange={handleQueryChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={homeLang.placeholders.searchBar}
          rows={1}
          className={cn(
            'scrollbar min-h-[38px] w-full resize-none overflow-x-hidden rounded-md border-0 bg-transparent text-sm leading-[1.5] text-text-paragraph placeholder-placeholder-dark focus:outline-none focus:ring-0',
            isMicActive && 'pointer-events-none opacity-50',
          )}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex w-full flex-shrink-0 items-center justify-between gap-1">
        {/* Search Source, Projects, and File Attachment */}
        <motion.div
          className={cn(
            'flex flex-shrink-0 items-center',
            isMicActive && 'pointer-events-none',
          )}
          animate={{
            opacity: isMicActive ? 0.6 : 1,
            scale: isMicActive ? 0.95 : 1,
          }}
          transition={{
            duration: 0.25,
            ease: [0.4, 0, 0.2, 1],
          }}
        >
          <SourceButtonGroup
            selectedSearchSource={selectedSearchSource}
            fileList={fileList}
            chatroomIdFromParams=""
            refetchChatroom={() => {}}
            disableMessageBar={
              isCreatingChatroom ||
              (uploadToApp.UploadedFiles.length > 0 &&
                uploadToApp.uploadedTo === 'myFiles')
            }
          />
        </motion.div>

        {/* Model Selection, Mic, and Send Button */}
        <div className="flex flex-shrink-0 items-center justify-center">
          <SendButtonGroup
            isCreatingChatroom={isCreatingChatroom || isFileUploading}
            handleSend={handleSend}
            query={userQuery}
            fileList={fileList}
            isExpanded
            disableMessageBar={
              isCreatingChatroom ||
              isFileUploading ||
              (uploadToApp.UploadedFiles.length > 0 &&
                uploadToApp.uploadedTo === 'myFiles')
            }
            id=""
            refetch={() => {}}
            isMicActive={isMicActive}
            mediaRecorder={mediaRecorder}
            setIsMicActive={setIsMicActive}
            setMediaRecorder={setMediaRecorder}
            handleSetUserMessageFromMic={(message) => {
              setUserMessageFromMicFn(message);
            }}
          />
        </div>
      </div>

      {/* Selected file cards from the file picker */}
      {fileList.length > 0 ? (
        <AnimatePresence mode="popLayout">
          <motion.div layout className="mb-2 flex items-center gap-2">
            {fileList?.map((item: any) => {
              return (
                <UploadFileCards
                  key={item.name}
                  data={item}
                  handleResetInput={() => handleRemoveFile(item.name)}
                />
              );
            })}
          </motion.div>
        </AnimatePresence>
      ) : null}
    </div>
  );
};

export default ProjectMessageBar;
