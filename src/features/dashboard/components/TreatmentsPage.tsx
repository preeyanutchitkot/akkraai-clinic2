import { formatDateCompact } from '@/features/appointments/domain/format';
import { appointmentEnd } from '@/features/appointments/domain/overlap';
import { bangkokDate, bangkokTime } from '@/features/appointments/domain/time';
import { latestStart } from '@/features/appointments/domain/validation';
import { Icon } from '@/components/ui/icons';
import type { PageProps } from '../types';

export function TreatmentsPage(p: PageProps) {
  const now = p.now;
  return (
    <div className="grid-3">
      {p.data.treatments.map((t) => {
        const list = p.data.appointments.filter(
          (a) => a.treatmentId === t.id && a.status !== 'cancelled',
        );
        const upcoming = list.filter((a) => Date.parse(a.start) >= now);
        const next = upcoming.sort((a, b) => Date.parse(a.start) - Date.parse(b.start))[0];
        return (
          <section className="panel treat-card" key={t.id}>
            <div className="treat-top">
              <span className="state-icon is-accent sm">
                <Icon name="syringe" size={18} />
              </span>
              <span className="treat-dur num">{t.durationMin} นาที</span>
            </div>
            <h2 className="treat-name latin">{t.name}</h2>
            <dl className="treat-stats">
              <div>
                <dt>นัดทั้งหมด</dt>
                <dd className="num">{list.length}</dd>
              </div>
              <div>
                <dt>นัดที่จะถึง</dt>
                <dd className="num">{upcoming.length}</dd>
              </div>
              <div>
                <dt>เริ่มได้ถึง</dt>
                <dd className="num">{latestStart(t.durationMin)}</dd>
              </div>
            </dl>
            <p className="treat-next">
              {next ? (
                <button
                  type="button"
                  className="link-btn"
                  onClick={() =>
                    p.goAppointments({ date: bangkokDate(next.start), highlight: next.id })
                  }
                >
                  นัดถัดไป {formatDateCompact(bangkokDate(next.start))} · {bangkokTime(next.start)}–
                  {bangkokTime(appointmentEnd(next, p.data.treatments))}
                </button>
              ) : (
                'ยังไม่มีนัดที่จะถึง'
              )}
            </p>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => p.openForm({ treatmentId: t.id })}
            >
              <Icon name="plus" /> จองทรีตเมนต์นี้
            </button>
          </section>
        );
      })}
    </div>
  );
}

// ---------- ตั้งค่า ----------
