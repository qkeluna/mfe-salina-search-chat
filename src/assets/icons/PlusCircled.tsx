import { IconProps } from '@/lib/typings/IconProps';

const PlusCircled = ({ className, color }: IconProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 20 20"
      fill="none"
    >
      <g clipPath="url(#clip0_2903_121590)">
        <path
          d="M9.99935 18.3327C14.6017 18.3327 18.3327 14.6017 18.3327 9.99935C18.3327 5.39698 14.6017 1.66602 9.99935 1.66602C5.39698 1.66602 1.66602 5.39698 1.66602 9.99935C1.66602 14.6017 5.39698 18.3327 9.99935 18.3327Z"
          stroke={color || 'white'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10 6.66602V13.3327"
          stroke={color || 'white'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M6.66602 10H13.3327"
          stroke={color || 'white'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <defs>
        <clipPath id="clip0_2903_121590">
          <rect width="20" height="20" fill={color || 'white'} />
        </clipPath>
      </defs>
    </svg>
  );
};

export default PlusCircled;
