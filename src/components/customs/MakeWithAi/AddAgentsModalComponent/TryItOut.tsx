import Icon from '@/assets/icons/Icon';
import { Input } from '@/components/ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState } from 'react';

const TryItOut = () => {
  const [activeTab, setActiveTab] = useState('results');
  return (
    <div className="flex bg-gray-200">
      <div className="flex-1 p-4">
        <div className="scrollbar h-[calc(100vh-320px)] space-y-5">
          <p>Choose the Desired Tone</p>
          <Input className="bg-white" placeholder="Search..." />
          <p>Choose the Desired Tone</p>
          <Input className="bg-white" placeholder="Search..." />
          <p>Choose the Desired Tone</p>
          <Input className="bg-white" placeholder="Search..." />
          <p>Choose the Desired Tone</p>
          <Input className="bg-white" placeholder="Search..." />
          <p>Choose the Desired Tone</p>
          <Input className="bg-white" placeholder="Search..." />
          <p>Choose the Desired Tone</p>
          <Input className="bg-white" placeholder="Search..." />
          <p>Choose the Desired Tone</p>
          <Input className="bg-white" placeholder="Search..." />
          <p>Choose the Desired Tone</p>
          <Input className="bg-white" placeholder="Search..." />
        </div>
      </div>
      <div className="flex-1 bg-white p-4">
        <Tabs defaultValue="results" className="w-full">
          <div className="flex items-center justify-between">
            <TabsList className="h-12 bg-gray-200 px-2">
              <TabsTrigger
                id="results-tab-makewithai"
                onClick={() => setActiveTab('results')}
                value="results"
                className="gap-1 py-1.5 shadow-lg data-[state=inactive]:text-[#71717A] data-[state=inactive]:shadow-none"
              >
                <span className="rounded-full bg-gray-200 p-1">
                  <Icon.Result
                    className={`h-4 w-4 ${activeTab === 'results' ? 'stroke-primary-500 text-primary-500' : 'stroke-textPrimary-400 text-textPrimary-400'}`}
                  />
                </span>
                Results
              </TabsTrigger>
              <TabsTrigger
                id="history-tab-makewithai"
                onClick={() => setActiveTab('history')}
                value="history"
                className="gap-1 py-1.5 shadow-lg data-[state=inactive]:stroke-textPrimary-400 data-[state=inactive]:text-textPrimary-400 data-[state=inactive]:shadow-none"
              >
                <span className="rounded-full bg-gray-200 p-1">
                  <Icon.WorkHistory
                    className={`h-4 w-4 ${activeTab === 'history' ? 'stroke-primary-500 text-primary-500' : 'stroke-textPrimary-400 text-textPrimary-400'}`}
                  />
                </span>
                History
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="results">
            <p>Results</p>
          </TabsContent>
          <TabsContent value="history">
            <p>History</p>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default TryItOut;
