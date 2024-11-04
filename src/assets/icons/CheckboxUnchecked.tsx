const CheckboxUnchecked = ({ className }: { className?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 16 16"
      fill="none"
    >
      <path
        d="M0.75 4C0.75 2.20507 2.20507 0.75 4 0.75H12C13.7949 0.75 15.25 2.20507 15.25 4V12C15.25 13.7949 13.7949 15.25 12 15.25H4C2.20507 15.25 0.75 13.7949 0.75 12V4Z"
        fill="white"
        stroke="#01010B"
        strokeWidth="1.5"
      />
    </svg>
  );
};

export default CheckboxUnchecked;
