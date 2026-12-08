'use client';
import { useEffect, useRef, type ReactNode } from 'react';

const FOCUSABLE =
  'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

/** ปิดด้วย Esc + ดัก Tab ให้อยู่ในกล่อง + คืนโฟกัสกลับปุ่มเดิมเมื่อปิด */
export function useDismiss<T extends HTMLElement = HTMLDivElement>(onClose: () => void) {
  const ref = useRef<T>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !ref.current) return;
      const items = ref.current.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    const first = ref.current?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener('keydown', onKey);
      if (previousFocus && document.contains(previousFocus)) {
        previousFocus.focus({ preventScroll: true });
      }
    };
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
