'use client';
import { useCallback, useSyncExternalStore } from 'react';

const EVENT = 'akkra:storage';

/** ค่า true/false ที่จำไว้ใน localStorage และอัปเดตทุก component ที่ใช้ key เดียวกัน */
export function useStoredFlag(key: string): [boolean, (value: boolean) => void] {
  const subscribe = useCallback((onChange: () => void) => {
    window.addEventListener('storage', onChange);
    window.addEventListener(EVENT, onChange);
    return () => {
      window.removeEventListener('storage', onChange);
      window.removeEventListener(EVENT, onChange);
    };
  }, []);
  const value = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(key) === '1',
    () => false,
  );
  const set = useCallback(
    (next: boolean) => {
      window.localStorage.setItem(key, next ? '1' : '0');
      window.dispatchEvent(new Event(EVENT));
    },
    [key],
  );
  return [value, set];
}
