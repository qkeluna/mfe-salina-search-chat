/**
 * AddEditTagsModal component allows users to add or edit tags for a note.
 *
 * @param {Object} props - Component properties.
 * @param {string} props.tagValue - The current value of the tag input.
 * @param {Function} props.setTagValue - Function to update the tag value.
 * @param {Function} props.close - Function to close the modal.
 * @param {number|null} props.editIndex - Index of the tag being edited, or null if adding a new tag.
 * @param {Function} props.setEditIndex - Function to set the index of the tag being edited.
 * @param {string} props.newTitle - The new/current title for the note.
 * @param {string} props.currentContent - The new/current content of the note.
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
import { useLocation, useParams } from 'react-router-dom';
import { cn } from '@/lib/utils';

const AddEditTagsModal = ({
  tagValue,
  setTagValue,
  close,
  editIndex,
  setEditIndex,
  newTitle, // Accept newTitle
  currentContent, // Accept currentContent
}: any) => {
  const { selectedNote, setSelectedNote } = useNotesStore();
  const { updateNote, getNotes } = useNotes();
  const { mutateAsync: updateNoteMutation } = useMutation(updateNote);
  const { mutateAsync: getNotesMutation } = useMutation(getNotes);
  const [filteredTags, setFilteredTags] = useState(selectedNote?.tags);
  const [disableInput, setDisableInput] = useState(false);
  //   const [editIndex, setEditIndex] = useState<number | null>(null);
  const { folderIdPath } = useParams();

  const { pathname } = useLocation();

  /**
   * Fetches the current note and updates the selected note in the store.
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
   * Handles the key down event for the input field.
   * Updates or adds a tag when the Enter key is pressed.
   *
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
          {
            ...selectedNote,
            tags: newFilteredTags,
            title: newTitle, // Include newTitle
            content: currentContent, // Include currentContent
          },

          {
            onSuccess: () => {
              setFilteredTags(newFilteredTags);
              setTagValue('');
              setDisableInput(false);
              setEditIndex(null);
              handleFetchCurrentNote();
              close(false);
            },
            onError: () => {
              close(false);
            },
          },
        );
      } else {
        const newFilteredTags = [...filteredTags, tagValue];
        setDisableInput(true);
        if (filteredTags.includes(tagValue)) {
          setDisableInput(false);
          setTagValue('');
          close(false);
          return toast({
            variant: 'destructive',
            title: toastLang.error,
            description: 'Tag Already Exists',
          });
        }
        updateNoteMutation(
          {
            ...selectedNote,
            tags: newFilteredTags,
            title: newTitle, // Include newTitle
            content: currentContent, // Include currentContent
          },
          {
            onSuccess: () => {
              setFilteredTags(newFilteredTags);
              setTagValue('');
              setDisableInput(false);
              handleFetchCurrentNote();
              close(false);
            },
            onError: () => {
              close(false);
            },
          },
        );
      }
    }
  };

  return (
    <div className="modal_floater absolute left-0 right-0 top-0 z-50 flex h-full items-center justify-center">
      <div className="fixed left-0 top-0 z-20 h-[100vh] w-[100vw] bg-black opacity-50"></div>
      <div
        className={cn(
          'z-40 flex w-[50vw] flex-col gap-2 rounded-md bg-background-main p-4',
          !pathname.includes('notes') && 'w-[90%]',
        )}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center justify-center gap-2">
            <p className="text-lg font-semibold">
              {editIndex !== null ? 'Edit' : 'Add'} Tag
            </p>
            <LuTags className="h-4 w-4" />
          </div>
          <div
            onClick={() => {
              setTagValue('');
              setEditIndex(null);
              close(false);
            }}
          >
            <IoMdClose className="cursor-pointer text-lg" />
          </div>
        </div>
        {/* End of Top Content */}
        <div className="grid w-full grid-cols-1 gap-2">
          <div className="flex flex-col gap-2">
            <input
              id="add-tag-input-addtags"
              type="text"
              disabled={disableInput}
              value={tagValue}
              onChange={(e) => setTagValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="rounded-md border border-stroke-card bg-background-main p-2 text-[14px] placeholder-placeholder-main outline-none"
              placeholder="+ Add Tag"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddEditTagsModal;
