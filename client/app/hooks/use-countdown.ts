'use client';

import { getDiffInSeconds } from '@/lib/date';
import { useEffect, useRef, useState } from 'react';

interface CountDownProps {
  deadline: Date;
  start?: boolean;
}

// TODO: Revisit this later, there is a glitch of countdown timer
export const useCountDown = ({ deadline, start = true }: CountDownProps) => {
  // Keep the first render identical on the server and client. The real
  // countdown is calculated after hydration in the effect below.
  const [timeLeftInSec, setTimeLeftInSec] = useState(0);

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

    updateCountdown();

    if (start) {
      intervalRef.current = setInterval(updateCountdown, 1000);
    }

    return () => {
      stopCountdown();
    };
  }, [deadline, start]);

  return timeLeftInSec;
};
