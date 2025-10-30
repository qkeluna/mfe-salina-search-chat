import Icon from '@/assets/icons/Icon';
import {
  AvatarFallback,
  AvatarImage,
  Avatar as ImageAvatar,
} from '@/components/ui/avatar';
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { ellipseText } from '@/lib/helpers/ellipseText';
import { getUserAvatar } from '@/lib/helpers/getUserAvatar';
import { cn } from '@/lib/utils';
import { MAIN_ROUTES } from '@/routings/mainRoutes';
import { AUTH_ROUTES } from '@/routings/publicRoutes';
import { useAuthStore } from '@/zustand/stores/authStore';
import { useMemo } from 'react';

export const ProfileSidebarItem = () => {
  // ********************** HOOKS ************************
  const { user, removeUser, removeSalinaToken } = useAuthStore();
  // ********************** HOOKS ************************

  const items = [
    {
      key: '5',
      label: (
        <div className="flex flex-col items-start text-text-paragraph">
          <p className="capitalize">username</p>
          <p
            className="flex w-full items-center gap-2 text-xs font-normal text-icon-main"
            title={
              user?.username
                ? user?.username
                : `${user?.first_name} ${user?.last_name}`
            }
          >
            {user?.username
              ? ellipseText(user?.username, 15)
              : ellipseText(
                  `${user?.first_name} ${user?.last_name}` || 'username',
                  15,
                )}
          </p>
        </div>
      ),
    },
    {
      key: '2',
      label: 'Account Settings',
      separator: true,
      className: 'hover:bg-hover-home-dropdown p-2 cursor-pointer',
      onClick: () => {
        window.location.href = MAIN_ROUTES.ACCOUNT_SETTINGS;
      },
    },
    // TODO: Uncomment this when the credits are implemented
    // {
    //   key: '6',
    //   label: 'Credits',
    //   className: 'hover:bg-hover-home-dropdown p-2 cursor-pointer',
    //   onClick: () => {
    //     window.location.href = MAIN_ROUTES.CREDITS;
    //   },
    // },
    {
      key: '3',
      label: 'Release Notes',
      className: 'hover:bg-hover-home-dropdown p-2 cursor-pointer',
      onClick: () => {
        window.location.href = MAIN_ROUTES.RELEASE_NOTES;
      },
    },
    {
      key: '7',
      label: 'Terms of Service',
      className: 'hover:bg-hover-home-dropdown p-2 cursor-pointer',
      onClick: () => {
        window.location.href = MAIN_ROUTES.TERMS_OF_SERVICE;
      },
    },
    {
      key: '8',
      label: 'Privacy Policy',
      className: 'hover:bg-hover-home-dropdown p-2 cursor-pointer',
      onClick: () => {
        window.location.href = MAIN_ROUTES.PRIVACY_POLICY;
      },
    },
    {
      key: '4',
      separator: true,
      label: 'Logout',
      onClick: () => {
        removeUser();
        removeSalinaToken();
        window.location.href = AUTH_ROUTES.LOGIN;
        window.location.reload();
      },
    },
  ];

  return (
    <>
      {items.map((item) => (
        <>
          {item.separator && <DropdownMenuSeparator className="opacity-100" />}
          <DropdownMenuItem
            onClick={(e) => {
              e.stopPropagation();
              item.onClick?.();
            }}
            className={cn(
              'cursor-pointer hover:bg-hover-home-dropdown',
              item.key === '5' &&
                'hover-bg-transparent cursor-default focus:bg-transparent',
            )}
            key={item.key}
          >
            {item.label}
          </DropdownMenuItem>
        </>
      ))}
    </>
  );
};

export const ProfileSidebarTriggerButton = () => {
  const { user, salinaToken } = useAuthStore();

  const imageUrl = useMemo(() => {
    return getUserAvatar(user.profile_image, salinaToken.access_token);
  }, [user.profile_image, salinaToken.access_token]);

  return (
    <ImageAvatar className="size-5 !border-0">
      <AvatarImage className="object-cover" src={imageUrl} alt="user" />
      <AvatarFallback>
        <Icon.ProfileAvatar className="w-full" />
      </AvatarFallback>
    </ImageAvatar>
  );
};
