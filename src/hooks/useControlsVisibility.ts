import { useRef, useEffect, useCallback } from 'react';

interface UseControlsVisibilityOptions {
  hideDelay?: number;
  alwaysShow?: boolean;
}

/** Returns `visible` state and a ref to attach to the player container. */
export function useControlsVisibility(
  options: UseControlsVisibilityOptions = {}
) {
  const { hideDelay = 3000, alwaysShow = false } = options;
  const visibleRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const setVisible = useCallback((v: boolean) => {
    const container = containerRef.current;
    if (!container) return;
    if (v) {
      container.classList.remove('controls-hidden');
      container.style.cursor = '';
    } else {
      container.classList.add('controls-hidden');
      container.style.cursor = 'none';
    }
    visibleRef.current = v;
  }, []);

  const scheduleHide = useCallback(() => {
    if (alwaysShow) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setVisible(false), hideDelay);
  }, [alwaysShow, hideDelay, setVisible]);

  const showControls = useCallback(() => {
    setVisible(true);
    scheduleHide();
  }, [setVisible, scheduleHide]);

  useEffect(() => {
    if (alwaysShow) {
      setVisible(true);
      return;
    }
    scheduleHide();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [alwaysShow, scheduleHide, setVisible]);

  return { containerRef, showControls };
}
