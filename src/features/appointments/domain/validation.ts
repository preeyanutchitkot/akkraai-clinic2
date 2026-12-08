import { appointmentEnd, findOverlap } from './overlap';
import { CLINIC_CLOSE, CLINIC_OPEN, bangkokDate, bangkokTime, toMinutes, toStart } from './time';
import type { Appointment, AppointmentDraft, Doctor, Treatment } from './types';

export type DraftField = 'customerName' | 'phone' | 'treatmentId' | 'doctorId' | 'date' | 'time';
export type DraftErrors = Partial<Record<DraftField, string>>;

export interface ValidationContext {
  doctors: readonly Doctor[];
  treatments: readonly Treatment[];
  appointments: readonly Appointment[];
  now?: Date;
}

export const PHONE_PATTERN = /^0\d{9}$/;

export const MESSAGES = {
  customerName: 'กรอกชื่อลูกค้า',
  phone: 'เบอร์โทรต้องมี 10 หลัก และขึ้นต้นด้วย 0',
  treatmentId: 'เลือกทรีตเมนต์',
  doctorId: 'เลือกแพทย์',
  date: 'เลือกวันที่',
  time: 'เลือกเวลาเริ่ม',
  past: 'เลือกวันและเวลาที่ยังไม่ผ่านไป',
  beforeOpen: `คลินิกเปิด ${CLINIC_OPEN}–${CLINIC_CLOSE} เลือกเวลาเริ่มตั้งแต่ ${CLINIC_OPEN} เป็นต้นไป`,
  unknownConflict: 'ตรวจสอบเวลาของนัดเดิมไม่ได้ กรุณาโหลดข้อมูลล่าสุดก่อนจอง',
} as const;

/** เวลาเริ่มช้าสุดที่ยังจบทันเวลาปิด สำหรับทรีตเมนต์ที่ใช้เวลา durationMin */
export function latestStart(durationMin: number): string {
  const t = toMinutes(CLINIC_CLOSE) - durationMin;
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

/** หาเวลาว่างถัดไปของแพทย์ หลังจากนัดที่ชนกัน (ถ้าไม่มีในวันนั้นคืน undefined) */
export function nextFreeStart(
  candidate: { doctorId: string; date: string; time: string; treatmentId: string },
  ctx: ValidationContext,
): string | undefined {
  const treatment = ctx.treatments.find((t) => t.id === candidate.treatmentId);
  if (!treatment) return undefined;
  let start = toStart(candidate.date, candidate.time);
  for (let i = 0; i < 50; i += 1) {
    const conflict = findOverlap({ ...candidate, start }, ctx.appointments, ctx.treatments);
    if (!conflict) break;
    const end = appointmentEnd(conflict, ctx.treatments);
    if (!Number.isFinite(end)) return undefined;
    start = toStart(candidate.date, bangkokTime(end));
  }
  const time = bangkokTime(start);
  if (toMinutes(time) + treatment.durationMin > toMinutes(CLINIC_CLOSE)) return undefined;
  return time;
}

/**
 * ตรวจข้อมูลฟอร์มเพิ่มนัด คืนข้อความผิดพลาดรายช่อง (object ว่าง = ผ่าน)
 * ใช้ทั้งฝั่งหน้าจอ (แสดงใต้ช่อง) และฝั่ง mock API (กันข้อมูลผิดหลุดเข้าระบบ)
 */
export function validateDraft(draft: AppointmentDraft, ctx: ValidationContext): DraftErrors {
  const errors: DraftErrors = {};
  const now = ctx.now ?? new Date();

  if (!draft.customerName.trim()) errors.customerName = MESSAGES.customerName;
  if (!PHONE_PATTERN.test(draft.phone.replace(/[\s-]/g, ''))) errors.phone = MESSAGES.phone;

  const treatment = ctx.treatments.find((t) => t.id === draft.treatmentId);
  if (!treatment) errors.treatmentId = MESSAGES.treatmentId;
  const doctor = ctx.doctors.find((d) => d.id === draft.doctorId);
  if (!doctor) errors.doctorId = MESSAGES.doctorId;

  // วันที่ต้องมีอยู่จริง (เช่น 30 ก.พ. ไม่มีจริง): แปลงเป็นเวลาเที่ยงแล้วแปลงกลับต้องได้วันเดิม
  const noon = /^\d{4}-\d{2}-\d{2}$/.test(draft.date)
    ? Date.parse(toStart(draft.date, '12:00'))
    : Number.NaN;
  const validDate = Number.isFinite(noon) && bangkokDate(noon) === draft.date;
  const validTime = /^([01]\d|2[0-3]):[0-5]\d$/.test(draft.time);
  if (!validDate) errors.date = MESSAGES.date;
  if (!validTime) errors.time = MESSAGES.time;
  if (!validDate || !validTime) return errors;

  // 1) วันเวลาต้องไม่อยู่ในอดีต
  if (draft.date < bangkokDate(now)) {
    errors.date = MESSAGES.past;
    return errors;
  }
  const start = toStart(draft.date, draft.time);
  if (Date.parse(start) < now.getTime()) {
    errors.time = MESSAGES.past;
    return errors;
  }

  // 2) อยู่ในเวลาเปิดคลินิก 10:30–19:30 และต้องจบไม่เกิน 19:30
  if (toMinutes(draft.time) < toMinutes(CLINIC_OPEN)) {
    errors.time = MESSAGES.beforeOpen;
    return errors;
  }
  if (!treatment) return errors;
  const endMin = toMinutes(draft.time) + treatment.durationMin;
  if (endMin > toMinutes(CLINIC_CLOSE)) {
    const end = `${String(Math.floor(endMin / 60)).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;
    errors.time = `คลินิกเปิด ${CLINIC_OPEN}–${CLINIC_CLOSE} นัดนี้จะจบ ${end} เกินเวลาปิด เลือกเวลาเริ่มไม่เกิน ${latestStart(treatment.durationMin)}`;
    return errors;
  }

  // 3) แพทย์คนเดียวกันต้องไม่มีนัดทับ (ไม่นับนัดที่ยกเลิก)
  if (!doctor) return errors;
  const conflict = findOverlap({ ...draft, start }, ctx.appointments, ctx.treatments);
  if (conflict) {
    const conflictEnd = appointmentEnd(conflict, ctx.treatments);
    if (!Number.isFinite(conflictEnd) || !Number.isFinite(Date.parse(conflict.start))) {
      errors.time = MESSAGES.unknownConflict;
      return errors;
    }
    const from = bangkokTime(conflict.start);
    const to = bangkokTime(conflictEnd);
    const next = nextFreeStart(draft, ctx);
    errors.time =
      `${doctor.name} มีนัด ${from}–${to} อยู่แล้ว ช่วงเวลานี้ทับกัน ` +
      (next ? `ลองเลือก ${next} เป็นต้นไป` : 'ลองเลือกวันอื่นหรือแพทย์ท่านอื่น');
  }
  return errors;
}
