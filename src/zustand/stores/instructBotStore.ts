/* eslint-disable no-param-reassign */
/* eslint-disable no-restricted-globals */
import { category } from '@/lib/static/defaultValues';
import { ICategory } from '@/lib/typings/ICreateAgent';
import { create } from 'zustand';

export interface Option {
  value_name: string;
  is_used: boolean;
}

interface Options {
  id: number;
  label: string;
  value: string;
  [index: number]: Options;
}

interface InstructBotState {
  inputKey: string[];
  setInputKey: (keys: string[]) => void;
  inputValue: (string | Option[])[];
  setInputValue: (values: (string | Option[])[]) => void;
  inputTools: (string | null)[];
  setInputTools: (value: (string | null)[]) => void;
  inputMode: string[];
  setInputMode: (value: string[]) => void;
  inputFiles: boolean[];
  setInputFiles: (value: boolean[]) => void;
  onInputToolChange: (value: string | null, index: number) => void;
  onInputModeChange: (value: string, index: number) => void;
  onInputKeyChange: (
    event: React.ChangeEvent<HTMLTextAreaElement>,
    index: number,
  ) => void;
  onInputValueChange: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    index: number,
    tagId: string,
  ) => void;
  addEmptyKey: () => void;
  addEmptyValue: () => void;
  removeKeyValuePair: (index: number) => void;
  clearInputKeyandValue: () => void;
  styleFileList: File[];
  setStyleFileList: (value: File[]) => void;
  referenceFilelist: File[];
  setReferenceFileList: (values: File[]) => void;
  clearFiles: () => void;
  removeSingleReferenceFile: (index: number) => void;

  options: Options[][];
  setOptions: (index: number, options: Options[]) => void;

  inputValues: String[];
  setInputValues: (values: String[]) => void;

  prompts: any[];
  setPrompts: (values: any[]) => void;

  selectedTools: Array<string | null>;
  setSelectedTools: (values: Array<string | null>) => void;

  selectedOption: string;
  setSelectedOption: (values: string) => void;

  isContentDirty: boolean;
  setIsContentDirty: (isContentDirty: boolean) => void;

  clearPrompts: () => void;

  isSubmitClicked: boolean;
  setIsSubmitClicked: (value: boolean) => void;
  isOptionsEmpty: boolean;
  setIsOptionsEmpty: (value: boolean) => void;

  // file upload
  uploadRef: boolean;
  setUploadRef: (value: boolean) => void;
  refFileIds: string[];
  setRefFileIds: (value: string[]) => void;
  removeRefFileId: (fileId: string) => void;
  fileStatus: string | undefined;
  setFileStatus: (value: string) => void;
  isFileUploading: boolean;
  setIsFileUploading: (value: boolean) => void;
  isVideoUploading: boolean;
  setIsVideoUploading: (value: boolean) => void;
  isDeletingFile: boolean;
  setIsDeletingFile: (value: boolean) => void;
  isFileProgressError: boolean;
  setIsFileProgressError: (value: boolean) => void;
  fileErrorMessage: string;
  setFileErrorMessage: (value: string) => void;
  fileIdMap: { [key: string]: string };
  setFileIdMap: (fileIdMap: { [key: string]: string }) => void;
  removeFileIdMapEntry: (fileId: string) => void;

  isEditClicked: boolean;
  setIsEditClicked: (value: boolean) => void;
  isOptionsClicked: boolean;
  setIsOptionsClicked: (value: boolean) => void;

  isEditCategory: boolean;
  setIsEditCategory: (value: boolean) => void;
  currentCategory: ICategory;
  setCurrentCategory: (value: ICategory) => void;

  // file upload input
  uploadFileInput: boolean;
  setUploadFileInput: (value: boolean) => void;
  fileInputId: string;
  setFileInputId: (value: string) => void;

  time: string;
  setTime: (value: string) => void;
}

export const maxName = (value: string) => {
  const newName = value?.length > 25 ? `${value?.slice(0, 20)}...` : value;
  return newName;
};

const defaultValues = {
  inputValues: [],
  prompts: [],
  selectedTools: [],
  selectedOption: '',
};

const useInstructBotStore = create<InstructBotState>((set) => ({
  inputKey: [],
  setInputKey: (keys: string[]) => set({ inputKey: keys }),
  inputValue: [],
  setInputValue: (values) => set({ inputValue: values }),
  inputTools: [],
  setInputTools: (value) => set({ inputTools: value }),
  inputMode: [],
  setInputMode: (value) => set({ inputMode: value }),
  inputFiles: [],
  setInputFiles: (value) => set({ inputFiles: value }),
  onInputToolChange: (value: string | null, index: number) => {
    set((state: InstructBotState) => {
      const updatedTools: (string | null)[] = Array.from<
        string | null,
        string | null
      >({ length: state.inputTools?.length || 0 }, (_, i) => {
        return i === index ? value : null;
      });
      return { inputTools: updatedTools } as Partial<InstructBotState>;
    });
  },

  onInputModeChange: (value: string, index: number) => {
    set((state) => {
      const updatedMode = state.inputMode || [];
      updatedMode[index] = value === 'answerField' ? 'answerField' : value;
      return { inputMode: updatedMode };
    });
  },
  onInputKeyChange: (event, index) => {
    const { value } = event.target;
    set((state) => {
      const newValues = [...state.inputKey];
      newValues[index] = value;

      return { inputKey: newValues };
    });
  },
  onInputValueChange: (event, index, tagId) => {
    const { value } = event.target;
    set((state) => {
      const newValues = [...state.inputValue];
      newValues[index] = value;

      // Update the specific Tag's innerText
      const tagElement = document.getElementById(tagId);
      if (tagElement) {
        // Access the first child node (assuming text content is the first child)
        const textNode = tagElement.firstChild;

        if (textNode && textNode.nodeType === Node.TEXT_NODE) {
          // Update the text content without affecting the close icon
          textNode.textContent = maxName(value || 'User Input');
        }
      }

      return { inputValue: newValues };
    });
  },
  addEmptyKey: () => {
    set((state) => ({ inputKey: [...state.inputKey, ''] }));
  },
  addEmptyValue: () => {
    set((state) => ({ inputValue: [...state.inputValue, ''] }));
  },
  removeKeyValuePair: (index) => {
    set((state) => {
      // Remove the item at the specified index from each array
      const newKeyValues = state.inputKey.filter((_, i) => i !== index);
      const newValueValues = state.inputValue.filter((_, i) => i !== index);
      const newToolValues = state.inputTools?.filter((_, i) => i !== index);
      const newModeValues = state.inputMode.filter((_, i) => i !== index);
      const newOptions = state.options.filter((_, i) => i !== index);

      // Remove the corresponding element from the DOM
      const promptRef = document.getElementById(`parent-span-${index}`);
      if (promptRef) {
        promptRef.remove();
      }

      // If the deleted item was not the last one, update the indices of the remaining elements
      if (index !== state.inputKey.length - 1) {
        const updatedPromptRefs = document.querySelectorAll(
          '[id^="parent-span-"]',
        );
        updatedPromptRefs.forEach((ref) => {
          // Extract the index from the id
          const keyIndexString = ref.id.replace('parent-span-', '');
          const keyIndex = parseInt(keyIndexString, 10);
          if (!isNaN(keyIndex) && keyIndex > index) {
            // Update the id with the new index
            const newId = `parent-span-${keyIndex - 1}`;
            ref.id = newId;
          }
        });
      }

      return {
        inputKey: newKeyValues,
        inputValue: newValueValues,
        inputTools: newToolValues,
        inputMode: newModeValues,
        options: newOptions,
      };
    });
  },

  clearInputKeyandValue: () => {
    set({ inputKey: [], inputValue: [] });
  },
  styleFileList: [],
  setStyleFileList: (value: File[]) => set({ styleFileList: value }),
  referenceFilelist: [],
  setReferenceFileList: (values: File[]) =>
    set((state) => ({
      referenceFilelist: Array.from(
        new Set([...state.referenceFilelist, ...values]),
      ),
    })),
  clearFiles: () => {
    set({
      referenceFilelist: [],
    });
  },
  removeSingleReferenceFile: (index: number) =>
    set((state) => ({
      referenceFilelist: state.referenceFilelist.filter((_, i) => i !== index),
    })),

  options: [
    [{ id: 1, label: 'Add user input option 1 (Required)', value: '' }],
  ],

  setOptions: (index: number, options) => {
    set((state) => {
      const updatedOptions = [...state.options];

      updatedOptions[index] = options.map((option) => ({
        id: option.id,
        label: option.label,
        value: option.value,
      }));

      return { options: updatedOptions };
    });
  },

  ...defaultValues,

  setInputValues: (values) => set({ inputValues: values }),

  setPrompts: (values) => set({ prompts: values }),

  setSelectedTools: (values) => set({ selectedTools: values }),

  setSelectedOption: (values) => set({ selectedOption: values }),

  isContentDirty: false,
  setIsContentDirty: (isContentDirty) => set({ isContentDirty }),

  clearPrompts: () =>
    set({
      selectedTools: defaultValues.selectedTools,
    }),

  isSubmitClicked: false,
  setIsSubmitClicked: (value: boolean) => set({ isSubmitClicked: value }),
  isOptionsEmpty: false,
  setIsOptionsEmpty: (value: boolean) => set({ isOptionsEmpty: value }),

  // file upload
  uploadRef: true,
  setUploadRef: (value: boolean) => set({ uploadRef: value }),
  refFileIds: [],
  setRefFileIds: (value: string[]) =>
    set((state) => ({
      ...state,
      refFileIds: [...state.refFileIds, ...value],
    })),
  removeRefFileId: (fileId: string) =>
    set((state) => ({
      refFileIds: state.refFileIds.filter((id) => id !== fileId),
    })),
  removeFileIdMapEntry: (fileId: string) =>
    set((state) => {
      const newFileIdMap = { ...state.fileIdMap };
      delete newFileIdMap[fileId];
      return { fileIdMap: newFileIdMap };
    }),
  fileStatus: undefined,
  setFileStatus: (value: string) => set({ fileStatus: value }),
  isFileUploading: false,
  setIsFileUploading: (value: boolean) => set({ isFileUploading: value }),
  isVideoUploading: false,
  setIsVideoUploading: (value: boolean) => set({ isVideoUploading: value }),
  isDeletingFile: false,
  setIsDeletingFile: (value: boolean) => set({ isDeletingFile: value }),
  isFileProgressError: false,
  setIsFileProgressError: (value: boolean) =>
    set({ isFileProgressError: value }),
  fileErrorMessage: '',
  setFileErrorMessage: (value: string) => set({ fileErrorMessage: value }),
  fileIdMap: {},
  setFileIdMap: (fileIdMap: { [key: string]: string }) => set({ fileIdMap }),

  isEditClicked: false,
  setIsEditClicked: (value: boolean) => set({ isEditClicked: value }),
  isOptionsClicked: false,
  setIsOptionsClicked: (value: boolean) => set({ isOptionsClicked: value }),

  isEditCategory: false,
  setIsEditCategory: (value: boolean) => set({ isEditCategory: value }),
  currentCategory: category,
  setCurrentCategory: (value: ICategory) => set({ currentCategory: value }),

  // file upload
  uploadFileInput: true,
  setUploadFileInput: (value: boolean) => set({ uploadFileInput: value }),
  fileInputId: '',
  setFileInputId: (value: string) => set({ fileInputId: value }),

  time: '',
  setTime: (value: string) => set({ time: value }),
}));

export default useInstructBotStore;
