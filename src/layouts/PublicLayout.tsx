/* eslint-disable no-return-assign */
import Icon from '@/assets/icons/Icon';
import NotificationBanner from '@/components/customs/Banner/NotificationBanner';
import { Button } from '@/components/ui';
import { ModeToggle } from '@/components/ui/mode-toggle';
import { Toaster } from '@/components/ui/toaster';
import { useGeoInfo } from '@/hooks/useGeoInfo';
import { authLang } from '@/lib/lang/authLang';
import { ILayout } from '@/lib/typings/ILayout';
import { cn } from '@/lib/utils';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { useLogStore } from '@/zustand/stores/logStore';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const PublicLayout = ({ className, children }: ILayout) => {
  const { pathname } = useLocation();

  const isOAuth = pathname.includes('/oauth');

  const isInEmbedChat = pathname === '/agent/embed';

  const { logsParameter, setLogsParameter } = useLogStore();
  const geoInfo = useGeoInfo();

  const shared = 'h-full overflow-hidden m-0 w-full';

  const handleClassName = () => {
    return (
      pathname.includes('/shared') && !pathname.includes('/messages') && shared
    );
  };

  const showBanner = () => {
    const currentPath = pathname;
    const publicPath = Object.values(PUBLIC_ROUTES);
    return publicPath.includes(currentPath);
  };

  useEffect(() => {
    if (geoInfo && !logsParameter) {
      setLogsParameter(geoInfo);
    }
  }, [geoInfo, logsParameter]);

  return (
    <>
      {isInEmbedChat && <div className="h-screen bg-red-500/0">{children}</div>}

      {!isInEmbedChat && (
        <div className={`w-full ${className}`}>
          {showBanner() && <NotificationBanner />}

          {/* Navigation section */}
          {!isOAuth && (
            <nav className="flex h-14 items-center justify-between border-0 border-b border-solid border-stroke-public-nav bg-input-field px-8">
              <Button
                variant="ghost"
                className="flex items-center justify-center p-0 hover:bg-transparent"
                onClick={() => (window.location.href = AUTH_ROUTES.LOGIN)}
              >
                {/* <img src={Logo} alt="unified-salina-logo" className="w-36" /> */}
                <Icon.SalinaLogoUnified
                  width="144"
                  className="text-text-main"
                />
              </Button>
              <div className="relative flex items-center justify-end gap-5">
                <Button
                  id="register-button-main"
                  className="px-4 py-1"
                  size="sm"
                  onClick={() => (window.location.href = AUTH_ROUTES.REGISTER)}
                >
                  {authLang.register.type}
                </Button>

                {/* Toggle Dark Mode Button */}
                <ModeToggle />
              </div>
            </nav>
          )}

          {/* Contents */}
          <div
            className={cn(
              'flex h-[calc(100vh-56px)] w-full items-center justify-center overflow-hidden bg-input-custom-textarea',
              handleClassName(),
            )}
          >
            {children}
            <Toaster />
          </div>
        </div>
      )}
    </>
  );
};

export default PublicLayout;
