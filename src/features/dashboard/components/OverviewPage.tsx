'use client';
import { useMemo } from 'react';
import {
  appointmentsOn,
  countByStatus,
  type StatusFilter,
} from '@/features/appointments/domain/filters';
import { doctorInitial, formatDateLong, weekdayShort } from '@/features/appointments/domain/format';
import { bookedMinutes, CLINIC_MINUTES } from '@/features/appointments/domain/insights';
import { CLINIC_CLOSE, CLINIC_OPEN, shiftDate, weekday } from '@/features/appointments/domain/time';
import { Icon } from '@/components/ui/icons';
import { StatusIcon } from '@/features/appointments/components/StatusIcon';
import { DateSwitcher, PanelHead, MiniEmpty, ApptLine } from './shared';
import type { PageProps } from '../types';

export const OVERVIEW_CARDS: { key: StatusFilter; label: string; bar?: string }[] = [
  { key: 'all', label: 'นัดทั้งหมด' },
  { key: 'pending', label: 'รอยืนยัน', bar: 'var(--accent)' },
  { key: 'confirmed', label: 'ยืนยันแล้ว', bar: 'var(--ink)' },
  { key: 'arrived', label: 'มาแล้ว', bar: 'var(--muted)' },
  { key: 'cancelled', label: 'ยกเลิก', bar: 'var(--line)' },
];

export function OverviewPage(p: PageProps) {
  const { data, date } = p;
  const ofDay = useMemo(() => appointmentsOn(data.appointments, date), [data.appointments, date]);
  const counts = countByStatus(ofDay);
  const active = ofDay.filter((a) => a.status !== 'cancelled');
  const weekStart = shiftDate(date, -weekday(date));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = shiftDate(weekStart, i);
    return {
      d,
      n: appointmentsOn(data.appointments, d).filter((a) => a.status !== 'cancelled').length,
    };
  });
  const max = Math.max(1, ...week.map((w) => w.n));

  return (
    <>
      <div className="page-tools">
        <DateSwitcher date={date} setDate={p.setDate} openCalendar={p.openCalendar} />
        {date !== p.today && (
          <button type="button" className="btn btn-ghost" onClick={() => p.setDate(p.today)}>
            ไปวันนี้
          </button>
        )}
      </div>

      <section className="summary summary-wrap" aria-label="สรุปนัดของวัน">
        {OVERVIEW_CARDS.map((s, i) => (
          <button
            key={s.key}
            type="button"
            className={`summary-card${i === 0 ? ' is-dark' : ''}`}
            onClick={() => p.goAppointments({ date, status: s.key })}
            aria-label={`${s.label} ${counts[s.key]} นัด — ดูในตารางนัด`}
          >
            <span className="summary-head">
              <StatusIcon status={s.key} />
              <span className="summary-label">{s.label}</span>
            </span>
            <span className="summary-value">
              <span className="summary-count">{counts[s.key]}</span>
              <span className="summary-unit">นัด</span>
            </span>
            {s.bar && <span className="summary-bar" style={{ background: s.bar }} />}
          </button>
        ))}
      </section>

      <div className="grid-2">
        <section className="panel">
          <PanelHead
            title="คิวนัดของวัน"
            sub={`${active.length} นัดที่ยังไม่ยกเลิก · เรียงตามเวลา`}
            action={
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => p.goAppointments({ date })}
              >
                ดูตารางนัด <Icon name="arrow" size={14} />
              </button>
            }
          />
          <div className="panel-list">
            {active.length === 0 ? (
              <MiniEmpty
                text={`${formatDateLong(date)} ยังไม่มีนัด`}
                action={
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => p.openForm({ date })}
                  >
                    <Icon name="plus" /> เพิ่มนัด
                  </button>
                }
              />
            ) : (
              active.map((a) => {
                const row = p.toRow(a);
                return (
                  <ApptLine
                    key={a.id}
                    row={row}
                    onStatus={p.onStatus}
                    open={p.menuId === a.id}
                    onOpen={() => p.goAppointments({ date, highlight: a.id })}
                  />
                );
              })
            )}
          </div>
        </section>

        <div className="stack">
          <section className="panel">
            <PanelHead
              title="แพทย์วันนี้"
              sub={`เวลาที่มีนัด เทียบกับเวลาเปิด ${CLINIC_OPEN}–${CLINIC_CLOSE}`}
            />
            <div className="panel-list">
              {data.doctors.map((d) => {
                const mins = bookedMinutes(data.appointments, d.id, date, data.treatments);
                const n = active.filter((a) => a.doctorId === d.id).length;
                const pct = Math.round((mins / CLINIC_MINUTES) * 100);
                return (
                  <div className="util" key={d.id}>
                    <span className="avatar avatar-30">{doctorInitial(d.name)}</span>
                    <div className="util-body">
                      <div className="util-top">
                        <span className="al-name">{d.name}</span>
                        <span className="util-num">
                          {n} นัด · {pct}%
                        </span>
                      </div>
                      <span className="util-track">
                        <span className="util-fill" style={{ width: `${Math.min(100, pct)}%` }} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="panel">
            <PanelHead title="สัปดาห์นี้" sub="จำนวนนัดแต่ละวัน (ไม่นับนัดที่ยกเลิก) · กดเพื่อดูวันนั้น" />
            <div className="week-chart" role="list">
              {week.map((w) => (
                <button
                  key={w.d}
                  type="button"
                  role="listitem"
                  className={`wc-col${w.d === date ? ' is-selected' : ''}`}
                  onClick={() => p.setDate(w.d)}
                  aria-label={`${formatDateLong(w.d)} ${w.n} นัด`}
                >
                  <span className="wc-n">{w.n}</span>
                  <span className="wc-bar-wrap">
                    <span className="wc-bar" style={{ height: `${(w.n / max) * 100}%` }} />
                  </span>
                  <span className="wc-d">{weekdayShort(weekday(w.d))}</span>
                  <span className="wc-date">{Number(w.d.slice(8))}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

// ---------- ลูกค้า ----------
