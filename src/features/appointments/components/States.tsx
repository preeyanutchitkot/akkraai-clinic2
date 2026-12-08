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

const SKEL_ROW: [number, number?][] = [[48, 36], [120, 70], [100], [64, 44]];

export function SkeletonRows({ count = 6 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div className="tr row" key={i} aria-hidden="true">
          {SKEL_ROW.map(([a, b], j) => (
            <div className="skel-col" key={j}>
              <span className="skel" style={{ width: a, height: b ? 14 : 12 }} />
              {b && <span className="skel" style={{ width: b, height: 10 }} />}
            </div>
          ))}
          <div className="cell cell-row">
            <span className="skel" style={{ width: 28, height: 28, borderRadius: 14 }} />
            <span className="skel" style={{ width: 96, height: 12 }} />
          </div>
          <div className="cell">
            <span className="skel" style={{ width: 84, height: 24, borderRadius: 12 }} />
          </div>
          <div className="cell cell-end">
            <span className="skel" style={{ width: 32, height: 32, borderRadius: 16 }} />
          </div>
        </div>
      ))}
    </>
  );
}

export function SkeletonCards({ count = 4 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div className="card card-skel" key={i} aria-hidden="true">
          <div className="time" style={{ gap: 8 }}>
            <span className="skel" style={{ width: 44, height: 16 }} />
            <span className="skel" style={{ width: 36, height: 10 }} />
          </div>
          <div className="body" style={{ gap: 10 }}>
            <span className="skel" style={{ width: '55%', height: 14 }} />
            <span className="skel" style={{ width: '35%', height: 10 }} />
            <span className="skel" style={{ width: '70%', height: 10 }} />
          </div>
          <span className="skel" style={{ width: 72, height: 24, borderRadius: 12 }} />
        </div>
      ))}
    </>
  );
}
