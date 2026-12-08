import { type ReactNode } from 'react';
import { formatDateShort } from '@/features/appointments/domain/format';
import { shiftDate } from '@/features/appointments/domain/time';
import type { RowView } from '@/features/appointments/domain/row-view';
import { Icon } from '@/components/ui/icons';
import { StatusChip } from '@/features/appointments/components/StatusChip';
import type { PageProps } from '../types';

// ---------- ส่วนประกอบที่ใช้ร่วมกัน ----------

export function DateSwitcher({
  date,
  setDate,
  openCalendar,
}: Pick<PageProps, 'date' | 'setDate' | 'openCalendar'>) {
  return (
    <div className="date-switch">
      <button
        type="button"
        className="icon-btn icon-btn-sm"
        aria-label="วันก่อนหน้า"
        onClick={() => setDate(shiftDate(date, -1))}
      >
        <Icon name="left" size={16} />
      </button>
      <button
        type="button"
        className="date-filter"
        aria-haspopup="dialog"
        aria-label={`วันที่ ${formatDateShort(date)} — กดเพื่อเปลี่ยน`}
        onClick={(e) => openCalendar(e.currentTarget)}
      >
        <Icon name="calendar" />
        {formatDateShort(date)}
        <Icon name="down" className="chev" />
      </button>
      <button
        type="button"
        className="icon-btn icon-btn-sm"
        aria-label="วันถัดไป"
        onClick={() => setDate(shiftDate(date, 1))}
      >
        <Icon name="right" size={16} />
      </button>
    </div>
  );
}

export function PanelHead({
  title,
  sub,
  action,
}: {
  title: string;
  sub?: string;
  action?: ReactNode;
}) {
  return (
    <div className="panel-head">
      <div>
        <h2 className="panel-title">{title}</h2>
        {sub && <p className="panel-sub">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function MiniEmpty({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="mini-empty">
      <span className="state-icon is-accent sm">
        <Icon name="calx" size={18} />
      </span>
      <p>{text}</p>
      {action}
    </div>
  );
}

export function ApptLine({
  row,
  onStatus,
  open,
  onOpen,
  hideDoctor,
}: {
  row: RowView;
  onStatus: PageProps['onStatus'];
  open: boolean;
  onOpen: () => void;
  hideDoctor?: boolean;
}) {
  const { appt, treatment, doctor } = row;
  return (
    <div
      className={`appt-line${appt.status === 'cancelled' ? ' is-cancelled' : ''}${open ? ' is-menu-open' : ''}`}
    >
      <button
        type="button"
        className="appt-line-main"
        onClick={onOpen}
        aria-label={`ดูนัดของ ${appt.customerName} ในตารางนัด`}
      >
        <span className="al-time">
          <b>{row.start}</b>
          <small>ถึง {row.end}</small>
        </span>
        <span className="al-body">
          <span className="al-name">{appt.customerName}</span>
          <span className="al-meta">
            <span className="latin">{treatment?.name}</span>
            {doctor && !hideDoctor && <> · {doctor.name}</>}
          </span>
        </span>
      </button>
      <StatusChip status={appt.status} open={open} onClick={(el) => onStatus(row, el)} />
    </div>
  );
}

// ---------- ภาพรวม ----------
