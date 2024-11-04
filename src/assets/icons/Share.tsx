const Share = ({ className }: { className: string }) => {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M16 6.33203C16 7.4366 15.1046 8.33203 14 8.33203C12.8954 8.33203 12 7.4366 12 6.33203C12 5.22746 12.8954 4.33203 14 4.33203C15.1046 4.33203 16 5.22746 16 6.33203Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8 10C8 11.1046 7.10457 12 6 12C4.89543 12 4 11.1046 4 10C4 8.8954 4.89543 8 6 8C7.10457 8 8 8.8954 8 10Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M16 13.668C16 14.7726 15.1046 15.668 14 15.668C12.8954 15.668 12 14.7726 12 13.668C12 12.5634 12.8954 11.668 14 11.668C15.1046 11.668 16 12.5634 16 13.668Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M7.81836 9.16761L12.1517 7.16797M7.81836 10.8346L12.1517 12.8343"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
};

export default Share;
