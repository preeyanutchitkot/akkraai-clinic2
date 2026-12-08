import { hasOverlap } from './overlap';
import { CLINIC_CLOSE, CLINIC_OPEN, fromMinutes, toMinutes, toStart } from './time';
import type { Appointment, AppointmentDraft, Doctor, Treatment } from './types';

// ระยะห่างของเวลาเริ่ม: 15 นาทีหารลงตัวกับทรีตเมนต์ 30/45/60/90 นาที
export const SLOT_STEP_MINUTES = 15;

export interface TimeSlot {
  value: string; // 'HH:mm'
  /** เลยเวลามาแล้ว (กรณีวันนี้) */
  past: boolean;
  /** แพทย์มีนัดทับช่วงนี้ */
  conflict: boolean;
  /** ทำไม่ทันก่อนปิดคลินิก */
  afterClose: boolean;
}

interface SlotData {
  doctors: readonly Doctor[];
  treatments: readonly Treatment[];
  appointments: readonly Appointment[];
}

/**
 * ตัวเลือกเวลาเริ่มของวันนั้น ตั้งแต่เปิดคลินิกทุก 15 นาที พร้อมบอกว่าช่องไหนผ่านไปแล้ว/แพทย์ไม่ว่าง/เกินเวลาปิด
 * (ปรับจาก getTimeSlots ของโปรเจกต์ akkraai-clinic เดิม)
 * - ถ้ายังไม่ได้เลือกทรีตเมนต์หรือแพทย์ จะยังไม่ตรวจนัดทับ/เวลาปิด (conflict/afterClose = false)
 */
export function getTimeSlots(
  draft: Pick<AppointmentDraft, 'date' | 'doctorId' | 'treatmentId'>,
  data: SlotData,
  now: number,
): TimeSlot[] {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)) return [];
  const duration = data.treatments.find((t) => t.id === draft.treatmentId)?.durationMin;
  const hasDoctor = data.doctors.some((d) => d.id === draft.doctorId);
  const slots: TimeSlot[] = [];
  for (let m = toMinutes(CLINIC_OPEN); m < toMinutes(CLINIC_CLOSE); m += SLOT_STEP_MINUTES) {
    const value = fromMinutes(m);
    const start = toStart(draft.date, value);
    slots.push({
      value,
      past: Date.parse(start) < now,
      afterClose: duration !== undefined && m + duration > toMinutes(CLINIC_CLOSE),
      conflict:
        duration !== undefined &&
        hasDoctor &&
        hasOverlap(
          { doctorId: draft.doctorId, treatmentId: draft.treatmentId, start },
          data.appointments,
          data.treatments,
        ),
    });
  }
  return slots;
}
