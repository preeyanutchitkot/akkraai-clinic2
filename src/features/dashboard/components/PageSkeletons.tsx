import { Icon } from '@/components/ui/icons';
import {
  SkeletonBar,
  SummaryCardSkeleton,
  SkeletonText as T,
} from '@/features/appointments/components/States';
import { CLINIC_CLOSE, CLINIC_OPEN } from '@/features/appointments/domain/time';
import { OVERVIEW_CARDS } from './OverviewPage';

/**
 * Skeleton ของแต่ละหน้า ใช้โครงและ class เดียวกับหน้าจริง (ข้อความที่ตายตัว เช่น หัวข้อ แสดงตามจริง
 * ส่วนที่มาจาก API เป็นแท่งเทา) ความสูงจึงเท่าของจริงและไม่มี layout shift ตอนข้อมูลมา
 */

const NAMES = [96, 112, 84, 120, 100];
const LOADING = (
  <span className="sr-only" role="status">
    กำลังโหลดข้อมูล
  </span>
);

/** ปุ่มเลื่อนวัน (ยังไม่รู้วันที่ระหว่างโหลด) */
function DateSwitcherSkeleton() {
  return (
    <div className="page-tools" aria-hidden="true">
      <div className="date-switch">
        <span className="icon-btn icon-btn-sm">
          <Icon name="left" size={16} />
        </span>
        <span className="date-filter">
          <Icon name="calendar" />
          <T width={92} height={12} />
          <Icon name="down" className="chev" />
        </span>
        <span className="icon-btn icon-btn-sm">
          <Icon name="right" size={16} />
        </span>
      </div>
    </div>
  );
}

/** 1 บรรทัดนัด (เวลา | ชื่อ + ทรีตเมนต์ | ชิปสถานะ) แบบเดียวกับ ApptLine */
function ApptLineSkeleton({ i }: { i: number }) {
  return (
    <div className="appt-line" aria-hidden="true">
      <span className="appt-line-main">
        <span className="al-time">
          <b>
            <T width={40} height={14} />
          </b>
          <small>
            <T width={36} height={9} />
          </small>
        </span>
        <span className="al-body">
          <span className="al-name">
            <T width={NAMES[i % NAMES.length]} height={13} />
          </span>
          <span className="al-meta">
            <span className="latin">
              <T width={NAMES[(i + 2) % NAMES.length] + 30} height={11} />
            </span>
          </span>
        </span>
      </span>
      <SkeletonBar shape="pill" w={84} h={28} />
    </div>
  );
}

function PanelHeadSkeleton({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="panel-head">
      <div>
        <h2 className="panel-title">{title}</h2>
        <p className="panel-sub">{sub ?? <T width={180} height={11} />}</p>
      </div>
    </div>
  );
}

export function OverviewSkeleton() {
  return (
    <>
      {LOADING}
      <DateSwitcherSkeleton />
      <section className="summary summary-wrap" aria-hidden="true">
        {OVERVIEW_CARDS.map((s) => (
          <span key={s.key} className="summary-card skel is-skel">
            <SummaryCardSkeleton labelWidth={s.label.length * 7} bar={Boolean(s.bar)} />
          </span>
        ))}
      </section>
      <div className="grid-2" aria-hidden="true">
        <section className="panel">
          <PanelHeadSkeleton title="คิวนัดของวัน" />
          <div className="panel-list">
            {[0, 1, 2, 3, 4].map((i) => (
              <ApptLineSkeleton key={i} i={i} />
            ))}
          </div>
        </section>
        <div className="stack">
          <section className="panel">
            <PanelHeadSkeleton
              title="แพทย์วันนี้"
              sub={`เวลาที่มีนัด เทียบกับเวลาเปิด ${CLINIC_OPEN}–${CLINIC_CLOSE}`}
            />
            <div className="panel-list">
              {[0, 1].map((i) => (
                <div className="util" key={i}>
                  <SkeletonBar shape="round" w={30} h={30} />
                  <div className="util-body">
                    <div className="util-top">
                      <span className="al-name">
                        <T width={NAMES[i] + 20} height={13} />
                      </span>
                      <span className="util-num">
                        <T width={64} height={11} />
                      </span>
                    </div>
                    <span className="util-track" />
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="panel">
            <PanelHeadSkeleton title="สัปดาห์นี้" sub="จำนวนนัดแต่ละวัน (ไม่นับนัดที่ยกเลิก) · กดเพื่อดูวันนั้น" />
            <div className="week-chart">
              {[30, 70, 20, 45, 25, 10, 15].map((h, i) => (
                <span className="wc-col" key={i}>
                  <span className="wc-n">
                    <T width={10} height={12} />
                  </span>
                  <span className="wc-bar-wrap">
                    <span className="skel wc-bar-skel" style={{ height: `${h}%` }} />
                  </span>
                  <span className="wc-d">
                    <T width={14} height={9} />
                  </span>
                  <span className="wc-date">
                    <T width={16} height={11} />
                  </span>
                </span>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

export function CustomersSkeleton() {
  return (
    <section className="panel">
      {LOADING}
      <div className="toolbar" aria-hidden="true">
        <label className="search">
          <Icon name="search" />
          <input type="search" disabled placeholder="ค้นหาชื่อลูกค้า หรือเบอร์โทร" tabIndex={-1} />
        </label>
        <span className="toolbar-note">
          <T width={200} height={11} />
        </span>
      </div>
      <div className="table-scroll" aria-hidden="true">
        <div className="table table-customers">
          <div className="tr thead">
            {['ลูกค้า', 'เบอร์โทร', 'มาใช้บริการ', 'นัดล่าสุด', 'นัดถัดไป', ''].map((h, i) => (
              <div className="th" key={i}>
                {h}
              </div>
            ))}
          </div>
          {Array.from({ length: 10 }, (_, i) => i).map((i) => (
            <div className="tr row row-skel" key={i}>
              <div className="cell cell-row">
                <SkeletonBar shape="round" w={30} h={30} />
                <span className="t-name">
                  <T width={NAMES[i % NAMES.length]} height={13} />
                </span>
              </div>
              <div className="cell">
                <span className="t-phone">
                  <T width={96} height={12} />
                </span>
              </div>
              <div className="cell">
                <span className="t-treat">
                  <T width={44} height={12} />
                </span>
              </div>
              <div className="cell">
                <span className="t-sub">
                  <T width={12} height={10} />
                </span>
              </div>
              <div className="cell">
                <span className="link-btn">
                  <T width={110} height={12} />
                </span>
                <span className="t-sub latin">
                  <T width={48} height={10} />
                </span>
              </div>
              <div className="cell cell-row cell-actions">
                <SkeletonBar shape="pill" w={56} h={34} />
                <SkeletonBar shape="pill" w={84} h={32} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DoctorsSkeleton() {
  return (
    <>
      {LOADING}
      <DateSwitcherSkeleton />
      <div className="grid-2" aria-hidden="true">
        {[0, 1].map((d) => (
          <section className="panel" key={d}>
            <div className="doctor-head">
              <SkeletonBar shape="round" w={44} h={44} />
              <div>
                <h2 className="panel-title">
                  <T width={NAMES[d] + 30} height={15} />
                </h2>
                <p className="panel-sub">
                  <T width={140} height={11} />
                </p>
              </div>
              <span style={{ marginLeft: 'auto' }}>
                <SkeletonBar shape="pill" w={86} h={32} />
              </span>
            </div>
            <span className="util-track lg" />
            <div className="panel-list">
              {[0, 1, 2].map((i) => (
                <ApptLineSkeleton key={i} i={i + d} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}

export function TreatmentsSkeleton() {
  return (
    <div className="grid-3">
      {LOADING}
      {[0, 1, 2, 3, 4].map((i) => (
        <section className="panel treat-card" key={i} aria-hidden="true">
          <div className="treat-top">
            <span className="state-icon is-accent sm">
              <Icon name="syringe" size={18} />
            </span>
            <SkeletonBar shape="pill" w={66} h={26} />
          </div>
          <h2 className="treat-name">
            <T width={[70, 64, 56, 66, 150][i]} height={18} />
          </h2>
          <dl className="treat-stats">
            {['นัดทั้งหมด', 'นัดที่จะถึง', 'เริ่มได้ถึง'].map((label) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <T width={label === 'เริ่มได้ถึง' ? 52 : 14} height={16} />
                </dd>
              </div>
            ))}
          </dl>
          <p className="treat-next">
            <T width={200} height={12} />
          </p>
          <span className="btn btn-outline">
            <Icon name="plus" /> จองทรีตเมนต์นี้
          </span>
        </section>
      ))}
    </div>
  );
}
