/* eslint-disable jsx-a11y/label-has-associated-control */
import { Button, Input } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useFileServices } from '@/dataServices/bebot/getFiles';

// import { useFolderService } from '@/dataServices/bebot/folder';
import { toastLang } from '@/lib/lang/toastLang';
import { useChatDashboardStore } from '@/zustand/stores/chatDashboardStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import _ from 'lodash';
import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from 'react-query';
import Heading from '../Typography/Heading';

type UpdateFileModalProps = {
  folderIdPath?: string;
};

const UpdateFileModal = ({ folderIdPath }: UpdateFileModalProps) => {
  const queryClient = useQueryClient();
  const { singleFile, resetSingleFile } = useFileStore();
  const { closeModal } = useMainStore(['closeModal']);
  const { updateFile } = useFileServices();
  const { folder } = useFolderStore();

  const { refetch: refetchChatRooms } = useChatDashboardStore();

  const inputRef = useRef<HTMLInputElement>(null);

  const [validate, setValidate] = useState({
    fileName: false,
  });

  const [isUpdatingFile, setIsUpdatingFile] = useState(false);

  const validateFormValues = () => {
    const inputValue = inputRef?.current?.value.trim();

    setValidate({
      fileName: !!inputValue && inputValue !== singleFile.fileName,
    });
  };

  const handleUpdateFile = async () => {
    try {
      if (inputRef && inputRef.current) {
        const { value } = inputRef.current;
        if (value === '') return;
        await updateFile({ file_name: value, file_id: singleFile.fileId });

        if (singleFile.refetch) {
          singleFile.refetch();
        }

        if (refetchChatRooms) {
          refetchChatRooms();
        }

        if (folder.refetch && folderIdPath) {
          folder.refetch();
        }

        queryClient.invalidateQueries({ queryKey: ['folders'] });
        toast({
          variant: 'success',
          title: toastLang.success,
          description: 'File updated successfully!',
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsUpdatingFile(false);
      resetSingleFile();
      closeModal();
    }
  };

  const handleSubmit = async () => {
    if (!validate.fileName) return;

    setIsUpdatingFile(true);

    if (singleFile.method === 'update') {
      handleUpdateFile();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && !isUpdatingFile) {
      handleSubmit();
    }
  };

  const debounceHandler = _.debounce(validateFormValues, 500);

  useEffect(() => {
    setTimeout(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, 0);
  }, []);

  return (
    <div className="flex flex-col gap-2 p-5">
      <label htmlFor="createNewFolder-myfiles">
        <Heading level={4} className="mb-2 font-semibold">
          Update File
        </Heading>
        <Input
          ref={inputRef}
          type="text"
          defaultValue={`${singleFile.fileName}`}
          id="createNewFolder-myfiles"
          name="createNewFolder-myfiles"
          placeholder="Update File"
          onChange={debounceHandler}
          onKeyDown={handleKeyDown}
          className="bg-message-bar-main text-sm focus:shadow-inputFieldFocused"
        />
      </label>

      <div className="mt-2 flex justify-end gap-2">
        <Button
          id="reset-update-button"
          variant="outline"
          size="sm"
          className="border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
          onClick={() => {
            closeModal();
            resetSingleFile();
          }}
        >
          Cancel
        </Button>
        <Button
          id="submit-update-button"
          size="sm"
          className="border-none"
          disabled={isUpdatingFile || !validate.fileName}
          loading={isUpdatingFile}
          onClick={handleSubmit}
        >
          Submit
        </Button>
      </div>
    </div>
  );
};

export default UpdateFileModal;
