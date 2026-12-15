import { useEffect, useRef, useState } from 'react';

/**
 * Reveals sections just before they enter the viewport, regardless of their height.
 */
export function useReveal() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const el = ref.current;
    if (!el || visible || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0, rootMargin: '0px 0px 120px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [visible]);

  return [ref, visible];
}
