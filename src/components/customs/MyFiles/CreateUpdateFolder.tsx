/* eslint-disable jsx-a11y/label-has-associated-control */
import { Button, Input } from '@/components/ui';
import { toast } from '@/components/ui/use-toast';
import { useFolderService } from '@/dataServices/bebot/folder';
import { toastLang } from '@/lib/lang/toastLang';
import { useFolderStore } from '@/zustand/stores/folderStore';
import { useMainStore } from '@/zustand/stores/mainStore';
import _ from 'lodash';
import { useEffect, useRef, useState } from 'react';

interface Props {
  folderType?: 'chat_room' | 'agent' | 'notes' | 'file';
}

const CreateUpdateFolder = ({ folderType }: Props) => {
  const { folder, resetFolder } = useFolderStore();
  const { closeModal } = useMainStore(['closeModal']);
  const { addFolder, updateFolder } = useFolderService();
  const inputRef = useRef<HTMLInputElement>(null);

  const [validate, setValidate] = useState({
    folderName: false,
  });

  const [isCreatingFolder, setIsCreatingFolder] = useState(false);

  const validateFormValues = () => {
    const inputValue = inputRef?.current?.value.trim();
    setValidate({
      folderName: !!inputValue && inputValue !== folder.folderName,
    });
  };

  const createFolder = async () => {
    try {
      if (inputRef && inputRef.current) {
        const { value } = inputRef.current;
        if (value === '') return;

        const response = await addFolder({
          folder_name: value,
          folder_type: folderType,
        });

        if (folder.refetch) {
          folder.refetch();
        }

        toast({
          variant: 'success',
          title: toastLang.success,
          description: response.message || 'Folder successfully created!',
        });

        closeModal();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsCreatingFolder(false);
      resetFolder();
    }
  };

  const handleUpdateFolder = async () => {
    try {
      if (inputRef && inputRef.current) {
        const { value } = inputRef.current;
        if (value === '') return;

        const response = await updateFolder({
          folder_name: value,
          folder_id: folder.folderId,
          folder_type: folderType!,
        });

        if (folder.refetch) {
          folder.refetch();
        }

        toast({
          variant: 'success',
          title: toastLang.success,
          description: response.message || 'Folder updated successfully!',
        });

        closeModal();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsCreatingFolder(false);
      resetFolder();
    }
  };

  const handleSubmit = async () => {
    if (!validate.folderName) return;

    setIsCreatingFolder(true);

    // create folder
    if (folder.method === 'create') {
      createFolder();
    }

    if (folder.method === 'update') {
      handleUpdateFolder();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isCreatingFolder) {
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
        <p className="mb-2 text-[1.3rem] font-bold">
          {`${folder.method === 'create' ? 'Create New' : 'Rename'} Folder`}
        </p>
        <Input
          onKeyDown={handleKeyDown}
          ref={inputRef}
          type="text"
          defaultValue={`${
            folder.method === 'update' ? folder.folderName : ''
          }`}
          id="createNewFolder-myfiles"
          name="createNewFolder-myfiles"
          placeholder={`${
            folder.method === 'create' ? 'Create New' : 'Rename'
          } Folder`}
          onChange={debounceHandler}
        />
      </label>

      <div className="mt-5 flex justify-end gap-1">
        <Button
          id="cancel-create-button-folder"
          className="border-none bg-card-button hover:bg-hover-collection-card hover:text-text-paragraph"
          variant="outline"
          onClick={() => {
            closeModal();
            resetFolder();
          }}
        >
          Cancel
        </Button>
        <Button
          id="submit-create-button-folder"
          disabled={isCreatingFolder || !validate.folderName}
          loading={isCreatingFolder}
          onClick={handleSubmit}
        >
          {folder.method === 'create' ? 'Create' : 'Submit'}
        </Button>
      </div>
    </div>
  );
};

export default CreateUpdateFolder;
