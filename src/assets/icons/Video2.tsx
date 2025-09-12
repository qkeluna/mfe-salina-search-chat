import { cn } from '@/lib/utils';

type Props = {
  className?: string;
};

const Video2 = ({ className }: Props) => {
  return (
    <svg
      className={cn('aspect-square w-[1rem]', className)}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="24" height="24" rx="6" fill="#FF5E5E" />
      <path
        d="M4.08333 8.25H19.9167"
        stroke="white"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M16.1667 4.08325L13.6667 8.24992"
        stroke="white"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M10.3333 4.08325L7.83333 8.24992"
        stroke="white"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M4.08333 11.9999C4.08333 8.26797 4.08333 6.40199 5.24269 5.24262C6.40207 4.08325 8.26804 4.08325 12 4.08325C15.7319 4.08325 17.5979 4.08325 18.7573 5.24262C19.9167 6.40199 19.9167 8.26797 19.9167 11.9999C19.9167 15.7318 19.9167 17.5978 18.7573 18.7573C17.5979 19.9166 15.7319 19.9166 12 19.9166C8.26804 19.9166 6.40207 19.9166 5.24269 18.7573C4.08333 17.5978 4.08333 15.7318 4.08333 11.9999Z"
        stroke="white"
        strokeWidth="1.5"
      />
      <path
        d="M14.4609 14.4124C14.3347 14.9347 13.7381 15.3038 12.5449 16.0419C11.3914 16.7554 10.8148 17.1123 10.3499 16.9689C10.1578 16.9095 9.98271 16.7969 9.84152 16.6418C9.5 16.2666 9.5 15.5389 9.5 14.0834C9.5 12.628 9.5 11.9003 9.84152 11.525C9.98271 11.3699 10.1578 11.2574 10.3499 11.198C10.8148 11.0546 11.3914 11.4114 12.5449 12.1249C13.7381 12.8631 14.3347 13.2322 14.4609 13.7544C14.513 13.97 14.513 14.1969 14.4609 14.4124Z"
        stroke="white"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Video2;
