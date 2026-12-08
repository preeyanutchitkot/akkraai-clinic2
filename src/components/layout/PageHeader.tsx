import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/icons';
import { Logo } from './Sidebar';

interface Props {
  eyebrow: string;
  /** วันที่ที่กำลังดู เช่น 14.12.2026 แสดงต่อท้าย eyebrow (ระหว่างโหลดเป็น skeleton ได้) */
  dateLabel: ReactNode;
  title: string;
  sub?: ReactNode;
  /** ปุ่มกระดิ่งแจ้งเตือน (ใช้ทั้งบน desktop และมือถือ) */
  bell: ReactNode;
  addDisabled: boolean;
  /** โหลดข้อมูลครั้งแรก: ปุ่มเพิ่มนัดเป็น skeleton */
  loading?: boolean;
  onAdd: () => void;
  onOpenNav: () => void;
}

/** หัวข้อหน้าตอนโหลด: แท่ง skeleton ยาวประมาณหัวข้อจริง (screen reader ยังอ่านชื่อหน้าได้) */
function TitleSkeleton({ title, h }: { title: string; h: number }) {
  return (
    <>
      <span
        className="skel skel-text skel-inline"
        style={{ width: Math.round(title.length * h * 0.55), height: h, verticalAlign: 'middle' }}
        aria-hidden="true"
      />
      <span className="sr-only">{title}</span>
    </>
  );
}

/** หัวหน้าเพจ: desktop = หัวข้อ + ปุ่ม, มือถือ = app bar + หัวข้อ */
export function PageHeader({
  eyebrow,
  dateLabel,
  title,
  sub,
  bell,
  addDisabled,
  loading = false,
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
          <p className="eyebrow">
            {eyebrow}
            {'  ·  '}
            {dateLabel}
          </p>
          <div className="title-row">
            <h1 className="page-title">
              {loading ? <TitleSkeleton title={title} h={30} /> : title}
            </h1>
            {sub && <span className="page-sub">{sub}</span>}
          </div>
        </div>
        <div className="header-actions">
          {bell}
          {loading ? (
            <span
              className="skel skel-pill"
              style={{ width: 126, height: 42 }}
              aria-hidden="true"
            />
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onAdd}
              disabled={addDisabled}
            >
              <Icon name="plus" className="icon-accent" />
              เพิ่มนัดใหม่
            </button>
          )}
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
        <h1>{loading ? <TitleSkeleton title={title} h={24} /> : title}</h1>
      </div>
    </>
  );
}
