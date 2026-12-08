'use client';
import { useState } from 'react';
import { applyFilters, type StatusFilter } from '@/features/appointments/domain/filters';
import { STATUS_LABEL, STATUSES, type Appointment } from '@/features/appointments/domain/types';
import { Calendar } from './Calendar';
import { Sheet } from '@/components/ui/Overlay';

interface Props {
  appointments: Appointment[];
  date: string;
  status: StatusFilter;
  query: string;
  today: string;
  busy: Set<string>;
  onApply: (date: string, status: StatusFilter) => void;
  onClose: () => void;
}

/** ตัวกรองบนมือถือ: เลือกวันจากปฏิทิน + สถานะ แล้วกด "แสดง N นัด" */
export function FilterSheet({
  appointments,
  date,
  status,
  query,
  today,
  busy,
  onApply,
  onClose,
}: Props) {
  const [d, setD] = useState(date);
  const [s, setS] = useState<StatusFilter>(status);
  const { counts, visible } = applyFilters(appointments, { date: d, status: s, query });
  return (
    <Sheet onClose={onClose} label="ตัวกรอง">
      <div className="sheet-title-row">
        <h2 className="sheet-title">ตัวกรอง</h2>
        <button
          type="button"
          className="btn-ghost"
          style={{ marginLeft: 'auto', padding: 0 }}
          onClick={() => {
            setD(today);
            setS('all');
          }}
        >
          ล้างทั้งหมด
        </button>
      </div>
      <Calendar key={d.slice(0, 7)} value={d} today={today} busy={busy} onSelect={setD} flat />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <p className="field-label">สถานะ</p>
        <div className="chips m-only" role="radiogroup" aria-label="สถานะ">
          {(['all', ...STATUSES] as StatusFilter[]).map((key) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={s === key}
              className={`chip${s === key ? ' is-active' : ''}`}
              onClick={() => setS(key)}
            >
              {key === 'all' ? 'ทั้งหมด' : STATUS_LABEL[key]}
              <span className="seg-count">{counts[key]}</span>
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="btn btn-primary btn-block" onClick={() => onApply(d, s)}>
        แสดง {visible.length} นัด
      </button>
    </Sheet>
  );
}
