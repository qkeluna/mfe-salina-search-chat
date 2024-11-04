const Back = ({ className }: { className?: string }) => {
  return (
    //   <svg
    //     xmlns="http://www.w3.org/2000/svg"
    //     className={className}
    //     width="8"
    //     height="12"
    //     viewBox="0 0 8 12"
    //     fill="none"
    //   >
    //     <path
    //       d="M6.5 1C6.5 1 1.50001 4.68242 1.5 6C1.49999 7.31767 6.5 11 6.5 11"
    //       stroke="black"
    //       strokeWidth="1.5"
    //       strokeLinecap="round"
    //       strokeLinejoin="round"
    //     />
    //   </svg>
    // );

    <svg
      width="16"
      height="16"
      className={className}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10 4L6 8L10 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Back;
