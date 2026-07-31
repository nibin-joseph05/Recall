import { useState, useCallback } from 'react';
import { get, set } from '../services/storageService';

export function useLocalStorage<T>(key: string, initialValue: T): [T, (value: T) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => get<T>(key) ?? initialValue);

  const setValue = useCallback(
    (value: T) => {
      setStoredValue(value);
      set(key, value);
    },
    [key],
  );

  return [storedValue, setValue];
}
