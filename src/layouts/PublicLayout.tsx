/* eslint-disable no-return-assign */
import Icon from '@/assets/icons/Icon';
// import Logo from '@/assets/New Unified-Logo.svg';
import NotificationBanner from '@/components/customs/Banner/NotificationBanner';
import { Button } from '@/components/ui';
import { ModeToggle } from '@/components/ui/mode-toggle';
import { useTheme } from '@/providers/ThemeProvider';
import { Toaster } from '@/components/ui/toaster';
import { authLang } from '@/lib/lang/authLang';
import { ILayout } from '@/lib/typings/ILayout';
import { cn } from '@/lib/utils';
import { AUTH_ROUTES, PUBLIC_ROUTES } from '@/routings/publicRoutes';
import { useLogStore } from '@/zustand/stores/logStore';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useGeoInfo } from '@/hooks/useGeoInfo';

const PublicLayout = ({ className, children }: ILayout) => {
  const { pathname } = useLocation();

  const isOAuth = pathname.includes('/oauth');

  const isInEmbedChat = pathname === '/agent/embed';

  const { logsParameter, setLogsParameter } = useLogStore();
  const geoInfo = useGeoInfo();
  const { theme } = useTheme();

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
            <nav className="h-14 px-8 flex items-center justify-between border-0 border-b border-solid border-stroke-public-nav bg-background-main">
              <Button
                variant="ghost"
                className="flex justify-center items-center hover:bg-transparent"
                onClick={() => (window.location.href = AUTH_ROUTES.LOGIN)}
              >
                {/* <img src={Logo} alt="unified-salina-logo" className="w-36" /> */}
                <Icon.SalinaLogoUnified
                  width="144"
                  className="text-text-main"
                />
              </Button>
              <div className="flex items-center justify-end gap-2">
                {pathname.includes('login') ? (
                  <Button
                    id="register-button-main"
                    className={cn(
                      'px-4 py-1',
                      // window.location.href.includes('ai-beta') && 'hidden',
                    )}
                    size="sm"
                    onClick={() =>
                      (window.location.href = AUTH_ROUTES.REGISTER)
                    }
                  >
                    {authLang.register.type}
                  </Button>
                ) : (
                  <div className="flex items-center justify-end gap-2">
                    <span
                      className={cn(
                        'text-sm font-medium text-text-paragraph hidden sm:block',
                        theme === 'light' && 'text-[#0F172A]',
                      )}
                    >
                      {authLang.accountExist.replace(' Login', '')}
                    </span>
                    <Button
                      id="login-button-main"
                      className="px-4 py-1"
                      size="sm"
                      // onClick={() => navigate(AUTH_ROUTES.LOGIN)}
                      onClick={() => (window.location.href = AUTH_ROUTES.LOGIN)}
                    >
                      {authLang.login.type}
                    </Button>
                  </div>
                )}

                {/* Toggle Dark Mode Button */}
                <ModeToggle />
              </div>
            </nav>
          )}

          {/* Contents */}
          <div
            className={cn(
              'bg-input-custom-textarea w-full h-[calc(100vh-56px)] overflow-hidden flex items-center justify-center',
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
