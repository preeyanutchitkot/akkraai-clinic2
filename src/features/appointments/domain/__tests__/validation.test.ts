import { describe, expect, it } from 'vitest';
import * as seed from '@/features/appointments/domain/seed';
import type { AppointmentDraft } from '@/features/appointments/domain/types';
import { latestStart, MESSAGES, validateDraft } from '@/features/appointments/domain/validation';

// ตรึงเวลา "ตอนนี้" = 8 ธ.ค. 2569 09:00 น. เวลาไทย
const now = new Date('2026-12-08T09:00:00+07:00');
const ctx = {
  doctors: seed.doctors,
  treatments: seed.treatments,
  appointments: seed.appointments,
  now,
};

const draft = (over: Partial<AppointmentDraft> = {}): AppointmentDraft => ({
  customerName: 'สมใจ รักสวย',
  phone: '0812345600',
  treatmentId: 't3',
  doctorId: 'd1',
  date: '2026-12-14',
  time: '12:00',
  note: '',
  ...over,
});

describe('validateDraft', () => {
  it('ข้อมูลถูกต้องทั้งหมด → ไม่มี error', () => {
    expect(validateDraft(draft(), ctx)).toEqual({});
  });

  it('ช่องบังคับว่าง → แจ้งทุกช่อง', () => {
    const e = validateDraft(
      draft({ customerName: '  ', phone: '', treatmentId: '', doctorId: '', time: '' }),
      ctx,
    );
    expect(Object.keys(e).sort()).toEqual([
      'customerName',
      'doctorId',
      'phone',
      'time',
      'treatmentId',
    ]);
  });

  it.each(['08123456', '1812345678', '08123456789', '08a2345678'])('เบอร์ %s ไม่ผ่าน', (phone) => {
    expect(validateDraft(draft({ phone }), ctx).phone).toBe(MESSAGES.phone);
  });

  it('เบอร์มีขีดก็ยอมรับ (081-234-5600)', () => {
    expect(validateDraft(draft({ phone: '081-234-5600' }), ctx).phone).toBeUndefined();
  });

  it('วันที่ในอดีต', () => {
    expect(validateDraft(draft({ date: '2026-12-07' }), ctx).date).toBe(MESSAGES.past);
  });

  it('วันนี้แต่เวลาผ่านไปแล้ว', () => {
    const e = validateDraft(draft({ date: '2026-12-08', time: '10:30' }), {
      ...ctx,
      now: new Date('2026-12-08T11:00:00+07:00'),
    });
    expect(e.time).toBe(MESSAGES.past);
  });

  it('เริ่มก่อนคลินิกเปิด 10:30', () => {
    expect(validateDraft(draft({ time: '10:15' }), ctx).time).toBe(MESSAGES.beforeOpen);
  });

  it('จบเกิน 19:30 → บอกเวลาจบและเวลาเริ่มช้าสุด', () => {
    const e = validateDraft(draft({ treatmentId: 't5', doctorId: 'd2', time: '18:45' }), ctx);
    expect(e.time).toContain('20:15');
    expect(e.time).toContain('18:00');
  });

  it('จบ 19:30 พอดี ยังผ่าน', () => {
    expect(validateDraft(draft({ treatmentId: 't5', doctorId: 'd2', time: '18:00' }), ctx)).toEqual(
      {},
    );
  });

  it('นัดทับ → บอกช่วงที่ชนและเวลาว่างถัดไป', () => {
    const e = validateDraft(draft({ time: '11:30' }), ctx);
    expect(e.time).toBe('พญ.สมมติ ใจดี มีนัด 11:00–12:00 อยู่แล้ว ช่วงเวลานี้ทับกัน ลองเลือก 12:00 เป็นต้นไป');
  });

  it('ทับนัดที่ยกเลิกแล้ว (วีระ 15:30–17:00 ของ นพ.ตัวอย่าง) → บันทึกได้', () => {
    expect(validateDraft(draft({ doctorId: 'd2', treatmentId: 't3', time: '15:30' }), ctx)).toEqual(
      {},
    );
  });

  it('latestStart', () => {
    expect(latestStart(90)).toBe('18:00');
    expect(latestStart(30)).toBe('19:00');
  });
});

describe('validateDraft — กฎเพิ่มจากโปรเจกต์เดิม', () => {
  const ctx2 = {
    doctors: seed.doctors,
    treatments: seed.treatments,
    appointments: seed.appointments,
    now: new Date('2026-12-08T09:00:00+07:00'),
  };
  const base = {
    customerName: 'ทดสอบ',
    phone: '0812345600',
    treatmentId: 't1',
    doctorId: 'd1',
    date: '2026-12-14',
    time: '12:00',
    note: '',
  };
  it('วันที่ที่ไม่มีอยู่จริง (30 ก.พ.) ไม่ผ่าน', () => {
    expect(validateDraft({ ...base, date: '2027-02-30' }, ctx2).date).toBeTruthy();
  });
  it('แพทย์/ทรีตเมนต์ที่ไม่มีในระบบไม่ผ่าน', () => {
    const e = validateDraft({ ...base, doctorId: 'x', treatmentId: 'y' }, ctx2);
    expect(e.doctorId).toBeTruthy();
    expect(e.treatmentId).toBeTruthy();
  });
  it('นัดเดิมข้อมูลเสีย → แจ้งให้โหลดข้อมูลใหม่ แทนการ error', () => {
    const broken = [
      ...seed.appointments,
      {
        ...seed.appointments[0],
        id: 'zz',
        treatmentId: 'missing',
        start: '2026-12-14T18:00:00+07:00',
      },
    ];
    expect(validateDraft(base, { ...ctx2, appointments: broken }).time).toBe(
      MESSAGES.unknownConflict,
    );
  });
  it('จบพอดี 19:30 ผ่าน', () => {
    expect(validateDraft({ ...base, time: '19:00' }, ctx2)).toEqual({});
  });
});
