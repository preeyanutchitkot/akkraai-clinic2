import { describe, expect, it } from 'vitest';
import * as seed from '@/features/appointments/domain/seed';
import { getTimeSlots } from '@/features/appointments/domain/time-slots';

const data = {
  doctors: seed.doctors,
  treatments: seed.treatments,
  appointments: seed.appointments,
};
const draft = { date: '2026-12-14', doctorId: 'd1', treatmentId: 't1' };
const before = Date.parse('2026-12-07T00:00:00+07:00');
const slot = (list: ReturnType<typeof getTimeSlots>, v: string) => list.find((s) => s.value === v)!;

describe('getTimeSlots', () => {
  it('ช่องที่ชนนัดเดิมถูกทำเครื่องหมาย แต่ช่องที่ต่อกันพอดียังว่าง', () => {
    const slots = getTimeSlots(draft, data, before);
    expect(slot(slots, '10:30').conflict).toBe(true); // มานี 10:30–11:00
    expect(slot(slots, '12:00').conflict).toBe(false); // ปิติจบ 12:00 พอดี
  });
  it('ช่องที่จบพอดี 19:30 ยังใช้ได้ ช่องถัดไปเกินเวลาปิด', () => {
    const slots = getTimeSlots(draft, data, before);
    expect(slot(slots, '19:00').afterClose).toBe(false);
    expect(slot(slots, '19:15').afterClose).toBe(true);
  });
  it('ใช้ระยะเวลาทรีตเมนต์ตัดช่องที่ทำไม่ทัน (Facial 90 นาที เริ่มได้ถึง 18:00)', () => {
    const slots = getTimeSlots({ ...draft, treatmentId: 't5', doctorId: 'd2' }, data, before);
    expect(slot(slots, '18:00').afterClose).toBe(false);
    expect(slot(slots, '18:15').afterClose).toBe(true);
  });
  it('ไม่นับนัดที่ยกเลิก', () => {
    expect(slot(getTimeSlots({ ...draft, doctorId: 'd2' }, data, before), '15:30').conflict).toBe(
      false,
    );
  });
  it('ช่องที่เลยเวลาแล้วถูกทำเครื่องหมายตามเวลาปัจจุบัน', () => {
    expect(
      slot(getTimeSlots(draft, data, Date.parse('2026-12-14T12:01:00+07:00')), '12:00').past,
    ).toBe(true);
  });
  it('ยังไม่เลือกแพทย์ → ยังไม่ตรวจนัดทับ', () => {
    expect(getTimeSlots({ ...draft, doctorId: '' }, data, before).some((s) => s.conflict)).toBe(
      false,
    );
  });
});
