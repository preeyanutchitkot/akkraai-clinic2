'use client';
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/icons';
import { applyFilters, busyDates, type StatusFilter } from '@/features/appointments/domain/filters';
import {
  formatDateLong,
  formatDateShort,
  weekdayShort,
} from '@/features/appointments/domain/format';
import { toRowView, type RowView } from '@/features/appointments/domain/row-view';
import { bangkokTime, shiftDate, weekday } from '@/features/appointments/domain/time';
import { STATUS_LABEL, STATUSES } from '@/features/appointments/domain/types';
import type { Clinic } from '@/features/appointments/hooks/useClinic';
import { AppointmentCard, AppointmentRow } from './AppointmentItems';
import { StatusIcon } from './StatusIcon';
import {
  EmptyState,
  ErrorState,
  SkeletonCards,
  SummaryCardSkeleton,
  SkeletonRows,
  SkeletonText,
} from './States';

const SUMMARY: { key: StatusFilter; label: string; bar?: string }[] = [
  { key: 'all', label: 'นัดทั้งหมด' },
  { key: 'pending', label: 'รอยืนยัน', bar: 'var(--accent)' },
  { key: 'confirmed', label: 'ยืนยันแล้ว', bar: 'var(--ink)' },
  { key: 'arrived', label: 'มาแล้ว', bar: 'var(--muted)' },
  { key: 'cancelled', label: 'ยกเลิก', bar: 'var(--line)' },
];
const FILTER_KEYS: StatusFilter[] = ['all', ...STATUSES];
const filterLabel = (k: StatusFilter) => (k === 'all' ? 'ทั้งหมด' : STATUS_LABEL[k]);
const TABLE_HEADS = ['ลูกค้า', 'เบอร์โทร', 'ทรีตเมนต์', 'แพทย์', 'สถานะ'];

interface Props {
  clinic: Pick<Clinic, 'data' | 'state' | 'updatedAt' | 'reload'>;
  header: ReactNode;
  mobile: boolean;
  today: string;
  now: number;
  date: string;
  /** false = ยังไม่รู้วันเริ่มต้น (กำลังโหลดครั้งแรก) แสดง skeleton แทนวันที่ */
  dateKnown: boolean;
  query: string;
  status: StatusFilter;
  setDate: (d: string) => void;
  setQuery: (q: string) => void;
  setStatus: (s: StatusFilter) => void;
  highlight: string | null;
  menuId: string | null;
  calendarOpen: boolean;
  onStatus: (row: RowView, el: HTMLElement) => void;
  onOpenForm: () => void;
  onOpenCalendar: (anchor: DOMRect) => void;
  onOpenFilterSheet: () => void;
}

/** หน้า "ตารางนัด": การ์ดสรุป + ตาราง (desktop) และแถบสัปดาห์ + การ์ด (มือถือ) */
export function AppointmentsView(p: Props) {
  const { data, state, updatedAt, reload } = p.clinic;
  const { date, query, status, setDate, setQuery, setStatus } = p;
  const [sortDesc, setSortDesc] = useState(false);
  const dateButton = useRef<HTMLButtonElement>(null);

  const ready = state.kind === 'ready';
  const loading = state.kind === 'loading';
  const failed = state.kind === 'error';
  const hasFilter = query.trim() !== '' || status !== 'all';

  const busy = useMemo(() => busyDates(data.appointments), [data.appointments]);
  const { ofDay, visible, counts } = useMemo(
    () => applyFilters(data.appointments, { date, query, status }),
    [data.appointments, date, query, status],
  );
  // ตัวเลขบนการ์ดสรุปนับทั้งวัน ไม่ขึ้นกับคำค้นหา
  const dayCounts = useMemo(
    () => applyFilters(data.appointments, { date, query: '', status: 'all' }).counts,
    [data.appointments, date],
  );
  const rows = useMemo(() => {
    const list = visible.map((a) => toRowView(a, data));
    return sortDesc ? list.reverse() : list;
  }, [visible, data, sortDesc]);
  // นัด "ถัดไป" = นัดแรกที่ยังไม่เริ่ม และลูกค้ายังไม่มา (รอยืนยัน/ยืนยันแล้ว)
  const nextUp = useMemo(
    () =>
      visible.find(
        (a) => (a.status === 'pending' || a.status === 'confirmed') && Date.parse(a.start) > p.now,
      ),
    [visible, p.now],
  );

  const clearFilters = () => {
    setQuery('');
    setStatus('all');
  };
  const pickOtherDate = () => {
    if (p.mobile) p.onOpenFilterSheet();
    else if (dateButton.current) p.onOpenCalendar(dateButton.current.getBoundingClientRect());
  };

  const errorMeta = failed
    ? `HTTP ${state.error.status || '—'}  ·  GET ${state.error.url}  ·  ${bangkokTime(state.at)}`
    : '';

  let emptyNode: ReactNode = null;
  if (ready && ofDay.length === 0) {
    emptyNode = (
      <EmptyState
        title="ยังไม่มีนัดในวันนี้"
        desc={`${formatDateLong(date)} ยังว่างทั้งวัน เพิ่มนัดใหม่ได้เลย หรือเลือกวันที่มีจุดสีส้มในปฏิทิน`}
        actions={
          <>
            <button type="button" className="btn btn-outline" onClick={pickOtherDate}>
              <Icon name="calendar" /> เลือกวันอื่น
            </button>
            <button type="button" className="btn btn-primary" onClick={p.onOpenForm}>
              <Icon name="plus" className="icon-accent" /> เพิ่มนัดใหม่
            </button>
          </>
        }
      />
    );
  } else if (ready && visible.length === 0) {
    const byQuery = query.trim() !== '';
    emptyNode = (
      <EmptyState
        title={
          byQuery ? `ไม่พบนัดที่ตรงกับ “${query.trim()}”` : `ไม่มีนัดสถานะ “${filterLabel(status)}” ในวันนี้`
        }
        desc={
          byQuery
            ? 'ลองค้นหาด้วยชื่อหรือเบอร์โทรอื่น หรือเปลี่ยนวันในปฏิทินด้านบน'
            : 'ลองเลือกสถานะอื่น หรือดูนัดทั้งหมดของวันนี้'
        }
        actions={
          <button type="button" className="btn btn-outline" onClick={clearFilters}>
            {byQuery ? 'ล้างการค้นหา' : 'ดูนัดทั้งหมด'}
          </button>
        }
      />
    );
  }

  const searchBox = (placeholder: string) => (
    <label className={`search${query ? ' has-value' : ''}`}>
      <Icon name="search" />
      <span className="sr-only">ค้นหาชื่อลูกค้าหรือเบอร์โทร</span>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
      />
      {query && (
        <button
          type="button"
          className="search-clear"
          aria-label="ล้างคำค้นหา"
          onClick={() => setQuery('')}
        >
          <Icon name="x" />
        </button>
      )}
    </label>
  );

  const statusButtons = (cls: string) =>
    FILTER_KEYS.map((k) => (
      <button
        key={k}
        type="button"
        role="radio"
        aria-checked={status === k}
        className={`${cls}${status === k ? ' is-active' : ''}`}
        onClick={() => setStatus(k)}
      >
        {filterLabel(k)}
        {ready && <span className="seg-count">{counts[k]}</span>}
        {loading && <SkeletonText width={8} height={10} />}
      </button>
    ));

  const weekStart = shiftDate(date, -weekday(date));
  const week = Array.from({ length: 7 }, (_, i) => shiftDate(weekStart, i));

  return (
    <>
      {p.header}

      {/* ================= DESKTOP / TABLET ================= */}
      <section className="summary d-only" aria-label="สรุปนัดของวัน">
        {SUMMARY.map((s) => {
          const active = status === s.key;
          return (
            <button
              key={s.key}
              type="button"
              className={
                !ready && !failed
                  ? 'summary-card skel is-skel'
                  : `summary-card${active ? ' is-dark' : ''}`
              }
              aria-pressed={active}
              onClick={() => setStatus(s.key)}
              disabled={!ready}
            >
              {!ready && !failed ? (
                <SummaryCardSkeleton labelWidth={s.label.length * 7} bar={Boolean(s.bar)} />
              ) : (
                <>
                  <span className="summary-head">
                    <StatusIcon status={s.key} />
                    <span className="summary-label">{s.label}</span>
                  </span>
                  {ready ? (
                    <span className="summary-value">
                      <span className="summary-count">{dayCounts[s.key]}</span>
                      <span className="summary-unit">นัด</span>
                    </span>
                  ) : failed ? (
                    <span className="summary-value">
                      <span className="summary-count">–</span>
                    </span>
                  ) : null}
                  {s.bar && <span className="summary-bar" style={{ background: s.bar }} />}
                </>
              )}
            </button>
          );
        })}
      </section>

      <section className="panel d-only" aria-label="รายการนัด">
        {loading && <span className="progress" aria-hidden="true" />}
        <div className="toolbar">
          {searchBox('ค้นหาชื่อลูกค้า หรือเบอร์โทร')}
          <button
            ref={dateButton}
            type="button"
            className="date-filter"
            aria-haspopup="dialog"
            aria-expanded={p.calendarOpen}
            aria-label={`วันที่ ${formatDateShort(date)} — กดเพื่อเปลี่ยน`}
            onClick={(e) => p.onOpenCalendar(e.currentTarget.getBoundingClientRect())}
          >
            <Icon name="calendar" />
            {p.dateKnown ? formatDateShort(date) : <SkeletonText width={92} height={12} />}
            <Icon name="down" className="chev" />
          </button>
          <div className="segment" role="radiogroup" aria-label="กรองตามสถานะ">
            {statusButtons('seg')}
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={clearFilters}
            disabled={!hasFilter}
          >
            ล้างตัวกรอง
          </button>
        </div>

        <div className="table-scroll">
          <div
            className="table"
            role="table"
            aria-label="นัดหมาย เรียงตามเวลาเริ่ม"
            aria-busy={loading}
          >
            <div className="tr thead" role="row">
              <div
                className="th"
                role="columnheader"
                aria-sort={sortDesc ? 'descending' : 'ascending'}
              >
                <button
                  type="button"
                  className="th-sort"
                  onClick={() => setSortDesc((v) => !v)}
                  aria-label={`เรียงตามเวลา ${sortDesc ? 'จากช้าไปเร็ว' : 'จากเร็วไปช้า'} — กดเพื่อสลับ`}
                >
                  เวลา <Icon name="down" size={12} className={sortDesc ? 'flip' : undefined} />
                </button>
              </div>
              {TABLE_HEADS.map((h) => (
                <div className="th" role="columnheader" key={h}>
                  {h}
                </div>
              ))}
              <div className="th" role="columnheader">
                <span className="sr-only">ตัวเลือก</span>
              </div>
            </div>
            {loading && <SkeletonRows />}
            {failed && <ErrorState meta={errorMeta} onRetry={reload} />}
            {emptyNode}
            {ready &&
              rows.map((row) => (
                <AppointmentRow
                  key={row.appt.id}
                  row={row}
                  isNew={p.highlight === row.appt.id}
                  menuOpen={p.menuId === row.appt.id}
                  onStatus={p.onStatus}
                />
              ))}
          </div>
        </div>

        <footer className="table-footer">
          <span className="pre">
            {loading
              ? 'กำลังโหลดรายการนัด...'
              : `แสดง ${visible.length} จาก ${ofDay.length} นัด  ·  ${sortDesc ? 'เรียงจากเวลาช้าสุด' : 'เรียงตามเวลาเริ่ม'}`}
          </span>
          <span className="footer-status">
            <i className={`dot ${failed ? 'dot-error' : 'dot-accent'}`} />
            {loading
              ? 'กำลังซิงก์'
              : failed
                ? 'ขาดการเชื่อมต่อ'
                : `อัปเดตล่าสุด ${updatedAt ? bangkokTime(updatedAt) : '--:--'} น.`}
          </span>
        </footer>
      </section>

      {/* ================= MOBILE ================= */}
      <nav className="m-only week" aria-label="เลือกวันในสัปดาห์">
        {!p.dateKnown &&
          week.map((d) => (
            <span key={d} className="week-day week-day-skel" aria-hidden="true">
              <span className="wd">
                <SkeletonText width={14} height={9} />
              </span>
              <span className="d">
                <SkeletonText width={20} height={16} />
              </span>
              <span className="cal-dot" />
            </span>
          ))}
        {p.dateKnown &&
          week.map((d) => (
            <button
              key={d}
              type="button"
              className={`week-day${d === date ? ' is-selected' : ''}${busy.has(d) ? ' has-appt' : ''}${d < p.today ? ' is-past' : ''}`}
              aria-pressed={d === date}
              aria-label={`${formatDateLong(d)}${busy.has(d) ? ' มีนัด' : ''}`}
              onClick={() => setDate(d)}
            >
              <span className="wd">{weekdayShort(weekday(d))}</span>
              <span className="d">{Number(d.slice(8))}</span>
              <span className="cal-dot" />
            </button>
          ))}
      </nav>
      <div className="m-only filter-row">
        {searchBox('ค้นหาชื่อหรือเบอร์โทร')}
        <button
          type="button"
          className="filter-btn"
          aria-label="ตัวกรองวันที่และสถานะ"
          onClick={p.onOpenFilterSheet}
        >
          <Icon name="sliders" />
          {status !== 'all' && <i className="badge" />}
        </button>
      </div>
      <div className="m-only chips" role="radiogroup" aria-label="กรองตามสถานะ">
        {statusButtons('chip')}
      </div>
      <div className="m-only list-head">
        {loading ? (
          <span>กำลังโหลดรายการนัด...</span>
        ) : failed ? (
          <span>โหลดไม่สำเร็จ</span>
        ) : (
          <>
            <span>
              {visible.length > 0 ? `${visible.length} นัด · เรียงตามเวลา` : `${visible.length} นัด`}
            </span>
            {nextUp && (
              <span className="next">
                <i className="dot dot-accent" /> ถัดไป {bangkokTime(nextUp.start)}
              </span>
            )}
          </>
        )}
      </div>
      <div className="m-only cards">
        {loading && <SkeletonCards />}
        {failed && (
          <div className="m-panel">
            <ErrorState meta={errorMeta} onRetry={reload} />
          </div>
        )}
        {emptyNode && <div className="m-panel">{emptyNode}</div>}
        {ready &&
          rows.map((row) => (
            <AppointmentCard
              key={row.appt.id}
              row={row}
              isNew={p.highlight === row.appt.id}
              menuOpen={p.menuId === row.appt.id}
              onStatus={p.onStatus}
            />
          ))}
      </div>
    </>
  );
}
