import Icon from '@/assets/icons/Icon';
import { Input } from '@/components/ui';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState } from 'react';

const TryItOut = () => {
  const [activeTab, setActiveTab] = useState('results');
  return (
    <div className="flex bg-gray-200">
      <div className="p-4 flex-1">
        <div className="space-y-5 h-[calc(100vh-320px)] scrollbar">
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
      <div className="flex-1 p-4 bg-white">
        <Tabs defaultValue="results" className="w-full">
          <div className="flex items-center justify-between">
            <TabsList className="bg-gray-200 px-2 h-12">
              <TabsTrigger
                id="results-tab-makewithai"
                onClick={() => setActiveTab('results')}
                value="results"
                className="shadow-lg gap-1 py-1.5 data-[state=inactive]:text-[#71717A] data-[state=inactive]:shadow-none "
              >
                <span className="bg-gray-200 rounded-full p-1">
                  <Icon.Result
                    className={`w-4 h-4${activeTab === 'results' ? 'text-primary-500 stroke-primary-500' : 'text-textPrimary-400 stroke-textPrimary-400'}`}
                  />
                </span>
                Results
              </TabsTrigger>
              <TabsTrigger
                id="history-tab-makewithai"
                onClick={() => setActiveTab('history')}
                value="history"
                className="data-[state=inactive]:text-textPrimary-400 data-[state=inactive]:stroke-textPrimary-400 data-[state=inactive]:shadow-none gap-1 py-1.5 shadow-lg"
              >
                <span className="bg-gray-200 rounded-full p-1">
                  <Icon.WorkHistory
                    className={`w-4 h-4 ${activeTab === 'history' ? 'text-primary-500 stroke-primary-500' : 'text-textPrimary-400 stroke-textPrimary-400'}`}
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
