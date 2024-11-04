import { toast } from '@/components/ui/use-toast';
import { MAX_FILE_SIZE_MB } from '@/lib/constants';
import { convertMimeToExtension } from '@/lib/helpers/convertFileString';
import { modalLang } from '@/lib/lang/modalLang';
import { useFileStore } from '@/zustand/stores/fileStore';
import useInstructBotFileStore, {
  CustomFile,
} from '@/zustand/stores/instructBotFileStore';
import useInstructBotStore from '@/zustand/stores/instructBotStore';
import { ChangeEvent } from 'react';

const useUpload = () => {
  // const navigate = useNavigate();

  // const { toast } = useToast();
  const { setFileList, fileList } = useFileStore();
  const { setFileErrorMessage } = useInstructBotFileStore();
  const { onInputValueChange } = useInstructBotStore();

  // const { setCurrentRoomId } = useChatroomStore();
  // const { upload } = bebotUploadService();
  // const { mutateAsync: uploadMutation, error } = useMutation(upload);

  // const { logsParameter: geoInfo } = useLogStore();
  // const handleUpload = async (file: File[]) => {
  //   try {
  //     const response = await uploadMutation({
  //       file_upload: file,
  //       platform: 'unified',
  //       logs_parameter: geoInfo
  //         ? {
  //             ip: geoInfo.ip,
  //             city: geoInfo.city,
  //             region: geoInfo.region,
  //             country: geoInfo.country,
  //             country_name: geoInfo.country_name,
  //             country_code: geoInfo.country_code,
  //             country_code_iso3: geoInfo.country_code_iso3,
  //             latitude: geoInfo.latitude,
  //             longitude: geoInfo.longitude,
  //           }
  //         : undefined,
  //     });

  //     if (response.files.length > 1) {
  //       const fileIds = response.files.map((f) => f.file_id);
  //       const fileIdsString = `[${fileIds.join(', ')}]`;
  //       setMultipleFileId(fileIdsString);
  //     }
  //     setCurrentFileId(response.files[0].file_id);
  //     setCurrentRoomId(response.chat_room_id);
  //     setSelectedPlatform('bebot');

  //     navigate(
  //       `${MAIN_ROUTES.CHAT}?file=${encodeURIComponent(
  //         response.files[0].file_name,
  //       )}`,
  //     );
  //   } catch {
  //     const {errorMessage} = extractServerErrorMessage(error);
  //     toast({
  //       variant: 'destructive',
  //       title: toastLang.error,
  //       description:
  //         errorMessage || ((error as any).response?.data.message as string),
  //     });
  //   }
  // };
  const handleSelectFile = (e: any) => {
    if (e.target.files.length > 3) {
      const targetArray = Object.values(e.target.files);
      const slicedArray = targetArray.slice(0, 3);
      setFileList([...slicedArray] as File[]);
    } else {
      const files = Object.values(e.target.files);
      // const isAlreadyUploaded = files.filter(file => file_id)
      const updatedFileList = [
        ...fileList,
        ...files.filter((file: any) => {
          return !fileList.some((existingFile) => {
            return existingFile.name === file.name;
          });
        }),
      ].slice(0, 3) as File[];
      setFileList(updatedFileList);

      // console.log(updatedFileList);

      // if (isInHomeCard) {
      //   handleUpload(updatedFileList);
      // }
    }
  };

  const createSyntheticChangeEvent = (
    value: string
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
    fileAttachment: CustomFile[]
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
          `File is too large. Please select files smaller than ${MAX_FILE_SIZE_MB}MB.`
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
