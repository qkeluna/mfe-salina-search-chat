interface Props {
  className?: string;
}

const EditIcon = ({ className }: Props) => {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10 14H14.5"
        stroke="black"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.25 5.74816C12.4489 5.54925 12.7187 5.4375 13 5.4375C13.1393 5.4375 13.2772 5.46493 13.4059 5.51824C13.5346 5.57154 13.6515 5.64967 13.75 5.74816C13.8485 5.84665 13.9266 5.96358 13.9799 6.09226C14.0332 6.22095 14.0607 6.35887 14.0607 6.49816C14.0607 6.63745 14.0332 6.77537 13.9799 6.90406C13.9266 7.03274 13.8485 7.14967 13.75 7.24816L7.5 13.4982L5.5 13.9982L6 11.9982L12.25 5.74816Z"
        stroke="black"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default EditIcon;
