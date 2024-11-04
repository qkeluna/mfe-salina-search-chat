import { cn } from '@/lib/utils';

const Wrench2 = ({ className }: { className?: string }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={cn(className)}
      viewBox="0 0 16 16"
      fill="none"
    >
      <path
        d="M12 4.73696C11.9999 5.70486 11.0594 6.59673 9.64647 7.99307C8.73747 8.89141 7.2624 8.89034 6.35291 7.99247C4.94097 6.59707 3.99992 5.7047 4 4.73679C4.00008 3.76889 4.2362 3.57473 6.40565 1.43073C6.61441 1.22264 6.97347 1.36893 6.97347 1.66193L6.9736 3.86983C6.9736 4.43025 7.43253 4.88533 7.9996 4.88529C8.56667 4.88524 9.0264 4.43093 9.02653 3.87051L9.027 1.66257C9.02707 1.36957 9.3862 1.22322 9.59493 1.43127C11.764 3.57492 12.0001 3.76906 12 4.73696Z"
        stroke="black"
      />
      <path
        d="M10 8V12.7768C10 13.8205 9.1046 14.6667 8 14.6667C6.8954 14.6667 6 13.8205 6 12.7768V8"
        stroke="black"
        strokeLinecap="round"
      />
      <path
        d="M8.0042 12.666L8 12.6703"
        stroke="black"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default Wrench2;
