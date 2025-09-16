// import MessageBar from '@/components/customs/MessageBar/NewChatBar';
import { ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

const Chatroom = () => {
  return (
    <div className="h-full w-full overflow-hidden">
      <div className="relative flex h-full w-full flex-col items-start border-0 md:flex-row">
        <ResizablePanelGroup
          id="resizable-panel-chat-main"
          direction="horizontal"
          className="h-full w-full overflow-x-hidden"
        >
          <ResizablePanel
            id="chat-panel-main"
            minSize={50}
            className="h-full overflow-x-hidden"
            order={1}
          >
            <div className="h-full w-full flex-1">
              <div className="relative mx-auto flex h-full w-full max-w-[574px] flex-1 flex-col md:px-2">
                Main Chatroom
              </div>
              <div className="sticky bottom-4 z-[5] mx-auto w-full pt-6">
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
