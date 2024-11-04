import { DragControls } from 'framer-motion';

const ReorderIcon = ({
  className,
  dragControls,
}: {
  className?: string;
  dragControls?: DragControls;
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      className={className}
      onPointerDown={(e) => dragControls?.start(e)}
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.83594 10.0007C5.83594 9.08018 6.58213 8.33398 7.5026 8.33398C8.42308 8.33398 9.16927 9.08018 9.16927 10.0007C9.16927 10.9211 8.42308 11.6673 7.5026 11.6673C6.58213 11.6673 5.83594 10.9211 5.83594 10.0007Z"
        fill="black"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.83594 4.16667C5.83594 3.24619 6.58213 2.5 7.5026 2.5C8.42308 2.5 9.16927 3.24619 9.16927 4.16667C9.16927 5.08714 8.42308 5.83333 7.5026 5.83333C6.58213 5.83333 5.83594 5.08714 5.83594 4.16667Z"
        fill="black"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M5.83594 15.8327C5.83594 14.9122 6.58213 14.166 7.5026 14.166C8.42308 14.166 9.16927 14.9122 9.16927 15.8327C9.16927 16.7532 8.42308 17.4993 7.5026 17.4993C6.58213 17.4993 5.83594 16.7532 5.83594 15.8327Z"
        fill="black"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.8359 10.0007C10.8359 9.08018 11.5821 8.33398 12.5026 8.33398C13.4231 8.33398 14.1693 9.08018 14.1693 10.0007C14.1693 10.9211 13.4231 11.6673 12.5026 11.6673C11.5821 11.6673 10.8359 10.9211 10.8359 10.0007Z"
        fill="black"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.8359 4.16667C10.8359 3.24619 11.5821 2.5 12.5026 2.5C13.4231 2.5 14.1693 3.24619 14.1693 4.16667C14.1693 5.08714 13.4231 5.83333 12.5026 5.83333C11.5821 5.83333 10.8359 5.08714 10.8359 4.16667Z"
        fill="black"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.8359 15.8327C10.8359 14.9122 11.5821 14.166 12.5026 14.166C13.4231 14.166 14.1693 14.9122 14.1693 15.8327C14.1693 16.7532 13.4231 17.4993 12.5026 17.4993C11.5821 17.4993 10.8359 16.7532 10.8359 15.8327Z"
        fill="black"
      />
    </svg>
  );
};

export default ReorderIcon;
