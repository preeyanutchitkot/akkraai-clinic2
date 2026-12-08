export type Status = 'pending' | 'confirmed' | 'arrived' | 'cancelled';

export interface Doctor {
  id: string;
  name: string;
}

export interface Treatment {
  id: string;
  name: string;
  durationMin: number;
}

export interface Appointment {
  id: string;
  customerName: string;
  phone: string;
  treatmentId: string;
  doctorId: string;
  /** ISO 8601 พร้อม offset เวลาไทย เช่น 2026-12-14T10:30:00+07:00 */
  start: string;
  status: Status;
  note: string;
}

/** ข้อมูลที่ฟอร์มส่งไปสร้างนัดใหม่ (แยกวันที่กับเวลาตามช่องในฟอร์ม) */
export interface AppointmentDraft {
  customerName: string;
  phone: string;
  treatmentId: string;
  doctorId: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
  note: string;
}

export const STATUSES: readonly Status[] = ['pending', 'confirmed', 'arrived', 'cancelled'];

export const STATUS_LABEL: Record<Status, string> = {
  pending: 'รอยืนยัน',
  confirmed: 'ยืนยันแล้ว',
  arrived: 'มาแล้ว',
  cancelled: 'ยกเลิก',
};

export const STATUS_HINT: Record<Exclude<Status, 'cancelled'>, string> = {
  pending: 'รอลูกค้ายืนยัน',
  confirmed: 'ลูกค้ายืนยันว่าจะมา',
  arrived: 'ลูกค้ามาถึงคลินิก',
};

export function isStatus(value: unknown): value is Status {
  return typeof value === 'string' && (STATUSES as readonly string[]).includes(value);
}
