/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import Icon from '@/assets/icons/Icon';
import { emptyDashboardLang } from '@/lib/lang/emptyDashboardLang';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { useLocation, useNavigate } from 'react-router-dom';

interface Props {
  create?: () => void;
  isLoading?: boolean;
}

const EmptyDashboard = ({ create, isLoading }: Props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;
  const getEmptyMessage = () => {
    switch (currentPath) {
      case '/chats/home':
        return emptyDashboardLang.Page.Chats;
      case '/notes':
        return emptyDashboardLang.Page.Notes;
      case '/files':
        return emptyDashboardLang.Page.Files;
      default:
        return {
          heading: 'No items found',
          label: 'You don’t have any items yet, start creating some.',
          cta: '',
          icon: <Icon.Folder className="text-[#050505] stroke-[#050505]" />,
        };
    }
  };

  const emptyMessage = getEmptyMessage();
  return (
    <div className="flex items-center justify-center flex-col gap-4 w-full h-full mt-16 text-text-paragraph">
      <div className="p-7 rounded-full bg-[#ECECEC]">{emptyMessage.icon}</div>
      <div className="flex flex-col gap-2 items-center">
        <p className="font-semibold">{emptyMessage.heading}</p>
        <p className="text-center">
          {emptyMessage.label}{' '}
          <span
            onClick={() => {
              if (currentPath === '/notes' && typeof create === 'function') {
                create();
              } else {
                navigate(MAIN_ROUTES.HOME);
              }
            }}
            className={cn(
              'text-primary-500 font-semibold underline cursor-pointer text-center',
              isLoading && 'pointer-events-none opacity-50',
            )}
          >
            {emptyMessage.cta}
          </span>
        </p>
      </div>
    </div>
  );
};

export default EmptyDashboard;
