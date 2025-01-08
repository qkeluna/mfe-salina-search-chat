import Icon from '@/assets/icons/Icon';
import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const NotificationBanner = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div
      className={cn(
        'bg-primary-500 py-1  text-background-100 flex justify-center relative',
        !isOpen && 'hidden',
      )}
    >
      <p className="text-[.8rem]">
        Our application is currently undergoing maintenance to implement
        updates.
      </p>
      <Button
        id="close-button-notification"
        className="absolute top-1/2 h-fit right-0 -translate-y-1/2"
        variant="link"
        icon={<Icon.Close className="w-4 text-white" />}
        onClick={() => {
          setIsOpen(false);
        }}
      />
    </div>
  );
};

export default NotificationBanner;
