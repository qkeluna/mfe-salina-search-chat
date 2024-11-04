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
    <div>
      <label htmlFor="createNewFolder-myfiles">
        <p className="font-bold text-[1.3rem] mb-2">Update File</p>
        <Input
          ref={inputRef}
          type="text"
          defaultValue={`${singleFile.fileName}`}
          id="createNewFolder-myfiles"
          name="createNewFolder-myfiles"
          placeholder="Update File"
          onChange={debounceHandler}
          onKeyDown={handleKeyDown}
        />
      </label>

      <div className="flex justify-end gap-1 mt-5">
        <Button
          id="reset-update-button"
          variant="outline"
          onClick={() => {
            closeModal();
            resetSingleFile();
          }}
        >
          Cancel
        </Button>
        <Button
          id="submit-update-button"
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
