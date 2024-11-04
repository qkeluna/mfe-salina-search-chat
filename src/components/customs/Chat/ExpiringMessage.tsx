/* eslint-disable @typescript-eslint/no-use-before-define */
/* eslint-disable consistent-return */
import { useChatStore } from '@/zustand/stores/chatStore';
import { Icon } from '@iconify/react';
// import { DateTime } from 'luxon';
import { useEffect, useState } from 'react';

interface Props {
  message: React.ReactNode;
  // hours: number;
  createdDate: string;
  duration: number; // milliseconds
}

const ExpiringMessage = ({ message, createdDate, duration }: Props) => {
  const { isImageExpired, setIsImageExpired } = useChatStore([
    'isImageExpired',
    'setIsImageExpired',
  ]);
  // const [expirationState, setExpirationState] = useState<
  //   DateTime<true> | DateTime<false>
  // >();
  // const [isExpired, setIsExpired] = useState(false);

  // const parsedDate = DateTime.fromISO(
  //   (createdDate as string).replace(' ', 'T'),
  // );

  // // const dateObject = new Date(createdDate!);
  // // dateObject.setHours(dateObject.getHours() + 8); // Add 8 hours
  // // dateObject.setSeconds(dateObject.getSeconds() + 3600 * 2);

  // const isoString = createdDate ? createdDate.replace(' ', 'T') : '';
  // const isoTime = new Date(isoString);

  // const [endDateTime, setEndDateTime] = useState(
  //   new Date(isoTime.setSeconds(isoTime.getSeconds() - 32400)),
  // );

  // const relativeDateCreated = DateTime.fromFormat(
  //   createdDate || '',
  //   'yyyy-MM-dd HH:mm:ss',
  // )
  //   .plus({ hour: 8 })
  //   .toRelative();

  // const duration = DateTime.now().diff(
  //   DateTime.fromFormat(createdDate || '', 'yyyy-MM-dd HH:mm:ss').plus({
  //     hour: 8,
  //   }),
  //   'days',
  // ).days;

  // useEffect(() => {
  //   const expirationTime = parsedDate.plus({ hours: 8 + hours });

  //   const isPhotoExpired =
  //     DateTime.now().startOf('millisecond') >=
  //     expirationTime.startOf('millisecond');

  //   setIsExpired(isPhotoExpired);
  //   setExpirationState(expirationTime);
  // }, [isExpired]);

  // useEffect(() => {
  //   const updateEndDateTime = () => {
  //     setEndDateTime(
  //       (prev) => new Date(prev.setSeconds(prev.getSeconds() - 1)),
  //     );
  //     // Do something with endDateTime if needed, like setting it in state
  //   };

  //   // Run the function initially to set the endDateTime
  //   updateEndDateTime();

  //   const interval = setInterval(updateEndDateTime, 1000);

  //   return () => clearInterval(interval);
  // }, []);

  // const [isExpired, setIsExpired] = useState(false);
  // const [formattedDateTime, setFormattedDateTime] = useState('');
  const [remainingTime, setRemainingTime] = useState(0);

  useEffect(() => {
    const initialDate = new Date(createdDate!);
    const startDate = new Date(initialDate.getTime() + 8 * 60 * 60 * 1000); // Add 8 hours
    const endDate = new Date(startDate.getTime() + duration);

    // const formatter = new Intl.DateTimeFormat('en-US', {
    //   year: 'numeric',
    //   month: 'long',
    //   day: 'numeric',
    //   hour: 'numeric',
    //   minute: 'numeric',
    //   second: 'numeric',
    //   hour12: false,
    // });
    // setFormattedDateTime(formatter.format(startDate));

    const updateRemainingTime = () => {
      const now = new Date();
      const timeLeft = endDate.getTime() - now.getTime();

      if (timeLeft <= 0) {
        // setIsExpired(true);
        setIsImageExpired(true);
        clearInterval(countdownInterval);
      } else {
        setRemainingTime(timeLeft);
      }
    };

    const countdownInterval = setInterval(updateRemainingTime, 1000);
    // updateRemainingTime();

    // Cleanup the interval if the component is unmounted
    return () => clearInterval(countdownInterval);
  }, [duration, createdDate]);

  const formatRemainingTime = (milliseconds: number) => {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    // ${hours.toString().padStart(2, '0')}:

    // return `${`${hours.toString().padStart(2, '0')}:`}${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

    let formattedTime = '';
    if (hours > 0) {
      formattedTime += `${hours.toString().padStart(2, '0')}:`;
    }
    if (minutes > 0 || formattedTime !== '') {
      formattedTime += `${minutes.toString().padStart(2, '0')}:`;
    }
    formattedTime += `${seconds.toString().padStart(2, '0')}`;

    return formattedTime;
  };

  return (
    // <div>
    //   {!isExpired ? (
    //     <div>
    //       <span className="flex items-center text-left gap-1 text-xs my-2">
    //         <Icon icon="noto:bell" />
    //         <span>
    //           {message}{' '}
    //           {expirationState
    //             ? `${endDateTime.getMinutes().toString().padStart(2, '0')}:${endDateTime
    //                 .getSeconds()
    //                 .toString()
    //                 .padStart(2, '0')}`
    //             : ''}
    //           .
    //         </span>
    //       </span>
    //     </div>
    //   ) : (
    //     <span className="text-left text-xs my-2 opacity-40">
    //       Image expired{' '}
    //       {duration > 7
    //         ? DateTime.fromFormat(createdDate || '', 'yyyy-MM-dd HH:mm:ss')
    //             .plus({ hour: 8 })
    //             .toLocaleString()
    //         : relativeDateCreated}
    //     </span>
    //   )}
    // </div>

    <div className="text-text-paragraph">
      {!isImageExpired && (
        <p className="text-left text-xs my-2 flex items-center gap-1">
          <Icon icon="noto:bell" className="text-text-paragraph" /> {message}{' '}
          {formatRemainingTime(remainingTime)}
        </p>
      )}

      {(isImageExpired || !remainingTime) && (
        <p className="text-left text-xs my-2 opacity-40">Image expired</p>
      )}
    </div>
  );
};

export default ExpiringMessage;
