import { doctorInitial, formatPhone } from '@/features/appointments/domain/format';
import { STATUS_LABEL } from '@/features/appointments/domain/types';
import type { RowView } from '@/features/appointments/domain/row-view';
import { Icon } from '@/components/ui/icons';
import { StatusChip } from './StatusChip';

interface ItemProps {
  row: RowView;
  isNew: boolean;
  menuOpen: boolean;
  onStatus: (row: RowView, el: HTMLElement) => void;
}

/** แถวในตาราง (desktop/tablet) */
export function AppointmentRow({ row, isNew, menuOpen, onStatus }: ItemProps) {
  const { appt, doctor, treatment } = row;
  const cancelled = appt.status === 'cancelled';
  const cls = [
    'tr',
    'row',
    cancelled && 'is-cancelled',
    isNew && 'is-new',
    menuOpen && 'is-menu-open',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <div className={cls} role="row" id={`appt-${appt.id}`} data-testid="appointment-row">
      <div className="cell" role="cell">
        <span className="t-time">{row.start}</span>
        <span className="t-sub">ถึง {row.end}</span>
      </div>
      <div className="cell" role="cell">
        <span className="t-name">{appt.customerName}</span>
        {appt.note && (
          <span className="t-note">
            <Icon name="note" size={12} />
            {appt.note}
          </span>
        )}
      </div>
      <div className="cell" role="cell">
        <span className="t-phone">{formatPhone(appt.phone)}</span>
      </div>
      <div className="cell" role="cell">
        <span className="t-treat">{treatment?.name ?? '—'}</span>
        <span className="t-sub">{treatment ? `${treatment.durationMin} นาที` : ''}</span>
      </div>
      <div className="cell cell-row" role="cell">
        <span className="avatar avatar-28">{doctor ? doctorInitial(doctor.name) : '?'}</span>
        <span className="t-doctor">{doctor?.name ?? '—'}</span>
      </div>
      <div className="cell" role="cell">
        <StatusChip
          status={appt.status}
          open={menuOpen}
          label={`สถานะของ ${appt.customerName}: ${STATUS_LABEL[appt.status]} — กดเพื่อเปลี่ยน`}
          onClick={(el) => onStatus(row, el)}
        />
      </div>
      <div className="cell cell-end" role="cell">
        <button
          type="button"
          className="more-btn"
          aria-label={`ตัวเลือกเพิ่มเติมของ ${appt.customerName}`}
          disabled={cancelled}
          onClick={(e) =>
            onStatus(row, e.currentTarget.closest('.row')!.querySelector<HTMLElement>('.status')!)
          }
        >
          <Icon name="more" />
        </button>
      </div>
    </div>
  );
}

/** การ์ดบนมือถือ */
export function AppointmentCard({ row, isNew, menuOpen, onStatus }: ItemProps) {
  const { appt, doctor, treatment } = row;
  const cancelled = appt.status === 'cancelled';
  const cls = ['card', cancelled && 'is-cancelled', isNew && 'is-new'].filter(Boolean).join(' ');
  return (
    <article
      className={cls}
      id={`card-${appt.id}`}
      data-testid="appointment-card"
      aria-label={`${row.start} ${appt.customerName}`}
    >
      <div className="time">
        <span className="t">{row.start}</span>
        <span className="s">ถึง {row.end}</span>
      </div>
      <span className="vr" />
      <div className="body">
        <div className="top">
          <span className="name">{appt.customerName}</span>
          <StatusChip status={appt.status} open={menuOpen} onClick={(el) => onStatus(row, el)} />
        </div>
        <div className="treat">
          <b>{treatment?.name}</b>· {treatment?.durationMin} นาที
        </div>
        <div className="meta">
          <span>
            <span className="avatar avatar-18">{doctor ? doctorInitial(doctor.name) : '?'}</span>
            {doctor?.name}
          </span>
          <a
            className="ph"
            href={`tel:${appt.phone}`}
            style={{
              color: 'inherit',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            <Icon name="phone" size={12} />
            {formatPhone(appt.phone)}
          </a>
        </div>
        {appt.note && (
          <span className="note">
            <Icon name="note" size={12} />
            {appt.note}
          </span>
        )}
      </div>
    </article>
  );
}
