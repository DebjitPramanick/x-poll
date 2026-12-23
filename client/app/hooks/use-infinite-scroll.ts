'use client';

import { useEffect, useRef } from 'react';

export const useInfiniteScroll = (onReachEnd: () => void) => {
  const triggerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const trigger = triggerRef.current;

    if (!trigger) return;

    let wasIntersecting = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const isIntersecting = Boolean(entry?.isIntersecting);
        if (isIntersecting && !wasIntersecting) {
          onReachEnd();
        }
        wasIntersecting = isIntersecting;
      },
      {
        root: null,
        rootMargin: '100px',
      },
    );

    observer.observe(trigger);

    return () => observer.disconnect();
  }, [onReachEnd]);

  return triggerRef;
};
