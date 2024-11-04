/* eslint-disable no-nested-ternary */
import { ellipseText } from '@/lib/helpers/ellipseText';

import { Divider } from '../Divider/Divider';

type Props = {
  agentName: Array<string | string[]>;
};

const AgentSelected = ({ agentName }: Props) => {
  return (
    <Divider>
      <div className="flex items-center justify-center gap-1">
        {agentName.length > 1 ? (
          <>
            <span className="text-xs ">
              {agentName[0].length === 0
                ? 'Salina assistant has left.'
                : `${ellipseText(agentName[0] as string, 20)} has left.`}
            </span>
            <span className="text-xs text-[#1677FF]">
              {agentName[1].length === 0
                ? 'Salina assistant has joined.'
                : `${ellipseText(agentName[1] as string, 20)} has joined.`}
            </span>
          </>
        ) : agentName.length === 1 ? (
          <>
            <span className="text-xs ">Salina assistant has left.</span>
            <span className="text-xs text-[#1677FF]">
              {`${ellipseText(agentName[0] as string, 25)} has joined.`}
            </span>
          </>
        ) : null}
      </div>
    </Divider>
  );
};

export default AgentSelected;
