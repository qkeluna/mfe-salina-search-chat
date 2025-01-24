/**
 * Props for the NoteTagsItem component.
 * @typedef {Object} NoteTagsItemProp
 * @property {any} item - The tag item to be displayed.
 * @property {number} idx - The index of the tag item.
 * @property {function} handleEdit - Function to handle editing of the tag item.
 * @property {function} handleDeleteTag - Function to handle deletion of the tag item.
 */
/**
 * NoteTagsItem component renders a tag with options to edit or delete it.
 * It displays a loading spinner when a tag is being deleted.
 *
 * @component
 * @param {NoteTagsItemProp} props - The props for the component.
 * @returns {JSX.Element} The rendered component.
 */
/* eslint-disable react/button-has-type */
/* eslint-disable react/no-array-index-key */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable no-underscore-dangle */
import { Dispatch, SetStateAction, useState } from 'react';
import { AiOutlineLoading3Quarters } from 'react-icons/ai';
import { IoMdClose } from 'react-icons/io';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useLocation } from 'react-router-dom';

interface NoteTagsItemProp {
  item: any;
  idx: number;
  handleEdit: (item: any, idx: number) => void;
  handleDeleteTag: (
    item: any,
    setisDeletingTag: Dispatch<SetStateAction<boolean>>,
  ) => void;
}
const NoteTagsItem = ({
  item,
  idx,
  handleEdit,
  handleDeleteTag,
}: NoteTagsItemProp) => {
  const [isDeletingTag, setisDeletingTag] = useState<boolean>(false);

  const { pathname } = useLocation();
  const isInChat = pathname.includes('chat');
  const isInDocument = pathname.includes('document');

  return (
    <div
      className={cn(
        'rounded-full border border-stroke-card duration-300 bg-background-main hover:bg-hover-card p-1 px-2 font-[500] max-w-[300px] cursor-pointer   flex items-center gap-1 text-xs',
        (isInChat || isInDocument) && 'max-w-[275px]',
      )}
    >
      <div className=" truncate " onClick={() => handleEdit(item, idx)}>
        {item}
      </div>
      <button
        id="delete-button-notetags"
        disabled={isDeletingTag}
        onClick={() => handleDeleteTag(item, setisDeletingTag)}
      >
        {isDeletingTag ? (
          <motion.div
            animate={{
              rotate: -360,
            }}
            transition={{
              duration: 1,
              repeat: Infinity,
            }}
          >
            <AiOutlineLoading3Quarters className="text-icon-main" />
          </motion.div>
        ) : (
          <IoMdClose className="cursor-pointer" />
        )}
      </button>
    </div>
  );
};
export default NoteTagsItem;
