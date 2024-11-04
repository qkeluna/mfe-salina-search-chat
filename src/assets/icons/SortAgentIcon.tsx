import { IconProps } from '@/lib/typings/IconProps';

const SortAgentIcon = ({ height, width, color }: IconProps) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
    >
      <path
        d="M7 20H9V8H12L8 4L4 8H7V20ZM20 16H17V4H15V16H12L16 20L20 16Z"
        fill={color}
      />
    </svg>
  );
};

export default SortAgentIcon;
