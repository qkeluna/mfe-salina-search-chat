interface Props {
  className?: string;
}

const ClearContext = ({ className }: Props) => {
  return (
    <svg
      className={`${className} w-[24px] h-[24px]`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M18.37 2.62913L14 6.99913L12.41 5.40913C12.0353 5.03663 11.5284 4.82755 11 4.82755C10.4716 4.82755 9.96473 5.03663 9.59 5.40913L8 6.99913L17 15.9991L18.59 14.4091C18.9625 14.0344 19.1716 13.5275 19.1716 12.9991C19.1716 12.4708 18.9625 11.9639 18.59 11.5891L17 9.99913L21.37 5.62913C21.7678 5.23131 21.9913 4.69174 21.9913 4.12913C21.9913 3.56652 21.7678 3.02696 21.37 2.62913C20.9722 2.23131 20.4326 2.00781 19.87 2.00781C19.3074 2.00781 18.7678 2.23131 18.37 2.62913Z"
        stroke="black"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 8C7 11 5 11.5 2 12L10 22C12 21 16 17 16 15"
        stroke="black"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.5 17.5L4.5 15"
        stroke="black"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ClearContext;
