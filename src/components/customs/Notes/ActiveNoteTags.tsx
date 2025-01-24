/**
 * ActiveNoteTags component manages and displays tags for the active note.
 *
 * @param {Object} props - Component properties.
 * @param {string} props.newTitle - The new title for the note.
 * @param {string} props.currentContent - The current content of the note.
 */

/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */
// import { useState } from 'react';
import { useNotes } from '@/dataServices/salina/getNotes';
import { useNotesStore } from '@/zustand/stores/notesStore';
import { IoMdAdd } from 'react-icons/io';
import { LuTags } from 'react-icons/lu';
import { useMutation } from 'react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { Dispatch, SetStateAction, useEffect, useState } from 'react';
import TagsModal from './TagsModal';
import AddEditTagsModal from './AddEditTagsModal';
import NoteTagsItem from './NoteTagsItem';

// eslint-disable-next-line react/prop-types
const ActiveNoteTags = ({ newTitle, currentContent }: any) => {
  const { selectedNote, setSelectedNote, isTagsModalOpen, setIsTagsModalOpen } =
    useNotesStore();
  const { updateNote, getNotes } = useNotes();
  const { folderIdPath } = useParams();
  const navigate = useNavigate();

  const { mutateAsync: updateNoteMutation } = useMutation(updateNote);
  const { mutateAsync: getNotesMutation } = useMutation(getNotes);
  const [isViewMore, setIsViewMore] = useState(false);
  const [isTagAction, setIsTagAction] = useState(false);
  const [tagValue, setTagValue] = useState('');
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [isInitialMount, setIsInitialMount] = useState(true);

  /**
   * Handles the edit action for a tag.
   *
   * @param {string} tagText - The text of the tag to edit.
   * @param {number} idx - The index of the tag in the list.
   */
  const handleEdit = (tagText: string, idx: number) => {
    setTagValue(tagText);
    setEditIndex(idx);
    setIsTagAction(true);
  };

  /**
   * Fetches the current note based on the selected note and folder path.
   */
  const handleFetchCurrentNote = () => {
    let payload;
    if (folderIdPath) {
      payload = { _id: selectedNote?._id, folder_id: folderIdPath };
    } else {
      payload = { _id: selectedNote?._id };
    }

    getNotesMutation(payload, {
      onSuccess: (res) => {
        setSelectedNote(res.data[0]);
      },
      onError: (err: any) => {
        if (err.response.data.server_response.includes("Note doesn't exist.")) {
          navigate('/notes');
        }
      },
    });
  };

  /**
   * Handles the deletion of a tag from the note.
   *
   * @param {string} tag - The tag to delete.
   * @param {Dispatch<SetStateAction<boolean>>} setisDeletingTag - Function to set the deleting state.
   */
  const handleDeleteTag = (
    tag: string,
    setisDeletingTag: Dispatch<SetStateAction<boolean>>,
  ) => {
    const filteredTags = selectedNote?.tags.filter((item: any) => item !== tag);
    const params = {
      ...selectedNote,
      tags: filteredTags,
    };
    setisDeletingTag(true);
    updateNoteMutation(params, {
      onSuccess: () => {
        handleFetchCurrentNote();
        setisDeletingTag(false);
      },
      onError: (err: any) => {
        setisDeletingTag(false);
        if (err.response.data.server_response.includes("Note doesn't exist.")) {
          navigate('/notes');
        }
      },
    });
  };

  useEffect(() => {
    if (isInitialMount) {
      setIsInitialMount(false);
      return;
    }

    if (!isTagAction) {
      handleFetchCurrentNote();
    }
  }, [isTagAction]);

  return (
    <div className="h-full w-full max-w-[600px] rounded-md px-2 py-2 border border-stroke-card bg-card-main justify-between  flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center justify-center gap-2">
          <p className="font-semibold text-lg">Tags</p>
          <LuTags className="h-4 w-4" />
        </div>
        <div onClick={() => setIsTagAction(true)}>
          <IoMdAdd className="h-4 w-4 cursor-pointer" />
        </div>
      </div>
      <div className="flex gap-2 flex-wrap">
        {!isViewMore
          ? (selectedNote?.tags && Array.isArray(selectedNote.tags)
              ? selectedNote.tags
              : []
            )
              .slice(0, 5)
              .map((item: any, idx: number) => (
                <NoteTagsItem
                  key={`${item}-${idx}`}
                  item={item}
                  idx={idx}
                  handleEdit={handleEdit}
                  handleDeleteTag={handleDeleteTag}
                />
              ))
          : selectedNote?.tags?.map((item: any, idx: number) => (
              <NoteTagsItem
                key={`${item}-${idx}`}
                item={item}
                idx={idx}
                handleEdit={handleEdit}
                handleDeleteTag={handleDeleteTag}
              />
            ))}
      </div>

      <div className="flex flex-col items-end">
        {selectedNote && selectedNote.tags && selectedNote.tags.length > 5 && (
          <p
            className="underline cursor-pointer font-semibold text-xs text-primary-500"
            onClick={() => setIsViewMore(!isViewMore)}
          >
            {isViewMore ? 'SEE LESS' : 'SEE MORE'}
          </p>
        )}
      </div>
      {isTagsModalOpen && (
        <TagsModal
          handleDeleteTag={handleDeleteTag}
          close={setIsTagsModalOpen}
        />
      )}
      {isTagAction && (
        <AddEditTagsModal
          close={setIsTagAction}
          setTagValue={setTagValue}
          tagValue={tagValue}
          editIndex={editIndex}
          setEditIndex={setEditIndex}
          newTitle={newTitle} // Pass newTitle
          currentContent={currentContent} // Pass currentContent
        />
      )}
    </div>
  );
};

export default ActiveNoteTags;
