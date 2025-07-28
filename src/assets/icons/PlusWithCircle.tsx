import { useTheme } from '@/providers/ThemeProvider';

const PlusWithCircle = ({ className }: { className: string }) => {
  const { theme } = useTheme();
  const strokeColor = theme === 'dark' ? 'black' : 'white';
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="20" height="20" rx="10" fill="currentColor" />
      <path
        d="M5.33594 9.74089H10.0026M10.0026 9.74089H14.6693M10.0026 9.74089V5.07422M10.0026 9.74089V14.4076"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default PlusWithCircle;
