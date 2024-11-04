import { cn } from '@/lib/utils';

const WebSearchIcon = ({ className }: { className: string }) => {
  return (
    <svg
      className={cn('aspect-auto w-[1rem]', className)}
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M14.6667 7.99998C14.6667 4.31808 11.6819 1.33331 8.00001 1.33331C4.31811 1.33331 1.33334 4.31808 1.33334 7.99998C1.33334 11.6818 4.31811 14.6666 8.00001 14.6666"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M13.3333 3.79931C12.7102 3.84422 11.9121 4.08547 11.3586 4.80183C10.359 6.09572 9.35932 6.20369 8.69292 5.77239C7.69325 5.12545 8.53332 4.07755 7.36005 3.50808C6.59541 3.13693 6.48879 2.12695 6.91439 1.33331"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M1.33334 7.33331C1.84168 7.77471 2.55365 8.17878 3.3925 8.17878C5.12563 8.17878 5.47226 8.50991 5.47226 9.83451C5.47226 11.1591 5.47226 11.1591 5.81888 12.1525C6.04435 12.7987 6.12316 13.4449 5.67374 14"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M13.2659 13.2859L14.6667 14.6667M14.0722 11.364C14.0722 12.8537 12.8621 14.0613 11.3694 14.0613C9.87672 14.0613 8.66666 12.8537 8.66666 11.364C8.66666 9.87429 9.87672 8.66669 11.3694 8.66669C12.8621 8.66669 14.0722 9.87429 14.0722 11.364Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
};

export default WebSearchIcon;
