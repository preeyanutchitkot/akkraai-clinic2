import { describe, expect, it } from 'vitest';
import { applyFilters, busyDates, matchesQuery } from '@/features/appointments/domain/filters';
import {
  formatDateLong,
  formatDateShort,
  formatPhone,
} from '@/features/appointments/domain/format';
import * as seed from '@/features/appointments/domain/seed';
import { canTransition, isFinalStatus } from '@/features/appointments/domain/status';
import { bangkokParts, startTimeOptions, toStart } from '@/features/appointments/domain/time';

describe('status flow', () => {
  it('เดินหน้าทีละขั้น: รอยืนยัน → ยืนยันแล้ว → มาแล้ว', () => {
    expect(canTransition('pending', 'confirmed')).toBe(true);
    expect(canTransition('confirmed', 'arrived')).toBe(true);
  });
  it('ข้ามขั้นหรือย้อนกลับไม่ได้', () => {
    expect(canTransition('pending', 'arrived')).toBe(false);
    expect(canTransition('arrived', 'pending')).toBe(false);
    expect(canTransition('confirmed', 'pending')).toBe(false);
  });
  it('ยกเลิกได้เฉพาะก่อนลูกค้ามา', () => {
    expect(canTransition('pending', 'cancelled')).toBe(true);
    expect(canTransition('confirmed', 'cancelled')).toBe(true);
    expect(canTransition('arrived', 'cancelled')).toBe(false);
  });
  it('"มาแล้ว" และ "ยกเลิก" เป็นสถานะสุดท้าย', () => {
    expect(isFinalStatus('arrived')).toBe(true);
    expect(isFinalStatus('cancelled')).toBe(true);
    expect(isFinalStatus('pending')).toBe(false);
    expect(canTransition('cancelled', 'pending')).toBe(false);
    expect(canTransition('cancelled', 'cancelled')).toBe(false);
  });
});

describe('filters', () => {
  const day = '2026-12-14';
  it('เรียงตามเวลาเริ่ม และกรองตามวัน', () => {
    const { visible } = applyFilters(seed.appointments, { date: day, query: '', status: 'all' });
    expect(visible.map((a) => a.customerName)).toEqual([
      'มานี มีสุข',
      'กานดา แสงทอง',
      'ปิติ ยิ้มแย้ม',
      'ชูใจ ใฝ่ดี',
      'วีระ กล้าหาญ',
      'อรุณ ศรีสว่าง',
    ]);
  });
  it('ค้นหาด้วยชื่อหรือเบอร์ (มีขีดก็ได้)', () => {
    const a = seed.appointments[0];
    expect(matchesQuery(a, 'มานี')).toBe(true);
    expect(matchesQuery(a, '081-234')).toBe(true);
    expect(matchesQuery(a, 'ปิติ')).toBe(false);
  });
  it('กรองสถานะ + นับจำนวน', () => {
    const r = applyFilters(seed.appointments, { date: day, query: '', status: 'pending' });
    expect(r.visible).toHaveLength(2);
    expect(r.counts).toMatchObject({ all: 6, pending: 2, confirmed: 2, arrived: 1, cancelled: 1 });
  });
  it('วันที่มีนัด ไม่นับนัดยกเลิก', () => {
    const only = busyDates([{ ...seed.appointments[3] }]);
    expect(only.size).toBe(0);
  });
});

describe('time & format', () => {
  it('แปลงเวลาไทยได้ถูกโดยไม่ขึ้นกับ timezone ของเครื่อง', () => {
    expect(bangkokParts('2026-12-14T03:30:00Z')).toEqual({ date: '2026-12-14', time: '10:30' });
    expect(toStart('2026-12-14', '10:30')).toBe('2026-12-14T10:30:00+07:00');
  });
  it('ตัวเลือกเวลาเริ่ม 10:30–19:15 ทุก 15 นาที', () => {
    const opts = startTimeOptions();
    expect(opts[0]).toBe('10:30');
    expect(opts.at(-1)).toBe('19:15');
  });
  it('รูปแบบวันที่/เบอร์ ตามดีไซน์', () => {
    expect(formatDateShort('2026-12-14')).toBe('จ. 14 ธ.ค. 2569');
    expect(formatDateLong('2026-12-14')).toBe('วันจันทร์ที่ 14 ธันวาคม');
    expect(formatPhone('0812345678')).toBe('081-234-5678');
  });
});
