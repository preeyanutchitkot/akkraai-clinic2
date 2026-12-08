import { describe, expect, it } from 'vitest';
import { appointments, treatments } from '@/features/appointments/domain/seed';
import {
  bookedMinutes,
  CLINIC_MINUTES,
  pendingUpcoming,
  summarizeCustomers,
} from '@/features/appointments/domain/insights';

const NOW = Date.parse('2026-12-14T12:00:00+07:00');

describe('summarizeCustomers', () => {
  it('รวมนัดตามเบอร์โทร และแยกนัดที่ผ่านแล้วกับนัดถัดไป', () => {
    const list = [
      ...appointments,
      {
        ...appointments[0],
        id: 'x1',
        start: '2026-12-20T12:00:00+07:00',
        status: 'pending' as const,
      },
    ];
    const manee = summarizeCustomers(list, NOW).find((c) => c.phone === '0812345678')!;
    expect(manee.visits).toBe(2);
    expect(manee.last?.id).toBe('a1');
    expect(manee.next?.id).toBe('x1');
  });

  it('นัดที่ยกเลิกไม่นับเป็นการมาใช้บริการ', () => {
    const weera = summarizeCustomers(appointments, NOW).find((c) => c.phone === '0823334444')!;
    expect(weera.visits).toBe(0);
    expect(weera.cancelled).toBe(1);
    expect(weera.next).toBeUndefined();
  });

  it('ลูกค้าที่มีนัดถัดไปเร็วสุดอยู่บนสุด', () => {
    const list = summarizeCustomers(appointments, NOW);
    expect(list[0].next?.id).toBe('a3'); // 13:00 วันที่ 14
  });
});

describe('bookedMinutes / pendingUpcoming', () => {
  it('รวมเวลานัดของแพทย์ในวันนั้น ไม่นับนัดที่ยกเลิก', () => {
    // d2 วันที่ 14: Botox 30 + Filler 45 (Facial 90 ถูกยกเลิก)
    expect(bookedMinutes(appointments, 'd2', '2026-12-14', treatments)).toBe(75);
    expect(CLINIC_MINUTES).toBe(540);
  });

  it('แจ้งเตือนเฉพาะนัดรอยืนยันที่ยังไม่ถึงเวลา', () => {
    const ids = pendingUpcoming(appointments, NOW).map((a) => a.id);
    expect(ids).toEqual(['a7', 'a5', 'a9']);
  });
});
