import { IconProps } from '@/lib/typings/IconProps';

const ChatBubbleIcon = ({ className }: IconProps) => {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      stroke={className}
    >
      <path
        d="M18.3333 9.63827C18.3333 14.0409 14.6018 17.6105 9.99996 17.6105C9.45888 17.6113 8.91929 17.5612 8.38779 17.4614C8.00523 17.3895 7.81394 17.3536 7.6804 17.374C7.54685 17.3944 7.35761 17.495 6.97912 17.6963C5.90841 18.2658 4.65992 18.4668 3.45922 18.2435C3.91558 17.6822 4.22725 17.0087 4.36478 16.2867C4.44811 15.845 4.24163 15.416 3.93237 15.1019C2.52773 13.6756 1.66663 11.7536 1.66663 9.63827C1.66663 5.23566 5.39811 1.66602 9.99996 1.66602C14.6018 1.66602 18.3333 5.23566 18.3333 9.63827Z"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M9.99627 10H10.0038M13.3259 10H13.3334M6.66669 10H6.67416"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default ChatBubbleIcon;
