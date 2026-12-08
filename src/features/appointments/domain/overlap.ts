import type { Appointment, Treatment } from './types';

/**
 * ช่วงเวลาแบบครึ่งเปิด [start, end) — นัดที่เริ่มตรงกับเวลาที่อีกนัดจบพอดี "ไม่นับว่าทับ"
 * เพราะ start < otherEnd จะเป็น false เมื่อ start === otherEnd
 */
export function rangesOverlap(aStart: number, aEnd: number, bStart: number, bEnd: number): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function appointmentEnd(
  appointment: Pick<Appointment, 'start' | 'treatmentId'>,
  treatments: readonly Treatment[],
): number {
  const treatment = treatments.find((t) => t.id === appointment.treatmentId);
  if (!treatment) return Number.NaN;
  return Date.parse(appointment.start) + treatment.durationMin * 60_000;
}

export interface OverlapCandidate {
  doctorId: string;
  start: string;
  treatmentId: string;
  /** ไม่ต้องเทียบกับตัวเอง (กรณีแก้ไขนัดเดิม) */
  id?: string;
}

/**
 * หานัดของแพทย์คนเดียวกันที่เวลาทับกับนัดที่จะสร้าง
 * - ไม่นับนัดที่สถานะ "cancelled"
 * - ไม่นับนัดของแพทย์คนอื่น
 * - นัดที่ต่อกันพอดี (จบ 11:00 / เริ่ม 11:00) ไม่นับว่าทับ
 * - ถ้าคำนวณช่วงเวลาไม่ได้ (เช่น หาทรีตเมนต์ไม่เจอ หรือเวลาเสีย) ให้ถือว่าทับไว้ก่อน
 *   ดีกว่าปล่อยให้จองซ้อนได้ (กฎเดียวกับโปรเจกต์ akkraai-clinic เดิม)
 */
export function findOverlap(
  candidate: OverlapCandidate,
  appointments: readonly Appointment[],
  treatments: readonly Treatment[],
): Appointment | undefined {
  const start = Date.parse(candidate.start);
  const end = appointmentEnd(candidate, treatments);
  return appointments.find((a) => {
    if (a.id === candidate.id || a.status === 'cancelled' || a.doctorId !== candidate.doctorId)
      return false;
    const aStart = Date.parse(a.start);
    const aEnd = appointmentEnd(a, treatments);
    if (![start, end, aStart, aEnd].every(Number.isFinite)) return true;
    return rangesOverlap(start, end, aStart, aEnd);
  });
}

export function hasOverlap(
  candidate: OverlapCandidate,
  appointments: readonly Appointment[],
  treatments: readonly Treatment[],
): boolean {
  return findOverlap(candidate, appointments, treatments) !== undefined;
}
