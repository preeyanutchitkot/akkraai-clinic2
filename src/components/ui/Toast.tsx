'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './icons';

export interface ToastData {
  id: number;
  tone: 'success' | 'error';
  title: string;
  desc?: string;
  action?: { label: string; onClick: () => void };
}

export function Toast({ toast, onClose }: { toast: ToastData; onClose: () => void }) {
  return (
    <div
      className={`toast${toast.tone === 'error' ? ' is-error' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="ic">
        <Icon name={toast.tone === 'error' ? 'alert' : 'check'} />
      </span>
      <div style={{ minWidth: 0 }}>
        <p className="t">{toast.title}</p>
        {toast.desc && <p className="d">{toast.desc}</p>}
      </div>
      {toast.action ? (
        <button
          type="button"
          className="act"
          onClick={() => {
            toast.action?.onClick();
            onClose();
          }}
        >
          {toast.action.label}
        </button>
      ) : (
        <button
          type="button"
          className="act"
          aria-label="ปิด"
          onClick={onClose}
          style={{ color: 'var(--soft)' }}
        >
          <Icon name="x" />
        </button>
      )}
    </div>
  );
}

export type ToastInput = Omit<ToastData, 'id'>;

/** toast 1 อันที่ปิดเองใน 6 วินาที อันใหม่จะแทนอันเก่า */
export function useToast(timeoutMs = 6000) {
  const [toast, setToast] = useState<ToastData | null>(null);
  const seq = useRef(0);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), timeoutMs);
    return () => clearTimeout(t);
  }, [toast, timeoutMs]);
  const show = useCallback((input: ToastInput) => {
    seq.current += 1;
    setToast({ ...input, id: seq.current });
  }, []);
  const dismiss = useCallback(() => setToast(null), []);
  return { toast, show, dismiss };
}
