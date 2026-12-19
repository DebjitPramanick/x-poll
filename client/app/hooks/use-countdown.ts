import { getDiffInSeconds } from '@/lib/date';
import { useEffect, useRef, useState } from 'react';

interface CountDownProps {
  deadline: Date;
  start?: boolean;
}

export const useCountDown = ({ deadline, start = true }: CountDownProps) => {
  const [timeLeftInSec, setTimeLeftInSec] = useState(() =>
    Math.max(0, getDiffInSeconds(deadline)),
  );

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const stopCountdown = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const updateCountdown = () => {
      const remaining = Math.max(0, getDiffInSeconds(deadline));

      setTimeLeftInSec(remaining);

      if (remaining === 0) {
        stopCountdown();
      }
    };

    if (start) {
      updateCountdown();
      intervalRef.current = setInterval(updateCountdown, 1000);
    }

    return () => {
      stopCountdown();
    };
  }, [deadline, start]);

  return timeLeftInSec;
};
