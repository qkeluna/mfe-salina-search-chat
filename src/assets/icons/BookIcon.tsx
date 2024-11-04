const BookIcon = ({
  className,
  color,
}: {
  className: string;
  color?: string;
}) => {
  return (
    <svg
      className={className}
      viewBox="0 0 14 14"
      fill="none"
      color="black"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0.875 1.75H4.375C4.99384 1.75 5.58733 1.99583 6.02492 2.43342C6.4625 2.871 6.70833 3.46449 6.70833 4.08333V12.25C6.70833 11.7859 6.52396 11.3408 6.19577 11.0126C5.86758 10.6844 5.42246 10.5 4.95833 10.5H0.875V1.75Z"
        // stroke="#E05044"
        stroke={color}
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.5423 1.75H9.04232C8.42348 1.75 7.82999 1.99583 7.3924 2.43342C6.95482 2.871 6.70898 3.46449 6.70898 4.08333V12.25C6.70898 11.7859 6.89336 11.3408 7.22155 11.0126C7.54974 10.6844 7.99486 10.5 8.45898 10.5H12.5423V1.75Z"
        stroke={color}
        // stroke="#E05044"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default BookIcon;
