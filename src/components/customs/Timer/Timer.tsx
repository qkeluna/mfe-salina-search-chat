/* eslint-disable import/no-extraneous-dependencies */
import React from 'react';
import { useTimer } from 'react-timer-hook';

type Props = {
  onSubmit: () => void;
};

const Timer = ({ onSubmit }: Props) => {
  const time = new Date();
  time.setSeconds(time.getSeconds() + 1800);
  const { minutes, seconds } = useTimer({
    expiryTimestamp: time,
    onExpire: () => onSubmit(),
  });

  return (
    <div>
      Stay ({minutes.toString().padStart(2, '0')}:
      {seconds.toString().padStart(2, '0')} left)
    </div>
  );
};

export default React.memo(Timer);
