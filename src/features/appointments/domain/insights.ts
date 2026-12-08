import { sortByStart } from './filters';
import { appointmentEnd } from './overlap';
import { bangkokDate, CLINIC_CLOSE, CLINIC_OPEN, toMinutes } from './time';
import type { Appointment, Treatment } from './types';

export interface CustomerSummary {
  phone: string;
  name: string;
  /** จำนวนนัดที่ไม่ถูกยกเลิก */
  visits: number;
  cancelled: number;
  last?: Appointment;
  next?: Appointment;
  /** นัดทั้งหมดของลูกค้าคนนี้ เรียงตามเวลา */
  history: Appointment[];
}

/** รวมนัดเป็นรายชื่อลูกค้า โดยใช้เบอร์โทรเป็นตัวระบุ (ชื่อใช้ตามนัดล่าสุด) */
export function summarizeCustomers(
  list: readonly Appointment[],
  now: number = Date.now(),
): CustomerSummary[] {
  const byPhone = new Map<string, Appointment[]>();
  for (const a of sortByStart(list)) {
    const arr = byPhone.get(a.phone) ?? [];
    arr.push(a);
    byPhone.set(a.phone, arr);
  }
  const out: CustomerSummary[] = [];
  for (const [phone, history] of byPhone) {
    const active = history.filter((a) => a.status !== 'cancelled');
    out.push({
      phone,
      name: history[history.length - 1].customerName,
      visits: active.length,
      cancelled: history.length - active.length,
      last: [...active].reverse().find((a) => Date.parse(a.start) < now),
      next: active.find((a) => Date.parse(a.start) >= now),
      history,
    });
  }
  // ลูกค้าที่มีนัดถัดไปเร็วสุดขึ้นก่อน ที่เหลือเรียงตามชื่อ
  return out.sort((a, b) => {
    if (a.next && b.next) return Date.parse(a.next.start) - Date.parse(b.next.start);
    if (a.next) return -1;
    if (b.next) return 1;
    return a.name.localeCompare(b.name, 'th');
  });
}

/** นาทีที่คลินิกเปิดทั้งวัน (10:30–19:30 = 540 นาที) */
export const CLINIC_MINUTES = toMinutes(CLINIC_CLOSE) - toMinutes(CLINIC_OPEN);

/** นาทีที่แพทย์มีนัดในวันนั้น (ไม่นับนัดที่ยกเลิก) */
export function bookedMinutes(
  list: readonly Appointment[],
  doctorId: string,
  date: string,
  treatments: readonly Treatment[],
): number {
  return list
    .filter(
      (a) => a.doctorId === doctorId && a.status !== 'cancelled' && bangkokDate(a.start) === date,
    )
    .reduce((sum, a) => sum + (appointmentEnd(a, treatments) - Date.parse(a.start)) / 60000, 0);
}

/** นัดที่ยังรอยืนยันและยังไม่ถึงเวลา เรียงจากใกล้สุด (ใช้ในกระดิ่งแจ้งเตือน) */
export function pendingUpcoming(
  list: readonly Appointment[],
  now: number = Date.now(),
): Appointment[] {
  return sortByStart(list.filter((a) => a.status === 'pending' && Date.parse(a.start) >= now));
}
