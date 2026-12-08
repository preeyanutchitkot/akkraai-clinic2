'use client';
import { canTransition, isFinalStatus } from '@/features/appointments/domain/status';
import {
  STATUS_HINT,
  STATUS_LABEL,
  type Appointment,
  type Status,
} from '@/features/appointments/domain/types';
import { Icon } from '@/components/ui/icons';
import { Popover, Sheet } from '@/components/ui/Overlay';

const FLOW: Exclude<Status, 'cancelled'>[] = ['pending', 'confirmed', 'arrived'];
const DOT: Record<Exclude<Status, 'cancelled'>, string> = {
  pending: 'dot-accent',
  confirmed: 'dot-ink',
  arrived: 'dot-accent',
};

interface Props {
  appointment: Appointment;
  rangeLabel: string;
  anchor: DOMRect | null;
  mobile: boolean;
  onPick: (status: Status) => void;
  onClose: () => void;
}

export function StatusMenu({ appointment, rangeLabel, anchor, mobile, onPick, onClose }: Props) {
  const current = appointment.status;
  const curIndex = FLOW.indexOf(current as (typeof FLOW)[number]);
  const options = FLOW.map((s, i) => {
    const isCurrent = s === current;
    const enabled = canTransition(current, s);
    // ข้ามขั้นไม่ได้: บอกว่าต้องผ่านขั้นไหนก่อน
    const skipped = !isCurrent && !enabled && i > curIndex + 1;
    const hint = isCurrent
      ? isFinalStatus(current)
        ? 'สถานะสุดท้าย เปลี่ยนต่อไม่ได้'
        : 'สถานะปัจจุบัน'
      : skipped
        ? `ต้องเป็น “${STATUS_LABEL[FLOW[i - 1]]}” ก่อน`
        : STATUS_HINT[s];
    return { s, isCurrent, enabled, hint };
  });
  const canCancel = canTransition(current, 'cancelled');

  if (mobile) {
    return (
      <Sheet onClose={onClose} label="เปลี่ยนสถานะนัด">
        <div>
          <p className="sheet-sub">
            {appointment.customerName} · {rangeLabel}
          </p>
          <h2 className="sheet-title">เปลี่ยนสถานะนัด</h2>
        </div>
        <div role="menu" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {options.map(({ s, isCurrent, enabled, hint }) => (
            <button
              key={s}
              type="button"
              role="menuitemradio"
              aria-checked={isCurrent}
              className={`sheet-opt${isCurrent ? ' is-current' : ''}`}
              disabled={!enabled && !isCurrent}
              onClick={() => (isCurrent ? onClose() : onPick(s))}
            >
              <i className={`dot ${DOT[s]}`} />
              <span className="opt-text">
                <span className="menu-opt-label">{STATUS_LABEL[s]}</span>
                <span className="menu-opt-hint">{hint}</span>
              </span>
              {isCurrent && <Icon name="check" className="check" />}
            </button>
          ))}
          {canCancel ? (
            <button
              type="button"
              role="menuitem"
              className="sheet-cancel"
              onClick={() => onPick('cancelled')}
            >
              <Icon name="ban" size={20} /> ยกเลิกนัดนี้…
            </button>
          ) : (
            <p className="menu-note">ลูกค้ามาถึงแล้ว ยกเลิกนัดนี้ไม่ได้</p>
          )}
        </div>
      </Sheet>
    );
  }

  if (!anchor) return null;
  return (
    <Popover anchor={anchor} width={248} offsetX={-38} onClose={onClose}>
      <div className="menu" role="menu" aria-label="เปลี่ยนสถานะนัด">
        <p className="menu-title">เปลี่ยนสถานะนัด</p>
        {options.map(({ s, isCurrent, enabled, hint }) => (
          <button
            key={s}
            type="button"
            role="menuitemradio"
            aria-checked={isCurrent}
            className="menu-opt"
            disabled={!enabled && !isCurrent}
            onClick={() => (isCurrent ? onClose() : onPick(s))}
          >
            <i className={`dot ${DOT[s]}`} />
            <span className="opt-text">
              <span className="menu-opt-label">{STATUS_LABEL[s]}</span>
              <span className="menu-opt-hint">{hint}</span>
            </span>
            {isCurrent && <Icon name="check" className="check" />}
          </button>
        ))}
        <div className="menu-divider" />
        {canCancel ? (
          <button
            type="button"
            role="menuitem"
            className="menu-opt menu-cancel"
            onClick={() => onPick('cancelled')}
          >
            <Icon name="ban" />
            <span className="menu-opt-label">ยกเลิกนัดนี้…</span>
          </button>
        ) : (
          <p className="menu-note">ลูกค้ามาถึงแล้ว ยกเลิกนัดนี้ไม่ได้</p>
        )}
      </div>
    </Popover>
  );
}
