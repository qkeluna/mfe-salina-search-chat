// import MessageBar from '@/components/customs/MessageBar/NewChatBar';
import { ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

const Chatroom = () => {
  return (
    <div className="w-full h-full overflow-hidden">
      <div className="relative flex flex-col items-start w-full h-full border-0 md:flex-row">
        <ResizablePanelGroup
          id="resizable-panel-chat-main"
          direction="horizontal"
          className="w-full h-full overflow-x-hidden"
        >
          <ResizablePanel
            id="chat-panel-main"
            minSize={50}
            className="overflow-x-hidden h-full"
            order={1}
          >
            <div className="flex-1 w-full h-full">
              <div className="relative mx-auto flex h-full w-full max-w-[574px] flex-1 flex-col md:px-2">
                Main Chatroom
              </div>
              <div className="sticky bottom-4 mx-auto w-full pt-6 z-[5]">
                {/* <MessageBar /> */}
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
};

export default Chatroom;
