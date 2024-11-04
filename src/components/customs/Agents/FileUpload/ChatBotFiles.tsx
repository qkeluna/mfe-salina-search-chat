/* eslint-disable no-underscore-dangle */
import { Checkbox } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { chatThreadService } from '@/dataServices/buboy/chatThread';
import { IFileDetails } from '@/lib/typings/IAgentChatThread';
import { useChatBotResponseStore } from '@/zustand/stores/chatBotResponse';
import { useState } from 'react';
import { useMutation } from 'react-query';
import { extractServerErrorMessage } from '@/lib/helpers/stringHelpers';
import FileCard from './FileCard';

interface IChatBotFilesProps {
  file: IFileDetails;
  is_used: boolean;
  chat_thread_id: string;
}

const ChatBotFiles = ({
  file,
  is_used,
  chat_thread_id,
}: IChatBotFilesProps) => {
  const [checked, setChecked] = useState<boolean | 'indeterminate'>(is_used);
  const [isLoading, setIsLoading] = useState(false);
  const { chatBotFile } = useChatBotResponseStore();
  const { updateChatThreadFile } = chatThreadService();
  const { mutateAsync: updateChatThreadFileMutation } =
    useMutation(updateChatThreadFile);

  const displayToast = (isChecked: boolean) => {
    const fileType =
      file.file_type.charAt(0).toUpperCase() + file.file_type.slice(1);
    const title = isChecked ? `${fileType} Added` : `${fileType} Removed`;
    const description = `${fileType} ${file.file_name} has been ${
      isChecked ? 'added' : 'removed'
    } to the reference list.`;

    toast({
      variant: 'default',
      title,
      description,
    });
  };

  const handleUpdateContext = async (isUsed: boolean) => {
    setIsLoading(true);
    try {
      await updateChatThreadFileMutation({
        chat_thread_id,
        file_id: [file._id],
        is_used: isUsed,
      });

      displayToast(isUsed);
      if (chatBotFile.refetch) {
        chatBotFile.refetch();
      }
    } catch (error) {
      const { message, serverResponse } = extractServerErrorMessage(error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: message || serverResponse,
      });
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="flex items-center w-full gap-2">
      <Checkbox
        disabled={isLoading}
        className="bg-white data-[state=checked]:bg-[#32D291]"
        checked={checked}
        onCheckedChange={(state) => {
          setChecked(state);
          handleUpdateContext(state === 'indeterminate' ? false : state);
        }}
      />
      <FileCard file={file} />
    </div>
  );
};

export default ChatBotFiles;
