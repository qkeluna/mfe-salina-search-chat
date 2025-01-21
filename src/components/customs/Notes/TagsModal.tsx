/**
 * TagsModal component allows users to view, add, edit, and delete tags for a selected note.
 * It handles the state and updates the note's tags accordingly.
 *
 * @component
 * @param {Object} props - Component properties.
 * @param {Function} props.handleDeleteTag - Function to handle the deletion of a tag.
 * @param {Function} props.close - Function to close the modal.
 * @returns {JSX.Element} The rendered component.
 */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable react/self-closing-comp */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { IoMdClose } from 'react-icons/io';
import { LuTags } from 'react-icons/lu';
import { useState } from 'react';
import { useNotes } from '@/dataServices/salina/getNotes';
import { useMutation } from 'react-query';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { toast } from '@/components/ui/use-toast';
import { toastLang } from '@/lib/lang/toastLang';
import { useParams } from 'react-router-dom';

const TagsModal = ({ handleDeleteTag, close }: any) => {
  const [tagValue, setTagValue] = useState<string | undefined>('');
  const { selectedNote, setSelectedNote } = useNotesStore();
  const { updateNote, getNotes } = useNotes();
  const { mutateAsync: updateNoteMutation } = useMutation(updateNote);
  const { mutateAsync: getNotesMutation } = useMutation(getNotes);
  const [filteredTags, setFilteredTags] = useState(selectedNote?.tags);
  const [disableInput, setDisableInput] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const { folderIdPath } = useParams();

  /**
   * Fetches the current note to update the selected note state.
   */
  const handleFetchCurrentNote = () => {
    const payload: any = { _id: selectedNote?._id };
    if (folderIdPath) {
      payload.append('folder_id', folderIdPath);
    }

    getNotesMutation(payload, {
      onSuccess: (res) => {
        setSelectedNote(res.data[0]);
      },
      onError: () => {
        // console.log('Error');
      },
    });
  };

  /**
   * Handles the key down event for the input field to add or edit tags.
   * @param {KeyboardEvent} e - The keyboard event.
   */
  const handleKeyDown = (e: any) => {
    if (e.key === 'Enter') {
      if (editIndex !== null) {
        const newFilteredTags = filteredTags.map((item: any, i: number) => {
          if (i === editIndex) return tagValue;
          return item;
        });

        updateNoteMutation(
          { ...selectedNote, tags: newFilteredTags },
          {
            onSuccess: () => {
              setFilteredTags(newFilteredTags);
              setTagValue('');
              setDisableInput(false);
              setEditIndex(null);
              handleFetchCurrentNote();
            },
            onError: (err) => {
              // eslint-disable-next-line no-console
              console.log(err);
            },
          },
        );
      } else {
        const newFilteredTags = [...filteredTags, tagValue];
        setDisableInput(true);
        if (filteredTags.includes(tagValue)) {
          setDisableInput(false);
          setTagValue('');
          return toast({
            variant: 'destructive',
            title: toastLang.error,
            description: 'Tag Already Exists',
          });
        }
        updateNoteMutation(
          { ...selectedNote, tags: newFilteredTags },
          {
            onSuccess: () => {
              setFilteredTags(newFilteredTags);
              setTagValue('');
              setDisableInput(false);
              handleFetchCurrentNote();
            },
            onError: (err) => {
              // eslint-disable-next-line no-console
              console.log(err);
            },
          },
        );
      }
    }
  };
  /**
   * Sets the tag value and index for editing a tag.
   * @param {string} tagText - The text of the tag to edit.
   * @param {number} idx - The index of the tag to edit.
   */
  const handleEdit = (tagText: string, idx: number) => {
    setTagValue(tagText);
    setEditIndex(idx);
  };

  return (
    <div className="absolute z-50  h-full flex items-center justify-center   top-0 left-0 right-0">
      <div className="fixed top-0 left-0 w-[100vw] h-[100vh] bg-black opacity-50 z-20"></div>
      <div className="z-40 rounded-md w-[50vw] min-h-[500px]  p-4 bg-white flex gap-2 flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-center gap-2">
            <p className="font-semibold text-lg">Tags</p>
            <LuTags className="h-4 w-4" />
          </div>
          <div onClick={() => close(false)}>
            <IoMdClose className="cursor-pointer text-lg" />
          </div>
        </div>
        {/* End of Top Content */}
        <div className="grid grid-cols-1 gap-2 w-full ">
          <div className="flex flex-col gap-2">
            <input
              id="add-tag-input-tagsmodal"
              type="text"
              disabled={disableInput}
              value={tagValue}
              onChange={(e) => setTagValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="border border-gray p-2 rounded-md placeholder-black outline-none text-[14px]"
              placeholder="+ Add Tag"
            />
            <div className="flex flex-wrap gap-2 ">
              {filteredTags?.map((item: string, idx: number) => (
                <div
                  title={item}
                  className="rounded-full  cursor-pointer bg-gray-500 p-1 px-2 font-[500]  flex items-center  gap-2 text-sm"
                  key={`${item}${idx}`}
                >
                  <div onClick={() => handleEdit(item, idx)}>
                    <p className="max-w-[330px] truncate">{item}</p>
                  </div>
                  <div
                    onClick={() => {
                      setFilteredTags(
                        filteredTags.filter((tag: any) => tag !== item),
                      );
                      handleDeleteTag(item);
                    }}
                  >
                    <IoMdClose className="cursor-pointer" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TagsModal;
