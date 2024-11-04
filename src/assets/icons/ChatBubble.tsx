const ChatBubble = ({ className }: { className: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 14 14"
      fill="none"
    >
      <path
        d="M4.66667 7.0026H4.6725M7 7.0026H7.00583M9.33333 7.0026H9.33917M12.25 7.0026C12.25 9.57977 9.89917 11.6693 7 11.6693C6.1417 11.6722 5.29363 11.483 4.51792 11.1157L1.75 11.6693L2.56375 9.49927C2.04867 8.7771 1.75 7.92077 1.75 7.0026C1.75 4.42544 4.10083 2.33594 7 2.33594C9.89917 2.33594 12.25 4.42544 12.25 7.0026Z"
        stroke="#E05044"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ChatBubble;
