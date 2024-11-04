import { IAgent } from '@/lib/typings/IAgentHomepage';
import { useAgentListStore } from '@/zustand/stores/agentStore';
import { Flex } from '../Wrappers';
import ChatBotModal from './ChatBot/ChatBotModal';
import InstructBotModal from './InstructBot/InstructBotModal';

interface Props {
  selectedAgentInstruct?: IAgent;
}

const BotModal = ({ selectedAgentInstruct }: Props) => {
  const { selectedAgent } = useAgentListStore(['selectedAgent']);
  return (
    <Flex variant="centered" className="flex-col gap-4 overflow-y-hidden">
      {selectedAgent?.agent_type === 'chat_bot' && (
        <ChatBotModal agent={selectedAgent} />
      )}
      {selectedAgentInstruct?.agent_type === 'instruct_bot' && (
        <InstructBotModal agent={selectedAgentInstruct} />
      )}
      {selectedAgent?.agent_type === 'instruct_bot' &&
        !selectedAgentInstruct && <InstructBotModal agent={selectedAgent} />}
    </Flex>
  );
};

export default BotModal;
