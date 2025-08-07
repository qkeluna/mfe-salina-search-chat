/* eslint-disable react/no-array-index-key */
/* eslint-disable react/button-has-type */
import Icon from '@/assets/icons/Icon';
import { Button, Checkbox } from '@/components/ui';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { FaAngleDown } from 'react-icons/fa6';
import { IoIosArrowDown } from 'react-icons/io';
import Description from './AddAgentsModalComponent/Description';
import TryItOut from './AddAgentsModalComponent/TryItOut';
import SearchBar from './SearchBar';

const AddAgentsModal = () => {
  const tabs = [
    { id: 'description', label: 'Description' },
    { id: 'try-it-out', label: 'Try it out' },
    { id: 'guide', label: 'Guide' },
  ];

  const categories = [
    { id: 'blog-writing', label: 'Blog Writing' },
    { id: 'social-media', label: 'Social Media' },
    { id: 'script-writing', label: 'Script Writing' },
    { id: 'general-writing', label: 'General Writing' },
    { id: 'research', label: 'Research' },
    { id: 'programming', label: 'Programming' },
    { id: 'learning', label: 'Learning' },
  ];

  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const [sort, setSort] = useState('date-created-desc');
  const [activeTab, setActiveTab] = useState('description');
  const [tabWidths, setTabWidths] = useState<number[]>([]);

  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const widths = tabRefs.current.map((tab) => tab?.offsetWidth || 0);
    setTabWidths(widths);
  }, [tabs]);

  const getTabIndex = () => tabs.findIndex((tab) => tab.id === activeTab);
  return (
    <div className="h-full space-y-4">
      <h1 className="text-2xl font-bold">Add agent</h1>
      <div className="flex w-full rounded-md border border-borderColor-400">
        <div className="w-[340px] border-r border-borderColor-400">
          <div className="flex items-center justify-center p-4">
            <SearchBar className="max-w-[268px]" />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  id="dropdown-button-makewithai"
                  variant="ghost"
                  className="ml-2 flex h-6 items-center gap-1 p-1 text-xs font-medium"
                  onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                >
                  <Icon.SortIcon className="h-6 w-6" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-auto" align="end">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    id="agent-name-asc-item-makewithai"
                    key="agent-name-asc"
                    textValue="agent-name-asc"
                    className={`flex cursor-pointer items-center gap-1 ${
                      sort === 'agent-name-asc' ? 'bg-gray-200' : ''
                    }`}
                    onClick={() => setSort('agent-name-asc')}
                  >
                    A - Z
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    id="agent-name-desc-item-makewithai"
                    key="agent-name-desc"
                    textValue="agent-name-desc"
                    className={`flex cursor-pointer items-center gap-1 ${
                      sort === 'agent-name-desc' ? 'bg-gray-200' : ''
                    }`}
                    onClick={() => setSort('agent-name-desc')}
                  >
                    Z - A
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    key="date-created-desc"
                    textValue="date-created-desc"
                    className={`flex cursor-pointer items-center gap-1 ${
                      sort === 'date-created-desc' ? 'bg-gray-200' : ''
                    }`}
                    onClick={() => setSort('date-created-desc')}
                  >
                    Latest
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    key="date-created-asc"
                    textValue="date-created-asc"
                    className={`flex cursor-pointer items-center gap-1 ${
                      sort === 'date-created-asc' ? 'bg-gray-200' : ''
                    }`}
                    onClick={() => setSort('date-created-asc')}
                  >
                    Oldest
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="border-t border-borderColor-400">
            <div className="flex flex-col gap-2">
              <Accordion
                type="multiple"
                defaultValue={categories.map((category) => category.id)}
                className="scrollbar h-[calc(100vh-380px)]"
              >
                {categories.map((category) => (
                  <AccordionItem
                    key={category.id}
                    className="mx-4 !border-0"
                    value={category.id}
                  >
                    <AccordionTrigger className="justify-start gap-2 font-semibold">
                      <FaAngleDown />
                      {category.label}
                    </AccordionTrigger>
                    <AccordionContent className="flex flex-col gap-2">
                      <AnimatePresence>
                        <span className="flex items-center gap-2">
                          <Checkbox /> {`Agents for ${category.label}`}
                        </span>
                      </AnimatePresence>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
              <div className="flex items-center justify-between px-4 pb-4">
                <p className="text-sm">1 Selected</p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" className="px-3 py-1">
                    Cancel
                  </Button>
                  <Button
                    variant="secondary"
                    icon={<IoIosArrowDown />}
                    className="px-3 py-1"
                    childClass="flex-row-reverse"
                  >
                    Add to list
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="flex w-full flex-col">
          <div className="relative border-b border-borderColor-400">
            <div className="flex gap-8 px-4 pt-2">
              {tabs.map((tab, index) => (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabRefs.current[index] = el;
                  }}
                  className={`cursor-pointer px-2 pb-2 text-sm ${activeTab === tab.id ? 'text-primary-500' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {tabWidths.length > 0 && (
              <motion.div
                className="absolute bottom-0 left-0 mx-4 h-0.5 bg-primary-500"
                initial={{ width: tabWidths[getTabIndex()], x: 0 }}
                animate={{
                  width: tabWidths[getTabIndex()],
                  x: tabWidths
                    .slice(0, getTabIndex())
                    .reduce((a, b) => a + b + 32, 0), // Add gap-8 (32px) to the calculation
                }}
                transition={{ duration: 0.3 }}
              />
            )}
          </div>

          <div>
            {activeTab === 'description' && (
              <div className="p-4">
                <Description />
              </div>
            )}
            {activeTab === 'try-it-out' && <TryItOut />}
            {activeTab === 'guide' && <p>Guide</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddAgentsModal;
