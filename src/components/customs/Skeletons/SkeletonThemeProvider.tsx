import { useTheme } from '@/providers/ThemeProvider';
import { SkeletonTheme } from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

interface SkeletonThemeProps {
  children: React.ReactNode;
}

const SkeletonThemeProvider = ({ children }: SkeletonThemeProps) => {
  const { theme } = useTheme();

  return (
    <SkeletonTheme
      baseColor={theme === 'light' ? '#E8E8E8' : '#262626'}
      highlightColor={theme === 'light' ? '#F5F5F5' : '#404040'}
    >
      {children}
    </SkeletonTheme>
  );
};

export default SkeletonThemeProvider;
