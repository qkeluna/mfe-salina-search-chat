import { cn } from '@/lib/utils';

type File2Props = { className?: string };

const File2 = ({ className }: File2Props) => {
  return (
    <svg
      className={cn('aspect-square w-[1rem]', className)}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="24" height="24" rx="6" fill="#1462EC" />
      <path
        d="M15.3333 16.1667H9.5"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.3333 12.8333H12.8333"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.0833 13.6667C19.0833 16.8094 19.0833 18.3808 18.046 19.3571C17.0087 20.3334 15.3391 20.3334 12 20.3334H11.3561C8.63838 20.3334 7.27954 20.3334 6.33588 19.6686C6.06551 19.4781 5.82547 19.2522 5.62307 18.9977C4.91666 18.1095 4.91666 16.8306 4.91666 14.2728V12.1516C4.91666 9.68229 4.91666 8.44763 5.30744 7.46154C5.93566 5.87626 7.26427 4.62581 8.94862 4.03454C9.99635 3.66675 11.3082 3.66675 13.9318 3.66675C15.4311 3.66675 16.1807 3.66675 16.7793 3.87691C17.7418 4.21479 18.501 4.92933 18.86 5.8352C19.0833 6.39868 19.0833 7.1042 19.0833 8.51523V13.6667Z"
        stroke="white"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M4.91666 12.0001C4.91666 10.466 6.16031 9.22231 7.69443 9.22231C8.24926 9.22231 8.90336 9.31952 9.4428 9.17498C9.92209 9.04655 10.2965 8.67218 10.4249 8.19288C10.5694 7.65345 10.4722 6.99935 10.4722 6.44452C10.4722 4.9104 11.7159 3.66675 13.25 3.66675"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default File2;
