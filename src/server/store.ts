import * as seed from '@/features/appointments/domain/seed';
import type { Appointment } from '@/features/appointments/domain/types';

// mock database เก็บในหน่วยความจำของ Next.js server
// ผูกไว้กับ globalThis เพื่อไม่ให้ข้อมูลหายตอน hot reload ระหว่าง dev (รีสตาร์ตเซิร์ฟเวอร์ = กลับเป็นข้อมูลตั้งต้น)
interface Db {
  appointments: Appointment[];
  seq: number;
}
const g = globalThis as typeof globalThis & { __clinicDb?: Db };

export function db(): Db {
  g.__clinicDb ??= {
    appointments: structuredClone(seed.appointments),
    seq: seed.appointments.length,
  };
  return g.__clinicDb;
}

export function resetDb() {
  g.__clinicDb = undefined;
}

export const doctors = seed.doctors;
export const treatments = seed.treatments;
