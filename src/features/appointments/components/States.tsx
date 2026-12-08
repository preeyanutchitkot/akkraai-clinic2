import { Icon } from '@/components/ui/icons';

export function EmptyState({
  title,
  desc,
  actions,
}: {
  title: string;
  desc: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="state" role="status">
      <span className="state-icon is-accent">
        <Icon name="calx" />
      </span>
      <div>
        <p className="state-title">{title}</p>
        <p className="state-desc">{desc}</p>
      </div>
      {actions && <div className="state-actions">{actions}</div>}
    </div>
  );
}

export function ErrorState({ meta, onRetry }: { meta: string; onRetry: () => void }) {
  return (
    <div className="state" role="alert">
      <span className="state-icon is-error">
        <Icon name="cloudoff" />
      </span>
      <div>
        <p className="state-title">โหลดรายการนัดไม่สำเร็จ</p>
        <p className="state-desc">
          เชื่อมต่อระบบนัดหมายไม่ได้ ข้อมูลของคุณยังไม่ถูกเปลี่ยนแปลง ลองใหม่อีกครั้ง หรือแจ้งผู้ดูแลระบบถ้ายังเป็นอยู่
        </p>
      </div>
      <div className="state-actions">
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <Icon name="refresh" className="icon-accent" />
          ลองอีกครั้ง
        </button>
      </div>
      <p className="state-meta">{meta}</p>
    </div>
  );
}

/**
 * แท่ง skeleton 1 บรรทัด: กล่องนอกสูงเท่า line-height ของข้อความจริง แท่งด้านในสูงเท่าตัวอักษร
 * ตอนข้อมูลจริงมาแทน ความสูงของแถว/การ์ดจึงเท่าเดิม ไม่มี layout shift
 */
export function SkeletonBar({
  w,
  h,
  line,
  shape = 'text',
}: {
  w: number | string;
  h: number;
  line?: number;
  shape?: 'text' | 'pill' | 'round';
}) {
  return (
    <span className="skel-line" style={{ height: line ?? h }}>
      <span className={`skel skel-${shape}`} style={{ width: w, height: h }} />
    </span>
  );
}

// ความกว้างของแต่ละแถวต่างกันเล็กน้อย ให้ดูเหมือนข้อความจริง ไม่ใช่บล็อกซ้ำ ๆ
const ROW_WIDTHS = [
  { name: 112, treat: 48, doctor: 96 },
  { name: 96, treat: 64, doctor: 108 },
  { name: 124, treat: 44, doctor: 92 },
  { name: 88, treat: 72, doctor: 104 },
  { name: 118, treat: 52, doctor: 96 },
  { name: 104, treat: 60, doctor: 100 },
];
const widthsAt = (i: number) => ROW_WIDTHS[i % ROW_WIDTHS.length];

/** ข้อความสำหรับ screen reader ขณะโหลด (ส่วน skeleton เป็น aria-hidden) */
function LoadingLabel() {
  return (
    <span className="sr-only" role="status">
      กำลังโหลดรายการนัด
    </span>
  );
}

/** แถว skeleton ใช้ class เดียวกับแถวจริง ความสูงและคอลัมน์จึงตรงกัน ไม่กระโดดตอนข้อมูลมา */
export function SkeletonRows({ count = 6 }: { count?: number }) {
  return (
    <>
      <LoadingLabel />
      {Array.from({ length: count }, (_, i) => {
        const w = widthsAt(i);
        return (
          <div className="tr row row-skel" key={i} aria-hidden="true">
            <div className="skel-col">
              <SkeletonBar w={44} h={16} line={22} />
              <SkeletonBar w={40} h={10} line={16} />
            </div>
            <div className="skel-col">
              <SkeletonBar w={w.name} h={14} line={22} />
            </div>
            <div className="skel-col">
              <SkeletonBar w={96} h={12} line={20} />
            </div>
            <div className="skel-col">
              <SkeletonBar w={w.treat} h={14} line={20} />
              <SkeletonBar w={40} h={10} line={16} />
            </div>
            <div className="cell cell-row">
              <SkeletonBar shape="round" w={28} h={28} />
              <SkeletonBar w={w.doctor} h={12} line={20} />
            </div>
            <div className="cell">
              <SkeletonBar shape="pill" w={84} h={26} />
            </div>
            <div className="cell cell-end">
              <SkeletonBar shape="round" w={32} h={32} />
            </div>
          </div>
        );
      })}
    </>
  );
}

/** การ์ด skeleton บนมือถือ ใช้โครงเดียวกับ AppointmentCard (เวลา | เส้นคั่น | ชื่อ+สถานะ, ทรีตเมนต์, แพทย์+เบอร์) */
export function SkeletonCards({ count = 4 }: { count?: number }) {
  return (
    <>
      <LoadingLabel />
      {Array.from({ length: count }, (_, i) => {
        const w = widthsAt(i);
        return (
          <div className="card card-skel" key={i} aria-hidden="true">
            <div className="time">
              <SkeletonBar w={46} h={17} line={22} />
              <SkeletonBar w={40} h={10} line={16} />
            </div>
            <span className="vr" />
            <div className="body">
              <div className="top">
                <SkeletonBar w={w.name} h={15} line={22} />
                <SkeletonBar shape="pill" w={84} h={28} />
              </div>
              <div className="treat">
                <SkeletonBar w={w.treat + 40} h={12} line={18} />
              </div>
              <div className="meta">
                <SkeletonBar shape="round" w={18} h={18} />
                <SkeletonBar w={w.doctor - 10} h={11} line={18} />
                <SkeletonBar w={84} h={11} line={18} />
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
}

/** ตัวเลขในการ์ดสรุประหว่างโหลด ขนาดเท่าตัวเลขจริง (สูง 44px) */
export function SkeletonCount() {
  return (
    <span className="summary-value" aria-hidden="true">
      <span className="skel skel-text" style={{ width: 30, height: 36, margin: '4px 0' }} />
      <span className="skel skel-text" style={{ width: 18, height: 10, marginBottom: 6 }} />
    </span>
  );
}

/** การ์ดสรุปทั้งใบตอนโหลด: ไอคอน ชื่อ ตัวเลข และแถบสี เป็น skeleton ทั้งหมด (ขนาดเท่าของจริง) */
export function SummaryCardSkeleton({
  labelWidth = 56,
  bar = true,
}: {
  labelWidth?: number;
  bar?: boolean;
}) {
  return (
    <>
      <span className="summary-head" aria-hidden="true">
        <span className="skel skel-text" style={{ width: 16, height: 16 }} />
        <span className="summary-label">
          <span className="skel skel-text skel-inline" style={{ width: labelWidth, height: 12 }} />
        </span>
      </span>
      <SkeletonCount />
      {bar && <span className="skel summary-bar" aria-hidden="true" />}
    </>
  );
}

/** ข้อความที่ยังไม่รู้ค่า (เช่น วันที่ ก่อนข้อมูลมา) ขนาดประมาณข้อความจริง */
export function SkeletonText({ width, height = 12 }: { width: number; height?: number }) {
  return (
    <span className="skel skel-text skel-inline" style={{ width, height }} aria-hidden="true" />
  );
}
