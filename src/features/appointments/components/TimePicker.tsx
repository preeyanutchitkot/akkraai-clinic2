'use client';
import { useEffect, useRef } from 'react';
import { CLINIC_CLOSE, CLINIC_OPEN, toMinutes } from '@/features/appointments/domain/time';
import type { TimeSlot } from '@/features/appointments/domain/time-slots';
import { Icon } from '@/components/ui/icons';

const GROUPS: { label: string; from: string; to: string }[] = [
  { label: 'เช้า', from: CLINIC_OPEN, to: '12:00' },
  { label: 'บ่าย', from: '12:00', to: '17:00' },
  { label: 'เย็น', from: '17:00', to: CLINIC_CLOSE },
];

function reason(slot: TimeSlot): string | null {
  if (slot.past) return 'เลยเวลาแล้ว';
  if (slot.conflict) return 'แพทย์ไม่ว่าง';
  if (slot.afterClose) return 'เกินเวลาปิด';
  return null;
}

interface Props {
  slots: TimeSlot[];
  value: string;
  /** เลือกทรีตเมนต์และแพทย์ครบแล้วหรือยัง (ยังไม่ครบ = ยังตรวจช่องว่างไม่ได้) */
  ready: boolean;
  onSelect: (time: string) => void;
  onClose: () => void;
  onNextDay: () => void;
}

/**
 * แผงเลือกเวลาเริ่มแบบปุ่ม แบ่งช่วงเช้า/บ่าย/เย็น แทน dropdown ยาว ๆ
 * ช่องที่ผ่านไปแล้วไม่แสดง ช่องที่แพทย์ไม่ว่างหรือทำไม่ทันก่อนปิดกดไม่ได้ และบอกเหตุผลไว้
 */
export function TimePicker({ slots, value, ready, onSelect, onClose, onNextDay }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || (t as HTMLElement).closest?.('#f-time')) return;
      onClose();
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('mousedown', onDown);
    const first = ref.current?.querySelector<HTMLButtonElement>(
      '.slot.is-selected, .slot:not(:disabled)',
    );
    first?.focus({ preventScroll: true });
    // แผงอยู่ในฟอร์มที่เลื่อนได้: เลื่อนให้เห็นทั้งแผง
    ref.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('mousedown', onDown);
    };
  }, [onClose]);

  const visible = slots.filter((s) => !s.past || s.value === value);
  const free = visible.filter((s) => !reason(s)).length;

  return (
    <div className="time-picker" ref={ref} role="dialog" aria-label="เลือกเวลาเริ่ม">
      <div className="tp-head">
        <span className="tp-title">เลือกเวลาเริ่ม</span>
        <span className="tp-sub">
          {ready ? `ว่าง ${free} ช่วง` : 'เลือกทรีตเมนต์และแพทย์ก่อน จะเห็นเวลาที่ว่าง'}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="tp-empty">
          <p>วันนี้เลยเวลาเริ่มนัดสุดท้ายแล้ว</p>
          <button type="button" className="btn btn-outline btn-sm" onClick={onNextDay}>
            ไปวันถัดไป <Icon name="right" size={14} />
          </button>
        </div>
      ) : (
        GROUPS.map((g) => {
          const list = visible.filter(
            (s) => toMinutes(s.value) >= toMinutes(g.from) && toMinutes(s.value) < toMinutes(g.to),
          );
          if (list.length === 0) return null;
          return (
            <div className="tp-group" key={g.label} role="group" aria-label={`ช่วง${g.label}`}>
              <p className="tp-label">{g.label}</p>
              <div className="tp-grid">
                {list.map((s) => {
                  const why = reason(s);
                  const selected = s.value === value;
                  return (
                    <button
                      key={s.value}
                      type="button"
                      className={`slot${selected ? ' is-selected' : ''}${s.conflict ? ' is-busy' : ''}${s.afterClose ? ' is-late' : ''}`}
                      disabled={Boolean(why) && !selected}
                      aria-pressed={selected}
                      aria-label={why ? `${s.value} ${why}` : s.value}
                      title={why ?? undefined}
                      onClick={() => onSelect(s.value)}
                    >
                      {s.value}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })
      )}

      {ready && visible.length > 0 && (
        <div className="tp-legend" aria-hidden="true">
          <span>
            <i className="lg lg-free" /> ว่าง
          </span>
          <span>
            <i className="lg lg-busy" /> แพทย์ไม่ว่าง
          </span>
          <span>
            <i className="lg lg-late" /> เกินเวลาปิด {CLINIC_CLOSE}
          </span>
        </div>
      )}
    </div>
  );
}
