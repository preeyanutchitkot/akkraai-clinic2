import { describe, expect, it } from 'vitest';
import { pickDefaultDate, SAMPLE_DAY } from '../default-date';
import * as seed from '../seed';

describe('pickDefaultDate', () => {
  it('ใช้ ?date= ก่อนถ้ารูปแบบถูก', () => {
    expect(pickDefaultDate(seed.appointments, '2026-12-08', '2026-12-20')).toBe('2026-12-20');
    expect(pickDefaultDate(seed.appointments, '2026-12-08', 'bad')).toBe(SAMPLE_DAY);
  });
  it('วันนี้มีนัด → ใช้วันนี้', () => {
    expect(pickDefaultDate(seed.appointments, '2026-12-09')).toBe('2026-12-09');
  });
  it('วันนี้ไม่มีนัด → ไปวันข้อมูลตัวอย่าง', () => {
    expect(pickDefaultDate(seed.appointments, '2026-12-08')).toBe(SAMPLE_DAY);
  });
  it('ไม่มีนัดข้างหน้าเลย → ใช้วันนี้', () => {
    expect(pickDefaultDate([], '2026-12-08')).toBe('2026-12-08');
  });
  it('เลยวันตัวอย่างไปแล้ว → วันถัดไปที่มีนัด', () => {
    expect(pickDefaultDate(seed.appointments, '2026-12-16')).toBe('2026-12-17');
  });
});
