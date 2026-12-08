'use client';
import { useEffect, useState } from 'react';

/** เวลาปัจจุบันที่อัปเดตเองทุก 30 วินาที ใช้หา "นัดถัดไป" และรายการแจ้งเตือน (จาก use-now ของโปรเจกต์เดิม) */
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}
