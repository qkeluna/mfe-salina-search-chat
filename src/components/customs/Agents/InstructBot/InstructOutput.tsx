/* eslint-disable react/no-unescaped-entities */
import { useChatStore } from '@/zustand/stores/chatStore';

// import { useEffect } from 'react';
import Result from '@/assets/icons/Result';
import WorkHistory from '@/assets/icons/WorkHistory';
import NavBar, { INavRoutes } from './NavBar';
import { Flex } from '../../Wrappers';
import InstructHistoryModal from './InstructHistoryModal';
import InstructResultModal from './InstructResultModal';

const InstructOutput = () => {
  const { chat, setChat, isLoading } = useChatStore([
    'chat',
    'setChat',
    'isLoading',
  ]);

  const navRoutes: INavRoutes[] = [
    {
      path: `/result`,
      icon: (
        <Result
          className={`${
            chat.instruchPanelActive === 'result'
              ? 'text-primary-500 stroke-primary-500 '
              : 'text-black stroke-textPrimary-400'
          } ${isLoading && 'pointer-events-none opacity-30'}`}
        />
      ),
      name: 'Results',
      key: 'result',
      onClick: () => {
        setChat({ ...chat, instruchPanelActive: 'result' });
      },
    },
    {
      path: `/history`,
      icon: (
        <WorkHistory
          className={`${
            chat.instruchPanelActive === 'history'
              ? 'text-primary-500 stroke-primary-500 '
              : 'text-black stroke-textPrimary-400'
          }`}
        />
      ),
      name: 'History',
      key: 'history',
      onClick: () => {
        setChat({ ...chat, instruchPanelActive: 'history' });
      },
    },
  ];

  return (
    <Flex className="w-full h-auto flex-col gap-4 pl-4 pt-4 pr-3 border-l border-stroke-card ">
      <div>
        <NavBar
          activeState={chat.instruchPanelActive}
          containerBg="bg-home-card"
          navRoutes={navRoutes}
        />
      </div>
      <div className="h-auto w-full">
        {/* card */}
        {chat.instruchPanelActive === 'history' ? (
          <InstructHistoryModal />
        ) : (
          <InstructResultModal />
        )}
      </div>
    </Flex>
  );
};

export default InstructOutput;
