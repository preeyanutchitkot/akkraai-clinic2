import { STATUS_LABEL, type Status } from '@/features/appointments/domain/types';
import { Icon } from '@/components/ui/icons';

interface Props {
  status: Status;
  onClick?: (el: HTMLElement) => void;
  open?: boolean;
  label?: string;
}

/** ป้ายสถานะ: กดได้ (มีลูกศร) เมื่อยังเปลี่ยนสถานะได้ ส่วน "ยกเลิก" เป็นป้ายเฉย ๆ */
export function StatusChip({ status, onClick, open, label }: Props) {
  const text = STATUS_LABEL[status];
  if (status === 'cancelled' || !onClick) {
    return (
      <span className={`status status-${status}`}>
        <i className="dot" />
        {text}
      </span>
    );
  }
  return (
    <button
      type="button"
      className={`status status-${status}${open ? ' is-open' : ''}`}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-label={label ?? `สถานะ ${text} — กดเพื่อเปลี่ยน`}
      onClick={(e) => onClick(e.currentTarget)}
    >
      <i className="dot" />
      {text}
      <Icon name="down" />
    </button>
  );
}
