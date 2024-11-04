import { IconProps } from '@/lib/typings/IconProps';

const File = ({ width, height, className }: IconProps) => {
  return (
    <svg
      className={className}
      width={width}
      height={height}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M13.3333 14.166H7.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.3359 10.834H10.8359"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.0807 11.666C17.0807 14.8087 17.0807 16.3801 16.0434 17.3563C15.0061 18.3327 13.3365 18.3327 9.9974 18.3327H9.35348C6.63579 18.3327 5.27695 18.3327 4.33329 17.6678C4.06291 17.4773 3.82288 17.2514 3.62048 16.9969C2.91406 16.1088 2.91406 14.8298 2.91406 12.2721V10.1508C2.91406 7.68156 2.91406 6.4469 3.30485 5.46081C3.93307 3.87553 5.26168 2.62508 6.94603 2.03381C7.99375 1.66602 9.30556 1.66602 11.9292 1.66602C13.4285 1.66602 14.1781 1.66602 14.7767 1.87618C15.7392 2.21406 16.4984 2.9286 16.8574 3.83447C17.0807 4.39795 17.0807 5.10347 17.0807 6.5145V11.666Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M2.91406 9.99935C2.91406 8.46527 4.15771 7.22157 5.69184 7.22157C6.24666 7.22157 6.90076 7.31879 7.4402 7.17425C7.9195 7.04582 8.29386 6.67145 8.42231 6.19215C8.56681 5.65272 8.46965 4.99862 8.46965 4.44379C8.46965 2.90967 9.71331 1.66602 11.2474 1.66602"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default File;
