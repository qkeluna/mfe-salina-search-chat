/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/anchor-is-valid */
import { useChatStore } from '@/zustand/stores/chatStore';
import React from 'react';
import { Flex } from '../../Wrappers';

export interface INavRoutes {
  path?: string;
  icon?: React.ReactNode;
  name: string;
  key?: string;
  disable?: boolean;
  onClick?: () => void;
  defaultActive?: boolean;
}

interface Props {
  navRoutes: INavRoutes[];
  containerBg?: string;
  activeState?: any;
}

const NavBar = ({ navRoutes, containerBg, activeState }: Props) => {
  const { isLoading, chat } = useChatStore(['isLoading', 'chat']);
  const activeClass = (route: any) => {
    return activeState === route.key
      ? 'bg-white shadow-md'
      : 'hover:bg-gray-400 duration-500';
  };

  const pointer = (route: any) => {
    return !route.disable && !isLoading && !chat.buboyBotIsTyping
      ? 'pointer-events-auto'
      : 'pointer-events-none opacity-70';
  };

  const iconBgClass = (route: any) => {
    return activeState === route.key ? 'bg-gray-200 ' : '';
  };

  const textColorClass = (route: any) => {
    return activeState === route.key ? 'text-black' : 'text-textPrimary-400';
  };

  return (
    <Flex
      variant="centered"
      className={`gap-1 rounded-md ${
        containerBg || 'bg-home-card w-'
      }  p-[0.3125rem] w-fit`}
    >
      {navRoutes?.map((route: INavRoutes) => {
        return (
          <div
            key={route.key}
            className={`${pointer(route)}`}
            onClick={route.onClick}
          >
            <Flex
              key={route.key}
              variant="betweenCentered"
              className={`gap-2 cursor-pointer  w-fit rounded-md ${activeClass(
                route,
              )} py-1.5 px-3`}
            >
              <Flex
                variant="centered"
                className={`rounded-full w-5 h-5 ${iconBgClass(route)}`}
              >
                {route.icon}
              </Flex>
              <span
                className={`text-sm font-semibold ${textColorClass(
                  route,
                )} select-none`}
              >
                {route.name}
              </span>
            </Flex>
          </div>
        );
      })}
    </Flex>
  );
};

export default NavBar;
