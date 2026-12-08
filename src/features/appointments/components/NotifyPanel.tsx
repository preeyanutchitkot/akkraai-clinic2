import { Icon } from '@/components/ui/icons';
import { formatDateShort } from '@/features/appointments/domain/format';
import { bangkokDate, bangkokTime } from '@/features/appointments/domain/time';
import type { Appointment, Treatment } from '@/features/appointments/domain/types';
import type { LoadState } from '@/features/appointments/hooks/useClinic';
import type { GoOptions } from '@/features/dashboard/types';
import { SkeletonText } from './States';

interface BellProps {
  pendingCount: number;
  showBadge: boolean;
  expanded: boolean;
  onOpen: (el: HTMLElement) => void;
}

export function BellButton({ pendingCount, showBadge, expanded, onOpen }: BellProps) {
  return (
    <button
      type="button"
      className="icon-btn bell-btn"
      aria-label={`การแจ้งเตือน${pendingCount ? ` (รอยืนยัน ${pendingCount} นัด)` : ''}`}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      onClick={(e) => onOpen(e.currentTarget)}
    >
      <Icon name="bell" />
      {showBadge && <i className="bell-badge" />}
    </button>
  );
}

interface PanelProps {
  state: LoadState;
  pending: readonly Appointment[];
  treatments: readonly Treatment[];
  onGo: (opts: GoOptions) => void;
}

/** รายการนัดที่ยังรอยืนยัน (ตั้งแต่ตอนนี้เป็นต้นไป) กดแล้วพาไปที่นัดนั้นในตารางนัด */
export function NotifyPanel({ state, pending, treatments, onGo }: PanelProps) {
  const ready = state.kind === 'ready';
  return (
    <div className="notify" role="dialog" aria-label="การแจ้งเตือน">
      <div className="notify-head">
        <p className="notify-title">การแจ้งเตือน</p>
        <span className="notify-sub">
          {ready ? (
            `นัดที่ยังรอยืนยัน ${pending.length} นัด`
          ) : state.kind === 'loading' ? (
            <SkeletonText width={120} height={10} />
          ) : (
            '—'
          )}
        </span>
      </div>
      {state.kind === 'loading' ? (
        <div className="notify-list" aria-busy="true">
          <span className="sr-only" role="status">
            กำลังโหลดการแจ้งเตือน
          </span>
          {[96, 120, 84].map((w) => (
            <span key={w} className="notify-item" aria-hidden="true">
              <i className="dot dot-accent" />
              <span className="opt-text">
                <span className="menu-opt-label">
                  <SkeletonText width={w} height={12} />
                </span>
                <span className="menu-opt-hint">
                  <SkeletonText width={w + 40} height={10} />
                </span>
              </span>
            </span>
          ))}
        </div>
      ) : !ready ? (
        <p className="notify-empty">โหลดข้อมูลไม่สำเร็จ</p>
      ) : pending.length === 0 ? (
        <p className="notify-empty">ไม่มีนัดที่รอยืนยัน ทุกนัดได้รับการยืนยันแล้ว</p>
      ) : (
        <div className="notify-list">
          {pending.slice(0, 6).map((a) => {
            const t = treatments.find((x) => x.id === a.treatmentId);
            const d = bangkokDate(a.start);
            return (
              <button
                key={a.id}
                type="button"
                className="notify-item"
                onClick={() => onGo({ date: d, highlight: a.id })}
              >
                <i className="dot dot-accent" />
                <span className="opt-text">
                  <span className="menu-opt-label">{a.customerName}</span>
                  <span className="menu-opt-hint">
                    {formatDateShort(d)} · {bangkokTime(a.start)} ·{' '}
                    <span className="latin">{t?.name}</span>
                  </span>
                </span>
                <Icon name="right" size={14} className="chev" />
              </button>
            );
          })}
        </div>
      )}
      {ready && pending.length > 0 && (
        <button
          type="button"
          className="notify-all"
          onClick={() => onGo({ date: bangkokDate(pending[0].start), status: 'pending' })}
        >
          ดูนัดรอยืนยันในตารางนัด
        </button>
      )}
    </div>
  );
}
