'use client';
import { useCallback, useSyncExternalStore } from 'react';
import { DEFAULT_TAB, isTab, type Tab } from './nav';

const EVENT = 'akkra:tab';

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange);
  window.addEventListener('popstate', onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener('hashchange', onChange);
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

function read(): Tab {
  const h = window.location.hash.replace('#', '');
  return isTab(h) ? h : DEFAULT_TAB;
}

/**
 * แท็บปัจจุบันผูกกับ #hash ใน URL: รีเฟรชแล้วอยู่หน้าเดิม และกดย้อนกลับของเบราว์เซอร์ได้
 * ใช้ useSyncExternalStore อ่านค่าจาก URL ตรง ๆ แทนการ copy เข้า state ใน effect
 */
export function useTab(): [Tab, (tab: Tab) => void] {
  const tab = useSyncExternalStore(subscribe, read, () => DEFAULT_TAB);
  const setTab = useCallback((next: Tab) => {
    const hash = next === DEFAULT_TAB ? '' : `#${next}`;
    if (window.location.hash !== hash) {
      window.history.pushState(
        null,
        '',
        `${window.location.pathname}${window.location.search}${hash}`,
      );
      window.dispatchEvent(new Event(EVENT));
    }
  }, []);
  return [tab, setTab];
}
