'use client';
import { useEffect, useRef, type ReactNode } from 'react';

/** ปิดด้วย Esc + โฟกัสเข้าไปในกล่องเมื่อเปิด (ช่วยเรื่องคีย์บอร์ด/สกรีนรีดเดอร์) */
export function useDismiss(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const first = ref.current?.querySelector<HTMLElement>(
      'button:not(:disabled), input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    first?.focus({ preventScroll: true });
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ref;
}

/** popover ลอยตามตำแหน่งปุ่มที่กด (กดพื้นที่ว่างเพื่อปิด) */
export function Popover({
  anchor,
  width,
  offsetX = 0,
  onClose,
  children,
}: {
  anchor: DOMRect;
  width: number;
  offsetX?: number;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useDismiss(onClose);
  const vw = typeof window === 'undefined' ? 1440 : window.innerWidth;
  const vh = typeof window === 'undefined' ? 900 : window.innerHeight;
  const left = Math.max(12, Math.min(anchor.left + offsetX, vw - width - 12));
  const below = anchor.bottom + 8;
  const style =
    below + 300 > vh && anchor.top > 320
      ? { left, bottom: vh - anchor.top + 8 }
      : { left, top: below };
  return (
    <>
      <div className="popover-layer" onClick={onClose} />
      <div className="popover" ref={ref} style={style}>
        {children}
      </div>
    </>
  );
}

/** bottom sheet บนมือถือ */
export function Sheet({
  onClose,
  label,
  children,
}: {
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  const ref = useDismiss(onClose);
  return (
    <>
      <div className="scrim is-strong" onClick={onClose} />
      <div className="sheet" role="dialog" aria-modal="true" aria-label={label} ref={ref}>
        <div className="sheet-handle" />
        {children}
      </div>
    </>
  );
}
