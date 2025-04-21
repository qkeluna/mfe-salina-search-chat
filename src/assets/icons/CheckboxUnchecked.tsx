const CheckboxUnchecked = ({ className }: { className?: string }) => {
  return (
    <svg
      viewBox="0 0 17 17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M2.69116 5.5C2.69116 3.70507 4.14624 2.25 5.94116 2.25H11.9412C13.7361 2.25 15.1912 3.70507 15.1912 5.5V11.5C15.1912 13.2949 13.7361 14.75 11.9412 14.75H5.94116C4.14624 14.75 2.69116 13.2949 2.69116 11.5V5.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
};

export default CheckboxUnchecked;
