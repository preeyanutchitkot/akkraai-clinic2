import { appointmentsOn } from '@/features/appointments/domain/filters';
import { doctorInitial, formatDateLong } from '@/features/appointments/domain/format';
import { bookedMinutes, CLINIC_MINUTES } from '@/features/appointments/domain/insights';
import { Icon } from '@/components/ui/icons';
import { DateSwitcher, MiniEmpty, ApptLine } from './shared';
import type { PageProps } from '../types';

export function DoctorsPage(p: PageProps) {
  const { data, date } = p;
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
      <div className="grid-2">
        {data.doctors.map((d) => {
          const list = appointmentsOn(data.appointments, date).filter((a) => a.doctorId === d.id);
          const active = list.filter((a) => a.status !== 'cancelled');
          const mins = bookedMinutes(data.appointments, d.id, date, data.treatments);
          const free = CLINIC_MINUTES - mins;
          return (
            <section className="panel" key={d.id}>
              <div className="doctor-head">
                <span className="avatar avatar-44">{doctorInitial(d.name)}</span>
                <div>
                  <h2 className="panel-title">{d.name}</h2>
                  <p className="panel-sub">
                    {active.length} นัด · ว่างอีก {Math.floor(free / 60)} ชม.{' '}
                    {free % 60 ? `${free % 60} นาที` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => p.openForm({ doctorId: d.id, date })}
                >
                  <Icon name="plus" className="icon-accent" size={14} />
                  เพิ่มนัด
                </button>
              </div>
              <span className="util-track lg">
                <span
                  className="util-fill"
                  style={{ width: `${Math.min(100, (mins / CLINIC_MINUTES) * 100)}%` }}
                />
              </span>
              <div className="panel-list">
                {list.length === 0 ? (
                  <MiniEmpty text={`ไม่มีนัดใน${formatDateLong(date)}`} />
                ) : (
                  list.map((a) => (
                    <ApptLine
                      key={a.id}
                      row={p.toRow(a)}
                      onStatus={p.onStatus}
                      open={p.menuId === a.id}
                      onOpen={() => p.goAppointments({ date, highlight: a.id })}
                      hideDoctor
                    />
                  ))
                )}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}

// ---------- ทรีตเมนต์ ----------
