import { bangkokDate } from './time';
import type { Appointment, Status } from './types';

export type StatusFilter = Status | 'all';

export interface Filters {
  date: string;
  query: string;
  status: StatusFilter;
}

const digits = (s: string) => s.replace(/\D/g, '');

/** ค้นหาด้วยชื่อ (ไม่สนตัวพิมพ์/ช่องว่างหัวท้าย) หรือเบอร์โทร (พิมพ์มีขีดหรือไม่มีก็ได้) */
export function matchesQuery(a: Appointment, query: string): boolean {
  const q = query.trim().toLocaleLowerCase('th');
  if (!q) return true;
  if (a.customerName.toLocaleLowerCase('th').includes(q)) return true;
  const qd = digits(q);
  return qd.length > 0 && digits(a.phone).includes(qd);
}

export const sortByStart = (list: readonly Appointment[]) =>
  [...list].sort(
    (a, b) => Date.parse(a.start) - Date.parse(b.start) || a.doctorId.localeCompare(b.doctorId),
  );

export function appointmentsOn(list: readonly Appointment[], date: string) {
  return sortByStart(list.filter((a) => bangkokDate(a.start) === date));
}

export function countByStatus(list: readonly Appointment[]): Record<StatusFilter, number> {
  const counts: Record<StatusFilter, number> = {
    all: list.length,
    pending: 0,
    confirmed: 0,
    arrived: 0,
    cancelled: 0,
  };
  for (const a of list) counts[a.status] += 1;
  return counts;
}

/** ผลลัพธ์ที่แสดงในรายการ: วันที่ → ค้นหา → สถานะ แล้วเรียงตามเวลาเริ่ม */
export function applyFilters(list: readonly Appointment[], f: Filters) {
  const ofDay = appointmentsOn(list, f.date);
  const searched = ofDay.filter((a) => matchesQuery(a, f.query));
  const visible = f.status === 'all' ? searched : searched.filter((a) => a.status === f.status);
  return { ofDay, searched, visible, counts: countByStatus(searched) };
}

/** วันที่มีนัด (ไม่นับนัดที่ยกเลิก) ใช้ทำจุดสีส้มในปฏิทิน */
export function busyDates(list: readonly Appointment[]): Set<string> {
  return new Set(list.filter((a) => a.status !== 'cancelled').map((a) => bangkokDate(a.start)));
}
