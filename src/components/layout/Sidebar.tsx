import { CLINIC_CLOSE, CLINIC_OPEN } from '@/features/appointments/domain/time';
import { Icon } from '@/components/ui/icons';
import { NAV, type Tab } from './nav';

/**
 * โลโก้หลักของแอป ใช้แบบเดียวกับโปรเจกต์ akkraai-clinic เดิม
 * - wordmark: "AKKRA" ตัวบาง ระยะห่างตัวอักษรกว้าง + จุดส้ม "CLINIC"
 * - mark: ไอคอน A บนพื้นดำ (ไฟล์เดียวกับ favicon /icon.svg) ใช้ตอนย่อเมนู
 */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      className="logo-mark"
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="8" fill="#07090B" />
      <path
        d="M9 23 16 9l7 14"
        fill="none"
        stroke="#F7F8F8"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="21" r="2" fill="#FF9D3C" />
    </svg>
  );
}

/** แท่ง skeleton ในเมนู (ใช้ class .skel เดียวกับทั้งเว็บ) */
function Sk({ w, h, r, block }: { w: number; h: number; r?: number; block?: boolean }) {
  return (
    <span
      className={`skel ${block ? '' : 'skel-text skel-inline'}`}
      style={{
        width: w,
        height: h,
        borderRadius: r,
        flexShrink: 0,
        display: block ? 'block' : undefined,
      }}
      aria-hidden="true"
    />
  );
}

/** ความยาวแท่งข้อความของแต่ละเมนูตอนโหลด ให้ใกล้ความยาวชื่อจริง */
const NAV_SKEL_W = [52, 60, 44, 40, 60, 40];

function LogoSkeleton() {
  return (
    <div className="logo" aria-label="AKKRA Clinic" role="img">
      <span className="logo-mark skel" style={{ width: 32, height: 32, borderRadius: 8 }} />
      <span className="logo-text">
        <span className="logo-word">
          <Sk w={104} h={18} />
        </span>
        <span className="logo-sub">
          <Sk w={58} h={8} />
        </span>
      </span>
    </div>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`logo${compact ? ' is-compact' : ''}`} aria-label="AKKRA Clinic" role="img">
      <LogoMark size={compact ? 28 : 32} />
      <span className="logo-text">
        <span className="logo-word">AKKRA</span>
        <span className="logo-sub">
          <i className="dot" />
          CLINIC
        </span>
      </span>
    </div>
  );
}

interface Props {
  tab: Tab;
  count: number | null;
  /** กำลังโหลดจำนวนนัด: แสดง skeleton แทนตัวเลข */
  countLoading?: boolean;
  /** โหลดข้อมูลครั้งแรก: แสดงเมนูเป็น skeleton (ปุ่มยังกดเปลี่ยนหน้าได้) */
  loading?: boolean;
  collapsed: boolean;
  /** desktop: ย่อ/ขยาย sidebar · tablet/มือถือ: ปิดเมนูที่เลื่อนออกมา */
  onToggle: () => void;
  onClose: () => void;
  onTab: (tab: Tab) => void;
}

export function Sidebar({
  tab,
  count,
  countLoading,
  loading = false,
  collapsed,
  onToggle,
  onClose,
  onTab,
}: Props) {
  return (
    <aside
      className={`sidebar${collapsed ? ' is-collapsed' : ''}`}
      aria-label="เมนูหลัก"
      aria-busy={loading || undefined}
    >
      <div className="sidebar-head">
        {loading ? <LogoSkeleton /> : <Logo />}
        <button
          type="button"
          className="collapse-btn d-wide"
          onClick={onToggle}
          aria-label={collapsed ? 'ขยายเมนู' : 'ย่อเมนู'}
          aria-expanded={!collapsed}
          title={collapsed ? 'ขยายเมนู' : 'ย่อเมนู'}
        >
          <Icon name={collapsed ? 'panelOpen' : 'panelClose'} size={18} />
        </button>
        <button
          type="button"
          className="collapse-btn d-narrow"
          onClick={onClose}
          aria-label="ปิดเมนู"
        >
          <Icon name="x" size={16} />
        </button>
      </div>
      <nav className="nav" role="tablist" aria-orientation="vertical" aria-label="หน้า">
        {NAV.map((item, i) => {
          const active = item.id === tab;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              aria-controls="main-panel"
              className={`nav-item${active ? (loading ? ' skel is-skel' : ' is-active') : ''}`}
              title={collapsed ? item.label : undefined}
              aria-label={loading ? item.label : undefined}
              onClick={() => onTab(item.id)}
            >
              {loading ? (
                <>
                  <Sk w={18} h={18} r={6} block />
                  <span className="nav-label">
                    <Sk w={NAV_SKEL_W[i % NAV_SKEL_W.length]} h={12} />
                  </span>
                </>
              ) : (
                <>
                  <Icon name={item.icon} size={18} />
                  <span className="nav-label">{item.label}</span>
                </>
              )}
              {item.id === 'appointments' && count === null && countLoading && (
                <span className="nav-badge" aria-hidden="true">
                  <span className="skel skel-text skel-inline" style={{ width: 8, height: 10 }} />
                </span>
              )}
              {item.id === 'appointments' && count !== null && (
                <span className="nav-badge">{count}</span>
              )}
            </button>
          );
        })}
      </nav>
      {loading ? (
        <>
          <div className="clinic-hours" aria-hidden="true">
            <p className="label">
              <Sk w={72} h={10} />
            </p>
            <p className="hours">
              <Sk w={112} h={18} />
            </p>
            <p className="hint">
              <Sk w={128} h={10} />
            </p>
          </div>
          <div className="user" aria-hidden="true">
            <span className="skel skel-round" style={{ width: 32, height: 32, flexShrink: 0 }} />
            <div className="user-text">
              <p className="user-name">
                <Sk w={72} h={12} />
              </p>
              <p className="user-role">
                <Sk w={52} h={10} />
              </p>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="clinic-hours">
            <p className="label">เวลาเปิดคลินิก</p>
            <p className="hours">
              {CLINIC_OPEN} – {CLINIC_CLOSE}
            </p>
            <p className="hint">นัดต้องจบไม่เกิน {CLINIC_CLOSE} น.</p>
          </div>
          <div className="user" title={collapsed ? 'เคาน์เตอร์ 1 · ฝ่ายต้อนรับ' : undefined}>
            <span className="avatar avatar-32">ค</span>
            <div className="user-text">
              <p className="user-name">เคาน์เตอร์ 1</p>
              <p className="user-role">ฝ่ายต้อนรับ</p>
            </div>
          </div>
        </>
      )}
    </aside>
  );
}
