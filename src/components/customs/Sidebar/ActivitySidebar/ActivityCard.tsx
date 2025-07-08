/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { cn } from '@/lib/utils';
// import { CaretDownIcon, CaretUpIcon } from '@radix-ui/react-icons';
// import { useState } from 'react';

interface Props {
  headerTitle: React.ReactNode;
  children?: React.ReactNode;
  hasSources?: boolean;
  // type?: 'tasks' | 'sources';
}

const ActivityCard = ({ headerTitle, children, hasSources }: Props) => {
  // const [collapse, setCollapse] = useState<boolean>(false);

  return (
    <Accordion
      type="single"
      collapsible
      className="w-full"
      defaultValue={hasSources ? '' : 'item-1'}
    >
      <AccordionItem
        className="w-full h-fit  bg-background-main rounded-md px-4 text-text-paragraph"
        value="item-1"
      >
        <AccordionTrigger
          className={cn(
            'flex items-center justify-between cursor-pointer',
            // !hasSources &&'pointer-events-none',
          )}
          hasChevron
        >
          {headerTitle}
          {/* {collapse ? (
            <CaretDownIcon height={16} width={16} />
          ) : (
            <CaretUpIcon height={16} width={16} />
          )} */}
        </AccordionTrigger>
        <AccordionContent className="">
          {children}
          {/* {type === 'tasks' && !hasSources && !collapse && children} */}
          {/* {type === 'tasks' && hasSources && collapse && children} */}

          {/* {type === 'sources' && !collapse && children} */}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default ActivityCard;
