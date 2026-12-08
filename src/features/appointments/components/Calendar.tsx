'use client';
import { useEffect, useState } from 'react';
import { formatMonth, weekdayShort } from '@/features/appointments/domain/format';
import { shiftDate, weekday } from '@/features/appointments/domain/time';
import { Icon } from '@/components/ui/icons';

interface Props {
  value: string;
  today: string;
  busy: Set<string>;
  onSelect: (date: string) => void;
  /** ปิดปฏิทินเมื่อกด Esc (ใช้เมื่อเปิดแบบ inline ในฟอร์ม เพื่อไม่ให้ปิดทั้ง drawer) */
  onClose?: () => void;
  /** แบบพื้นเทาไม่มีเงา (ใช้ใน bottom sheet บนมือถือ) */
  flat?: boolean;
  className?: string;
}

function monthMatrix(year: number, month: number): string[][] {
  const first = `${year}-${String(month).padStart(2, '0')}-01`;
  const start = shiftDate(first, -weekday(first));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const last = `${year}-${String(month).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;
  const weeks: string[][] = [];
  let cursor = start;
  while (cursor <= last) {
    const week: string[] = [];
    for (let i = 0; i < 7; i += 1) {
      week.push(cursor);
      cursor = shiftDate(cursor, 1);
    }
    weeks.push(week);
  }
  return weeks;
}

export function Calendar({ value, today, busy, onSelect, onClose, flat, className }: Props) {
  const [view, setView] = useState(() => ({
    y: Number(value.slice(0, 4)),
    m: Number(value.slice(5, 7)),
  }));

  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  const label = formatMonth(view.y, view.m);
  const move = (delta: number) =>
    setView(({ y, m }) => {
      const idx = y * 12 + (m - 1) + delta;
      return { y: Math.floor(idx / 12), m: (idx % 12) + 1 };
    });
  const goToday = () => {
    setView({ y: Number(today.slice(0, 4)), m: Number(today.slice(5, 7)) });
    onSelect(today);
  };

  return (
    <div
      className={`calendar${flat ? ' is-flat' : ''}${className ? ` ${className}` : ''}`}
      role="dialog"
      aria-label="เลือกวันที่"
    >
      <div className="cal-head">
        <div>
          <p className="cal-en">{label.en}</p>
          <p className="cal-th">{label.th}</p>
        </div>
        <div className="cal-nav">
          <button type="button" aria-label="เดือนก่อนหน้า" onClick={() => move(-1)}>
            <Icon name="left" />
          </button>
          <button type="button" aria-label="เดือนถัดไป" onClick={() => move(1)}>
            <Icon name="right" />
          </button>
        </div>
      </div>
      <div className="cal-grid" role="grid">
        {[0, 1, 2, 3, 4, 5, 6].map((d) => (
          <div key={d} className="cal-wd" role="columnheader">
            {weekdayShort(d)}
          </div>
        ))}
        {monthMatrix(view.y, view.m)
          .flat()
          .map((date) => {
            const outside = Number(date.slice(5, 7)) !== view.m;
            const cls = [
              'cal-day',
              outside && 'is-outside',
              !outside && date < today && 'is-past',
              date === today && 'is-today',
              date === value && 'is-selected',
              busy.has(date) && 'has-appt',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <button
                key={date}
                type="button"
                role="gridcell"
                className={cls}
                aria-selected={date === value}
                aria-label={`${Number(date.slice(8))}${busy.has(date) ? ' มีนัด' : ''}`}
                onClick={() => onSelect(date)}
              >
                <span className="cal-num">{Number(date.slice(8))}</span>
                <span className="cal-dot" />
              </button>
            );
          })}
      </div>
      <div className="cal-legend">
        <span>
          <i className="dot dot-accent" /> มีนัด
        </span>
        <span>
          <i className="ring" /> วันนี้
        </span>
        <button type="button" className="btn btn-outline" onClick={goToday}>
          ไปวันนี้
        </button>
      </div>
    </div>
  );
}
