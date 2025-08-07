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
        'h-[calc(100vh-50px)] overflow-hidden bg-background-main',
        !showMakeWithAiContent && 'border-l-[2px] border-hover-main',
      )}
      style={{
        transition: 'transform 0.3s',
        transform: `translateX(${parentX}px)`,
      }}
    >
      <div className="flex h-full items-center justify-between bg-background-main">
        <Tabs
          defaultValue="results"
          value={activeTab || 'results'}
          className="w-full"
        >
          <div className="flex items-center justify-between border-b border-hover-main">
            <TabsList className="m-0 h-fit bg-transparent px-4">
              <TabsTrigger
                id="results-tab-makewithai"
                onClick={() => setActiveTab('results')}
                value="results"
                className={cn(
                  'relative bg-transparent text-sm font-normal focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:bg-transparent data-[state=inactive]:text-text-paragraph data-[state=active]:shadow-none data-[state=inactive]:shadow-none data-[state=inactive]:hover:text-accent-main',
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
                      'absolute bottom-[-5px] left-0 block h-[.1rem] w-full bg-accent-main',
                  )}
                />
              </TabsTrigger>
              <TabsTrigger
                id="history-tab-makewithai"
                onClick={() => setActiveTab('history')}
                value="history"
                className={cn(
                  'relative bg-transparent text-sm font-normal focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 data-[state=active]:bg-transparent data-[state=inactive]:text-text-paragraph data-[state=active]:shadow-none data-[state=inactive]:shadow-none data-[state=inactive]:hover:text-accent-main',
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
                      'absolute bottom-[-5px] left-0 block h-[.1rem] w-full bg-accent-main',
                  )}
                />
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="results">
            <div className="flex h-full w-full items-center justify-center">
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
              className="scrollbar flex h-[calc(100vh-108px)] w-full flex-col gap-4 overflow-y-auto overflow-x-hidden whitespace-pre-line break-words px-4"
            >
              {getChatHistoryData.length === 0 &&
                !getChatHistoryDataLoading && (
                  <div className="flex w-full items-center justify-center">
                    <p className="text-sm text-placeholder-dark">
                      No History Available
                    </p>
                  </div>
                )}
              {getChatHistoryDataLoading && (
                <div className="h-[10rem] w-full bg-red-500/0">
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
