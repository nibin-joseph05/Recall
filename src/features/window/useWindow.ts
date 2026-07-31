import { useCallback, useState } from 'react';
import { setAlwaysOnTop, toggleVisibility, setClickThrough } from './windowService';

interface UseWindowReturn {
  isVisible: boolean;
  isAlwaysOnTop: boolean;
  isClickThrough: boolean;
  toggleVisible: () => Promise<void>;
  setTop: (value: boolean) => Promise<void>;
  setThrough: (value: boolean) => Promise<void>;
}

export function useWindow(): UseWindowReturn {
  const [isVisible, setIsVisible] = useState(true);
  const [isAlwaysOnTop, setIsAlwaysOnTop] = useState(true);
  const [isClickThrough, setIsClickThrough] = useState(false);

  const toggleVisible = useCallback(async () => {
    await toggleVisibility();
    setIsVisible((prev) => !prev);
  }, []);

  const setTop = useCallback(async (value: boolean) => {
    await setAlwaysOnTop(value);
    setIsAlwaysOnTop(value);
  }, []);

  const setThrough = useCallback(async (value: boolean) => {
    await setClickThrough(value);
    setIsClickThrough(value);
  }, []);

  return { isVisible, isAlwaysOnTop, isClickThrough, toggleVisible, setTop, setThrough };
}
