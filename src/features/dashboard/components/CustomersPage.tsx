'use client';
import { useMemo, useState } from 'react';
import { matchesQuery } from '@/features/appointments/domain/filters';
import { formatDateCompact, formatPhone } from '@/features/appointments/domain/format';
import { summarizeCustomers } from '@/features/appointments/domain/insights';
import { bangkokDate, bangkokTime } from '@/features/appointments/domain/time';
import { type Appointment } from '@/features/appointments/domain/types';
import { Icon } from '@/components/ui/icons';
import { MiniEmpty } from './shared';
import type { PageProps } from '../types';

export function CustomersPage(p: PageProps) {
  const [query, setQuery] = useState('');
  const customers = useMemo(() => summarizeCustomers(p.data.appointments), [p.data.appointments]);
  const shown = customers.filter((c) => c.history.some((a) => matchesQuery(a, query)));
  const treatmentName = (id?: string) => p.data.treatments.find((t) => t.id === id)?.name ?? '';

  const goTo = (a?: Appointment, phone?: string) =>
    p.goAppointments({
      date: a ? bangkokDate(a.start) : undefined,
      query: phone,
      highlight: a?.id,
    });

  return (
    <section className="panel">
      <div className="toolbar">
        <label className={`search${query ? ' has-value' : ''}`}>
          <Icon name="search" />
          <span className="sr-only">ค้นหาลูกค้า</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาชื่อลูกค้า หรือเบอร์โทร"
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
        <span className="toolbar-note">ลูกค้าทั้งหมด {customers.length} คน · รวมจากประวัตินัด</span>
      </div>

      {shown.length === 0 ? (
        <MiniEmpty
          text={`ไม่พบลูกค้าที่ตรงกับ “${query.trim()}”`}
          action={
            <button type="button" className="btn btn-outline" onClick={() => setQuery('')}>
              ล้างการค้นหา
            </button>
          }
        />
      ) : (
        <div className="table-scroll">
          <div className="table table-customers" role="table" aria-label="รายชื่อลูกค้า">
            <div className="tr thead" role="row">
              {['ลูกค้า', 'เบอร์โทร', 'มาใช้บริการ', 'นัดล่าสุด', 'นัดถัดไป', ''].map((h, i) => (
                <div className="th" role="columnheader" key={i}>
                  {h || <span className="sr-only">ตัวเลือก</span>}
                </div>
              ))}
            </div>
            {shown.map((c) => (
              <div className="tr row" role="row" key={c.phone}>
                <div className="cell cell-row" role="cell">
                  <span className="avatar avatar-30">{c.name.trim().charAt(0)}</span>
                  <span className="t-name">{c.name}</span>
                </div>
                <div className="cell" role="cell">
                  <span className="t-phone">{formatPhone(c.phone)}</span>
                </div>
                <div className="cell" role="cell">
                  <span className="t-treat">{c.visits} ครั้ง</span>
                  {c.cancelled > 0 && <span className="t-sub">ยกเลิก {c.cancelled}</span>}
                </div>
                <div className="cell" role="cell">
                  {c.last ? (
                    <>
                      <span className="t-phone">
                        {formatDateCompact(bangkokDate(c.last.start))}
                      </span>
                      <span className="t-sub latin">{treatmentName(c.last.treatmentId)}</span>
                    </>
                  ) : (
                    <span className="t-sub">—</span>
                  )}
                </div>
                <div className="cell" role="cell">
                  {c.next ? (
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => goTo(c.next, c.phone)}
                    >
                      {formatDateCompact(bangkokDate(c.next.start))} · {bangkokTime(c.next.start)}
                    </button>
                  ) : (
                    <span className="t-sub">ยังไม่มีนัด</span>
                  )}
                  {c.next && (
                    <span className="t-sub latin">{treatmentName(c.next.treatmentId)}</span>
                  )}
                </div>
                <div className="cell cell-row cell-actions" role="cell">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() =>
                      goTo(c.next ?? c.last ?? c.history[c.history.length - 1], c.phone)
                    }
                  >
                    ดูนัด
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => p.openForm({ customerName: c.name, phone: c.phone })}
                    aria-label={`เพิ่มนัดให้ ${c.name}`}
                  >
                    <Icon name="plus" className="icon-accent" size={14} />
                    นัดใหม่
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

// ---------- แพทย์ ----------
