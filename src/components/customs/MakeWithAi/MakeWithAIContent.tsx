/* eslint-disable no-underscore-dangle */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import LazyLoader from '@/components/customs/AnimatedLoader/LazyLoader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { useMainStore } from '@/zustand/stores/mainStore';
import { useMakeWithAiStore } from '@/zustand/stores/makeWithAiStore';
import { useEffect, useRef, useState } from 'react';
import History from './History';
import Results from './Results';

interface Props {
  getChatHistoryData: any[];
  getChatHistoryDataLoading: boolean;
  getChatHistoryDataRefetching: boolean;
  getChatHistoryRefetch: () => void;
}

/**
 * Renders the main content for the Make With AI feature, displaying chat history and results.
 *
 * @param {Array} getChatHistoryData - The chat history data to display.
 * @param {boolean} getChatHistoryDataLoading - Indicates if the chat history data is currently loading.
 * @param {boolean} getChatHistoryDataRefetching - Indicates if the chat history data is being refetched.
 * @param {Function} getChatHistoryRefetch - Function to refetch the chat history data.
 */
const MakeWithAIContent = ({
  getChatHistoryData,
  getChatHistoryDataLoading,
  getChatHistoryDataRefetching,
  getChatHistoryRefetch,
}: Props) => {
  const containerRef = useRef(null);

  const { isCardClicked, botResponse, activeTab, setActiveTab } =
    useMakeWithAiStore();
  const { showPdfViewer, showDocumentChat, showMakeWithAiContent } =
    useMainStore([
      'showPdfViewer',
      'showDocumentChat',
      'showMakeWithAiContent',
    ]);

  const [parentX, setParentX] = useState(0);

  useEffect(() => {
    if (showPdfViewer && showDocumentChat) {
      setParentX(-6);
    } else {
      setParentX(0);
    }
  }, [showPdfViewer, showDocumentChat]);

  return (
    <div
      className={cn(
        'bg-background-main rounded-lg',
        !showMakeWithAiContent && 'border-l-[2px] border-stroke-card',
      )}
      style={{
        transition: 'transform 0.3s',
        transform: `translateX(${parentX}px)`,
      }}
    >
      <div className="flex items-center justify-between bg-input-and-foreground-main rounded-lg">
        <Tabs defaultValue="results" value={activeTab} className="w-full">
          <div className="flex items-center justify-between border-b border-stroke-card">
            <TabsList className="bg-transparent h-fit px-4 m-0">
              <TabsTrigger
                id="results-tab-makewithai"
                onClick={() => setActiveTab('results')}
                value="results"
                className={cn(
                  'relative text-sm font-normal bg-transparent focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:shadow-none data-[state=inactive]:shadow-none data-[state=active]:bg-transparent data-[state=inactive]:hover:text-accent-main data-[state=inactive]:text-text-paragraph',
                  activeTab === 'results' &&
                    'data-[state=active]:text-accent-main',
                )}
                disabled={!isCardClicked || botResponse.isTyping}
              >
                Results
                <span
                  className={cn(
                    'hidden',
                    activeTab === 'results' &&
                      'block absolute bottom-[-5px] left-0 w-full h-[.1rem] bg-accent-main',
                  )}
                />
              </TabsTrigger>
              <TabsTrigger
                id="history-tab-makewithai"
                onClick={() => setActiveTab('history')}
                value="history"
                className={cn(
                  'relative text-sm font-normal bg-transparent focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:shadow-none data-[state=inactive]:shadow-none data-[state=active]:bg-transparent data-[state=inactive]:hover:text-accent-main data-[state=inactive]:text-text-paragraph',
                  activeTab === 'history' &&
                    'data-[state=active]:text-accent-main',
                )}
                disabled={!isCardClicked || botResponse.isTyping}
              >
                History
                <span
                  className={cn(
                    'hidden',
                    activeTab === 'history' &&
                      'block absolute bottom-[-5px] left-0 w-full h-[.1rem] bg-accent-main',
                  )}
                />
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="results">
            <div className="h-full w-full flex items-center justify-center">
              <Results
                chat={getChatHistoryData[0]}
                isChatHistoryRefetching={getChatHistoryDataRefetching}
                chatHistoryRefetch={getChatHistoryRefetch}
              />
            </div>
          </TabsContent>
          <TabsContent value="history">
            <div
              ref={containerRef}
              className="flex-col h-[calc(100vh-108px)] break-words whitespace-pre-line w-full overflow-auto flex gap-4 scrollbar"
            >
              {getChatHistoryData.length === 0 &&
                !getChatHistoryDataLoading && (
                  <div className="w-full flex justify-center items-center">
                    <p className="text-textPrimary-400 text-sm">
                      No History Available
                    </p>
                  </div>
                )}
              {getChatHistoryDataLoading && (
                <div className="h-[10rem] bg-red-500/0 w-full">
                  <LazyLoader />
                </div>
              )}
              {getChatHistoryData.map((chat) => (
                <History
                  key={chat._id}
                  chat={chat}
                  isChatHistoryLoading={getChatHistoryDataLoading}
                  chatHistoryRefetch={getChatHistoryRefetch}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default MakeWithAIContent;
