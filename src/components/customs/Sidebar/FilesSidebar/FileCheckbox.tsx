/* eslint-disable no-underscore-dangle */
import { Checkbox } from '@/components/ui';
import { useToast } from '@/components/ui/use-toast';
import { bebotChatroomService } from '@/dataServices/bebot/chatroom';
import { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';

interface Props {
  id: string;
  is_used: boolean;
  chat_room_id: string;
  refetch: () => void;
  disabled: boolean;
  file_name: string;
  file_type: string;
}

const FileCheckbox = ({
  id,
  is_used,
  chat_room_id,
  refetch,
  disabled,
  file_name,
  file_type,
}: Props) => {
  const [checked, setChecked] = useState<boolean | 'indeterminate'>(is_used);
  const [isLoading, setIsLoading] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { updateChatRoom } = bebotChatroomService();
  const { mutateAsync: updateChatroomMutation } = useMutation(updateChatRoom);

  const displayToast = (isChecked: boolean) => {
    const fileType = file_type.charAt(0).toUpperCase() + file_type.slice(1);
    const title = isChecked ? `${fileType} Added` : `${fileType} Removed`;
    const description = `${fileType} ${file_name} has been ${
      isChecked ? 'added' : 'removed'
    } to the reference list.`;

    toast({
      variant: 'default',
      title,
      description,
    });
  };

  const handleUpdateCheckedContexts = async (isUsed: boolean) => {
    setIsLoading(true);

    try {
      await updateChatroomMutation({
        chat_room_id,
        file_id: [id],
        is_used: isUsed,
      });
      queryClient.invalidateQueries(['chatrooms']);

      displayToast(isUsed);

      refetch();
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  //   useEffect(() => {
  //     handleUpdateCheckedContexts(checked === 'indeterminate' ? false : checked);
  //   }, [checked]);

  return (
    <Checkbox
      disabled={disabled || isLoading}
      className="h-5 w-5 data-[state=checked]:bg-[#32D291]"
      checked={disabled ? false : checked}
      onCheckedChange={(state) => {
        setChecked(state);
        handleUpdateCheckedContexts(state === 'indeterminate' ? false : state);
      }}
    />
  );
};

export default FileCheckbox;
