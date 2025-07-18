import * as AccordionPrimitive from '@radix-ui/react-accordion';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDownIcon } from 'lucide-react';

const Accordion = AccordionPrimitive.Root;

interface Item
  extends React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item> {
  className: string;
}

const AccordionItem = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Item>,
  Item
>(({ className, ...props }, ref) => (
  <AccordionPrimitive.Item
    ref={ref}
    className={cn('border-b border-background-main', className)}
    {...props}
  />
));
AccordionItem.displayName = 'AccordionItem';

// interface Trigger
//   extends React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger> {
//   className: string;
//   icon?: React.ReactNode;
// }

const AccordionTrigger = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Trigger>,
  any
>(({ className, hasChevron, icon, children, ...props }, ref) => (
  <AccordionPrimitive.Header className="flex">
    <AccordionPrimitive.Trigger
      ref={ref}
      className={cn(
        'flex flex-1 items-center justify-between py-4 text-sm font-medium transition-all [&[data-state=open]>svg]:rotate-180',
        className,
      )}
      {...props}
    >
      {children}
      {hasChevron && (
        <ChevronDownIcon className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200" />
      )}
    </AccordionPrimitive.Trigger>
  </AccordionPrimitive.Header>
));
AccordionTrigger.displayName = AccordionPrimitive.Trigger.displayName;

interface Content
  extends React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content> {
  className: string;
  isInChatHistory?: boolean;
}

const AccordionContent = React.forwardRef<
  React.ElementRef<typeof AccordionPrimitive.Content>,
  Content
>(({ className, children, isInChatHistory, ...props }, ref) => (
  <AccordionPrimitive.Content
    ref={ref}
    className={cn(
      'overflow-hidden text-sm',
      !isInChatHistory &&
        'data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down',
    )}
    {...props}
  >
    {isInChatHistory ? (
      <AnimatePresence>
        <motion.div
          key="accordion-motion"
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: 1, opacity: 1 }}
          exit={{ scaleY: 0, opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          style={{ originY: 0 }}
          className={cn('pb-4 pt-0', className)}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    ) : (
      <div className={cn('pb-4 pt-0', className)}>{children}</div>
    )}
  </AccordionPrimitive.Content>
));
AccordionContent.displayName = AccordionPrimitive.Content.displayName;

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
