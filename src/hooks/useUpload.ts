/* eslint-disable @typescript-eslint/dot-notation */
/* eslint-disable consistent-return */
/* eslint-disable @typescript-eslint/return-await */
import { toast } from '@/components/ui/use-toast';
import { MAX_FILE_SIZE_MB } from '@/lib/constants';
import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { modalLang } from '@/lib/lang/modalLang';
import { useChatStore } from '@/zustand/stores/chatStore';
import { useFileStore } from '@/zustand/stores/fileStore';
import useInstructBotFileStore, {
  CustomFile,
} from '@/zustand/stores/instructBotFileStore';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { ChangeEvent } from 'react';

const useUpload = () => {
  const { setFileList, fileList } = useFileStore();
  const { setUploadFileModalOpen, setUploadVideoModalOpen } = useChatStore([
    'setUploadFileModalOpen',
    'setUploadVideoModalOpen',
  ]);
  const { setFileErrorMessage } = useInstructBotFileStore();
  const { onInputValueChange } = useInstructBotStore();

  const handleSelectFile = (e: any, filesLength: number) => {
    const files = Object.values(e.target.files);

    if (filesLength === 1) {
      const updatedFileList = [...files] as File[];
      setFileList(updatedFileList);
      setUploadFileModalOpen(false);
      setUploadVideoModalOpen(false);
      return;
    }

    const updatedFileList = [
      ...fileList,
      ...files.filter((file: any) => {
        return !fileList.some((existingFile) => {
          return existingFile.name === file.name;
        });
      }),
    ].slice(0, filesLength) as File[];

    setFileList(updatedFileList);
  };

  const createSyntheticChangeEvent = (
    value: string,
  ): ChangeEvent<HTMLInputElement> => {
    return {
      target: { value } as EventTarget & HTMLInputElement,
      currentTarget: { value } as EventTarget & HTMLInputElement,
      bubbles: true,
      cancelable: false,
      defaultPrevented: false,
      eventPhase: 0,
      isTrusted: false,
      nativeEvent: {} as Event,
      preventDefault: () => {},
      isDefaultPrevented: () => false,
      stopPropagation: () => {},
      isPropagationStopped: () => false,
      persist: () => {},
      timeStamp: Date.now(),
      type: 'change',
    };
  };

  const extractFileName = (filePath: string) => {
    return filePath.split('\\').pop();
  };

  const handleSelectSingleFile = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
    setFileAttachment: (files: CustomFile[]) => void,
    fileAttachment: CustomFile[],
  ) => {
    const file = e.target.files?.[0];
    if (!file) return; // Return if no file is selected

    const validVids = modalLang.uploadVideo.validVids
      .split(', ')
      .map((ext) => ext.trim());
    const filetype = convertMimeToExtension(file.type);

    if (!validVids.includes(filetype)) {
      if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
        setFileErrorMessage(
          `File is too large. Please select files smaller than ${MAX_FILE_SIZE_MB}MB.`,
        );
        toast({
          variant: 'destructive',
          title: 'Error',
          description: `File is too large. Please select files smaller than ${MAX_FILE_SIZE_MB}MB.`,
        });
        return;
      }
    }

    // Generate a unique ID for the file
    const id = Date.now();

    // Create a new CustomFile object with the file and id
    const customFile: CustomFile = Object.assign(file, { id });

    // Update the file list
    const updatedFileList = [...fileAttachment];
    updatedFileList[index] = customFile;

    // Update Zustand store
    setFileAttachment(updatedFileList);

    // Update input values and trigger synthetic change event
    const fileName = extractFileName(file.name);
    const syntheticEvent = createSyntheticChangeEvent(fileName!);
    onInputValueChange(syntheticEvent, index, `parent-span-${index}`);
  };

  return {
    handleSelectFile,
    handleSelectSingleFile,
  };
};

export default useUpload;
