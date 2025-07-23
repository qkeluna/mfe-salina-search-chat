import { Input } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useResetChatState } from '@/hooks/useResetChatState';
import { convertFilesToUploadedFileProps } from '@/lib/helpers/fileConverter';
import { errorLang } from '@/lib/lang/errorLang';
import { homeLang } from '@/lib/lang/homeLang';
import { toastLang } from '@/lib/lang/toastLang';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useChatroomStore } from '@/zustand/stores/chatRoomStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useProjectStore } from '@/zustand/stores/projectsStore';
import { useUploadStore } from '@/zustand/stores/uploadStore';
import { AnimatePresence, motion } from 'framer-motion';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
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
  const { setUploadToApp } = useUploadStore();

  // States
  const [userQuery, setUserQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [fileUploadType, setFileUploadType] = useState<'video' | 'file'>(
    'file',
  );

  // Refs
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hiddenFileInput = useRef<HTMLInputElement>(null);

  // Hooks
  const queryClient = useQueryClient();
  const { resetChatState } = useResetChatState();

  // Services and Mutations
  const { createChatRoom, getChatroomModels } = bebotChatroomService();

  const { mutateAsync: createChatroomMutation, isLoading: isCreatingChatroom } =
    useMutation(createChatRoom);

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
      setIsOverflowing(isTextOverflowing);
    }
  };

  // Handle typing state with debounce
  const handleTyping = useCallback(() => {
    setIsTyping(true);

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to detect when user stops typing
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 300);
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

          setUploadToApp({
            UploadedFiles: uploadedFileProps,
            uploadedTo: 'chat',
            currentChatRoomId: response.data,
          });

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

        window.location.replace(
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
    if (isCreatingChatroom) return;

    if (userQuery.trim() || fileList.length > 0) {
      await handleCreateChatroom();
    }

    setUserQuery('');
    // setQuery('');
    setIsTyping(false);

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
  // End of textarea handlers

  // File attachment button handlers
  // Only allows one file to be uploaded at a time and replaces the entire list with the new file
  const handleSingleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileList([file]);
    }

    if (hiddenFileInput.current) {
      hiddenFileInput.current.value = '';
    }
  };

  // Gets the accepted file types for the file input
  const getAcceptedFileTypes = (uploadType: 'video' | 'file') => {
    let acceptedFiles = '';

    if (uploadType === 'file') {
      acceptedFiles +=
        'application/pdf, application/vnd.openxmlformats-officedocument.wordprocessingml.document, application/vnd.openxmlformats-officedocument.presentationml.presentation, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, text/plain, ';
    }

    if (uploadType === 'video') {
      acceptedFiles +=
        'video/aac, video/avi, video/flac, video/flv, audio/x-m4a, video/m4v, video/mov, audio/mp3, video/mp4, video/ogg, video/ogv, video/wav, video/webm, video/wmv, ';
    }

    return acceptedFiles.slice(0, -2);
  };

  const handleFileAttachment = (uploadType?: 'video' | 'file') => {
    const currentUploadType = uploadType || fileUploadType;

    if (uploadType && uploadType !== fileUploadType) {
      setFileUploadType(uploadType);
    }

    if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.accept = getAcceptedFileTypes(currentUploadType);
      hiddenFileInput.current.click();
    }
  };
  // Removes a file from the file list
  const handleRemoveFile = (name: string) => {
    const filteredFiles = fileList.filter((f) => f.name !== name);
    setFileList([...filteredFiles]);
    if (hiddenFileInput && hiddenFileInput.current) {
      hiddenFileInput.current.value = '';
    }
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
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        ease: [0.4, 0, 0.2, 1],
      }}
      className={cn(
        'relative flex flex-col items-start w-full min-h-[110px] p-4 rounded-lg border border-stroke-main bg-input-and-foreground-main shadow-messageBar transition-all duration-300 ease-in-out',
        isFocused && 'shadow-messageBarFocused',
      )}
    >
      {/* Input Area */}
      <div className="flex-1 relative w-full">
        <textarea
          id="query-bar-textarea-projects"
          ref={textareaRef}
          value={userQuery}
          onChange={handleQueryChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={homeLang.placeholders.searchBar}
          rows={1}
          className={cn(
            'w-full min-h-[38px] resize-none rounded-md border-0 bg-transparent text-sm text-text-paragraph placeholder-placeholder-main focus:outline-none focus:ring-0 scrollbar',
          )}
          style={{
            fontFamily: 'Inter, sans-serif',
            lineHeight: '1.5',
          }}
        />

        {/* Gradient for the textarea to blur last line of text when overflowing */}
        {isOverflowing && !isTyping && (
          <div
            className="absolute bottom-0 left-0 right-0 h-8 pointer-events-none"
            style={{
              background:
                'linear-gradient(to bottom, transparent 0%, rgb(var(--color-input-and-foreground-main) / 0.8) 70%, rgb(var(--color-input-and-foreground-main)) 100%)',
            }}
          />
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center gap-1 flex-shrink-0 w-full">
        {/* Search Source, Projects, and File Attachment */}
        <div className="flex items-center flex-shrink-0">
          <SourceButtonGroup
            selectedSearchSource={selectedSearchSource}
            fileList={fileList}
            chatroomIdFromParams=""
            refetchChatroom={() => {}}
            disableMessageBar={isCreatingChatroom}
            handleFileAttachment={handleFileAttachment}
          />
        </div>

        {/* Model Selection, Mic, and Send Button */}
        <SendButtonGroup
          isCreatingChatroom={isCreatingChatroom}
          handleSend={handleSend}
          query={userQuery}
          fileList={fileList}
          isExpanded
          disableMessageBar={isCreatingChatroom}
          id=""
          refetch={() => {}}
          handleSetUserMessageFromMic={(message) => {
            setUserQuery((prevQuery) => `${prevQuery} ${message}`);
          }}
        />
      </div>

      {/* Selected file cards from the file picker */}
      {fileList.length > 0 ? (
        <AnimatePresence mode="popLayout">
          <motion.div layout className="flex items-center gap-2 mb-2">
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

      {/* File input for opening the file picker */}
      <Input
        id="file-input-home"
        type="file"
        multiple={false}
        onChange={(e) => handleSingleFileUpload(e)}
        ref={hiddenFileInput}
        className="hidden"
        accept={getAcceptedFileTypes(fileUploadType)}
      />
    </motion.div>
  );
};

export default ProjectMessageBar;
