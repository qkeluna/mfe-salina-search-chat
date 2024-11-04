import { IconContext, IconType } from 'react-icons/lib';
import React, { useMemo } from 'react';
import { Flex } from '../Wrappers';

interface Props {
  title: string;
  count: number;
  icon: IconType;
}

const AgentModuleCard = ({ title, count, icon }: Props) => {
  const iconContextValue = useMemo(() => {
    return { size: '1.5em', className: 'react-icon' };
  }, []);

  return (
    <Flex
      variant="centered"
      className="bg-background-main py-1 px-2 rounded-md justify-between"
    >
      <div className="flex w-full items-center justify-between px-2 py-2 gap-1">
        <p className="text-xs flex items-center justify-center gap-2 font-semibold">
          <IconContext.Provider value={iconContextValue}>
            {icon && React.createElement(icon)}
          </IconContext.Provider>
          {title}
        </p>
        <p className="font-bold text-lg">{count}</p>
      </div>
    </Flex>
  );
};

export default AgentModuleCard;
