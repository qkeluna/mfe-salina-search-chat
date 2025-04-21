const CheckboxChecked = ({
  className,
  checkColor,
}: {
  className?: string;
  checkColor?: string;
}) => {
  return (
    <svg
      viewBox="0 0 17 17"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <path
        d="M2.44116 5.5C2.44116 3.567 4.00817 2 5.94116 2H11.9412C13.8742 2 15.4412 3.567 15.4412 5.5V11.5C15.4412 13.433 13.8742 15 11.9412 15H5.94116C4.00817 15 2.44116 13.433 2.44116 11.5V5.5Z"
        fill="currentColor"
      />
      <path
        d="M2.44116 5.5C2.44116 3.567 4.00817 2 5.94116 2H11.9412C13.8742 2 15.4412 3.567 15.4412 5.5V11.5C15.4412 13.433 13.8742 15 11.9412 15H5.94116C4.00817 15 2.44116 13.433 2.44116 11.5V5.5Z"
        stroke="currentColor"
      />
      <path
        d="M12.9412 5.5L7.44116 11L4.94116 8.5"
        stroke={checkColor}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default CheckboxChecked;
