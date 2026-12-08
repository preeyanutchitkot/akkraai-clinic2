import { describe, expect, it } from 'vitest';
import { findOverlap, hasOverlap, rangesOverlap } from '@/features/appointments/domain/overlap';
import type { Appointment, Treatment } from '@/features/appointments/domain/types';

const treatments: Treatment[] = [
  { id: 't1', name: 'Botox', durationMin: 30 },
  { id: 't3', name: 'HIFU', durationMin: 60 },
  { id: 't5', name: 'Facial Treatment', durationMin: 90 },
];

const appt = (over: Partial<Appointment>): Appointment => ({
  id: 'x',
  customerName: 'ทดสอบ',
  phone: '0800000000',
  treatmentId: 't3',
  doctorId: 'd1',
  start: '2026-12-14T11:00:00+07:00',
  status: 'confirmed',
  note: '',
  ...over,
});

// นัดเดิม: พญ.สมมติ (d1) HIFU 11:00–12:00
const existing = [appt({ id: 'a2' })];
const at = (time: string, treatmentId = 't1', doctorId = 'd1') => ({
  doctorId,
  treatmentId,
  start: `2026-12-14T${time}:00+07:00`,
});

describe('findOverlap — ตรวจนัดเวลาทับกันของแพทย์คนเดียวกัน', () => {
  it('1) นัดที่เริ่มกลางนัดเดิม = ทับ', () => {
    expect(findOverlap(at('11:30'), existing, treatments)?.id).toBe('a2');
  });

  it('2) นัดที่คร่อมนัดเดิมทั้งช่วง = ทับ', () => {
    // Facial 90 นาที 10:45–12:15 ครอบ 11:00–12:00
    expect(hasOverlap(at('10:45', 't5'), existing, treatments)).toBe(true);
  });

  it('3) นัดที่จบตอนนัดเดิมเริ่มพอดี = ไม่ทับ (10:30–11:00 ต่อกับ 11:00)', () => {
    expect(hasOverlap(at('10:30'), existing, treatments)).toBe(false);
  });

  it('4) นัดที่เริ่มตอนนัดก่อนหน้าจบพอดี = ไม่ทับ (เริ่ม 12:00 หลังนัด 11:00–12:00)', () => {
    expect(hasOverlap(at('12:00'), existing, treatments)).toBe(false);
  });

  it('5) นัดที่ยกเลิกแล้ว ไม่นับเป็นทับ', () => {
    const cancelled = [appt({ id: 'a2', status: 'cancelled' })];
    expect(hasOverlap(at('11:30'), cancelled, treatments)).toBe(false);
  });

  it('6) แพทย์คนละคน เวลาเดียวกันได้ ไม่ทับ', () => {
    expect(hasOverlap(at('11:00', 't3', 'd2'), existing, treatments)).toBe(false);
  });

  it('7) ช่วงเวลาเดียวกันเป๊ะ = ทับ', () => {
    expect(hasOverlap(at('11:00', 't3'), existing, treatments)).toBe(true);
  });

  it('8) ยังทับกับนัดที่ไม่ยกเลิก แม้มีนัดยกเลิกอยู่ในช่วงเดียวกัน', () => {
    const list = [
      appt({ id: 'c', status: 'cancelled' }),
      appt({ id: 'live', start: '2026-12-14T11:15:00+07:00', treatmentId: 't1' }),
    ];
    expect(findOverlap(at('11:00', 't3'), list, treatments)?.id).toBe('live');
  });

  it('9) ไม่เทียบกับตัวเอง (ใช้ตอนแก้ไขนัดเดิม)', () => {
    expect(hasOverlap({ ...at('11:00', 't3'), id: 'a2' }, existing, treatments)).toBe(false);
  });

  it('10) ไม่รู้จักทรีตเมนต์ของนัดใหม่ → ถือว่าทับไว้ก่อน (กันจองซ้อน)', () => {
    expect(hasOverlap(at('15:00', 'nope'), existing, treatments)).toBe(true);
    expect(hasOverlap(at('15:00', 'nope', 'd2'), existing, treatments)).toBe(false);
  });
});

describe('rangesOverlap — ช่วงครึ่งเปิด [start, end)', () => {
  it.each([
    [0, 10, 10, 20, false],
    [10, 20, 0, 10, false],
    [0, 10, 9, 20, true],
    [0, 30, 10, 20, true],
  ])('[%i,%i) กับ [%i,%i) → %s', (a, b, c, d, expected) => {
    expect(rangesOverlap(a, b, c, d)).toBe(expected);
  });
});

describe('findOverlap — ข้อมูลไม่ครบ (กฎจากโปรเจกต์เดิม)', () => {
  it('นัดเดิมที่หาทรีตเมนต์ไม่เจอ ถือว่าไม่ว่างไว้ก่อน', () => {
    const broken = [appt({ id: 'b1', treatmentId: 'missing', start: '2026-12-14T15:00:00+07:00' })];
    expect(hasOverlap(at('10:30'), broken, treatments)).toBe(true);
  });
  it('นัดที่ "มาแล้ว" ยังนับว่าไม่ว่าง', () => {
    expect(hasOverlap(at('11:30'), [appt({ status: 'arrived' })], treatments)).toBe(true);
  });
  it('นัดคนละวันไม่นับว่าทับ', () => {
    expect(
      hasOverlap({ ...at('11:00'), start: '2026-12-15T11:00:00+07:00' }, existing, treatments),
    ).toBe(false);
  });
});
