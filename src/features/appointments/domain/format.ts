import { weekday } from './time';

const DAY_SHORT = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
const DAY_LONG = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
const MONTH_SHORT = [
  'ม.ค.',
  'ก.พ.',
  'มี.ค.',
  'เม.ย.',
  'พ.ค.',
  'มิ.ย.',
  'ก.ค.',
  'ส.ค.',
  'ก.ย.',
  'ต.ค.',
  'พ.ย.',
  'ธ.ค.',
];
const MONTH_LONG = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
];
const MONTH_EN = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

export const weekdayShort = (i: number) => DAY_SHORT[i];

function parts(date: string) {
  const [y, m, d] = date.split('-').map(Number);
  return { y, m, d, w: weekday(date) };
}

/** จ. 14 ธ.ค. 2569 */
export function formatDateShort(date: string): string {
  const { y, m, d, w } = parts(date);
  return `${DAY_SHORT[w]}. ${d} ${MONTH_SHORT[m - 1]} ${y + 543}`;
}

/** 14 ธ.ค. 69 (ช่องวันที่บนมือถือ) */
export function formatDateCompact(date: string): string {
  const { y, m, d } = parts(date);
  return `${d} ${MONTH_SHORT[m - 1]} ${String(y + 543).slice(-2)}`;
}

/** วันจันทร์ที่ 14 ธันวาคม */
export function formatDateLong(date: string): string {
  const { m, d, w } = parts(date);
  return `วัน${DAY_LONG[w]}ที่ ${d} ${MONTH_LONG[m - 1]}`;
}

/** 14.12.2026 */
export function formatDateDots(date: string): string {
  const { y, m, d } = parts(date);
  return `${String(d).padStart(2, '0')}.${String(m).padStart(2, '0')}.${y}`;
}

/** { th: 'ธันวาคม 2569', en: 'DEC 2026' } */
export function formatMonth(year: number, month: number) {
  return { th: `${MONTH_LONG[month - 1]} ${year + 543}`, en: `${MONTH_EN[month - 1]} ${year}` };
}

/** 0812345678 → 081-234-5678 */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length !== 10) return phone;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

/** ตัวอักษรแรกของชื่อแพทย์หลังคำนำหน้า (พญ./นพ.) ใช้เป็น avatar */
export function doctorInitial(name: string): string {
  return name
    .replace(/^(พญ\.|นพ\.|ทพ\.|ทพญ\.)\s*/, '')
    .trim()
    .charAt(0);
}
