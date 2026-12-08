import type { Status } from './types';

// ลำดับสถานะ (ปรับตามกฎของโปรเจกต์ akkraai-clinic เดิม)
//   รอยืนยัน → ยืนยันแล้ว → มาแล้ว   ทีละขั้น ข้ามขั้นไม่ได้ ย้อนกลับไม่ได้
//   ยกเลิกได้เฉพาะตอนที่ลูกค้ายังไม่มา (รอยืนยัน/ยืนยันแล้ว) และต้องผ่านหน้าต่างยืนยันก่อน
//   "มาแล้ว" กับ "ยกเลิก" เป็นสถานะสุดท้าย
export const STATUS_TRANSITIONS: Record<Status, readonly Status[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['arrived', 'cancelled'],
  arrived: [],
  cancelled: [],
};

export const canTransition = (from: Status, to: Status): boolean =>
  STATUS_TRANSITIONS[from].includes(to);

/** เปลี่ยนสถานะต่อได้อีกไหม (ใช้ตัดสินว่าป้ายสถานะกดได้หรือไม่) */
export const isFinalStatus = (status: Status): boolean => STATUS_TRANSITIONS[status].length === 0;

export const needsConfirmation = (to: Status) => to === 'cancelled';
