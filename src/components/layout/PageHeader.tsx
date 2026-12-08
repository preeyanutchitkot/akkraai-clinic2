import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/icons';
import { Logo } from './Sidebar';

interface Props {
  eyebrow: string;
  /** วันที่ที่กำลังดู เช่น 14.12.2026 แสดงต่อท้าย eyebrow */
  dateLabel: string;
  title: string;
  sub?: string;
  /** ปุ่มกระดิ่งแจ้งเตือน (ใช้ทั้งบน desktop และมือถือ) */
  bell: ReactNode;
  addDisabled: boolean;
  onAdd: () => void;
  onOpenNav: () => void;
}

/** หัวหน้าเพจ: desktop = หัวข้อ + ปุ่ม, มือถือ = app bar + หัวข้อ */
export function PageHeader({
  eyebrow,
  dateLabel,
  title,
  sub,
  bell,
  addDisabled,
  onAdd,
  onOpenNav,
}: Props) {
  return (
    <>
      <header className="page-header d-only">
        <button
          type="button"
          className="icon-btn menu-toggle"
          aria-label="เปิดเมนู"
          onClick={onOpenNav}
        >
          <Icon name="menu" />
        </button>
        <div>
          <p className="eyebrow">{`${eyebrow}  ·  ${dateLabel}`}</p>
          <div className="title-row">
            <h1 className="page-title">{title}</h1>
            {sub && <span className="page-sub">{sub}</span>}
          </div>
        </div>
        <div className="header-actions">
          {bell}
          <button type="button" className="btn btn-primary" onClick={onAdd} disabled={addDisabled}>
            <Icon name="plus" className="icon-accent" />
            เพิ่มนัดใหม่
          </button>
        </div>
      </header>
      <div className="m-only app-bar">
        <button type="button" className="icon-btn" aria-label="เปิดเมนู" onClick={onOpenNav}>
          <Icon name="menu" />
        </button>
        <Logo compact />
        {bell}
      </div>
      <div className="m-only m-title">
        <p className="eyebrow">
          {eyebrow} · {dateLabel}
        </p>
        <h1>{title}</h1>
      </div>
    </>
  );
}
