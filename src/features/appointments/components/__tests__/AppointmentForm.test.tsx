// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as seed from '@/features/appointments/domain/seed';
import { AppointmentForm } from '@/features/appointments/components/AppointmentForm';

async function pickTime(user: ReturnType<typeof userEvent.setup>, time: string) {
  await user.click(document.getElementById('f-time')!);
  await user.click(screen.getByRole('button', { name: new RegExp(`^${time}`) }));
}

function setup(onSubmit = vi.fn().mockResolvedValue(undefined)) {
  render(
    <AppointmentForm
      doctors={seed.doctors}
      treatments={seed.treatments}
      appointments={seed.appointments}
      initialDate="2026-12-14"
      today="2026-12-08"
      busyDates={new Set()}
      mobile={false}
      onSubmit={onSubmit}
      onClose={() => {}}
    />,
  );
  return { onSubmit, user: userEvent.setup() };
}

describe('AppointmentForm', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-08T09:00:00+07:00'));
  });
  afterEach(() => vi.useRealTimers());

  it('กดบันทึกตอนฟอร์มว่าง → ขึ้นสรุปข้อผิดพลาดและไม่ส่งข้อมูล', async () => {
    const { user, onSubmit } = setup();
    await user.click(screen.getByRole('button', { name: /บันทึกนัด/ }));
    expect(screen.getByText('ยังบันทึกไม่ได้')).toBeTruthy();
    expect(screen.getByText('กรอกชื่อลูกค้า')).toBeTruthy();
    expect(screen.getByText('เบอร์โทรต้องมี 10 หลัก และขึ้นต้นด้วย 0')).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('เลือกทรีตเมนต์+เวลา → คำนวณเวลาสิ้นสุดอัตโนมัติ', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('radio', { name: /HIFU/ }));
    await pickTime(user, '12:00');
    expect(screen.getAllByText('13:00').length).toBeGreaterThan(0);
    expect(screen.getByText('HIFU · 60 นาที')).toBeTruthy();
  });

  it('แพทย์มีนัดทับ → แสดงข้อความใต้ช่องเวลา', async () => {
    const { user, onSubmit } = setup();
    await user.type(screen.getByLabelText(/ชื่อลูกค้า/), 'สมใจ รักสวย');
    await user.type(screen.getByLabelText(/เบอร์โทร/), '0812345600');
    await user.click(screen.getByRole('radio', { name: /HIFU/ }));
    // เลือกเวลาก่อนเลือกแพทย์ แล้วค่อยเลือกแพทย์ที่ไม่ว่างช่วงนั้น
    await pickTime(user, '11:30');
    await user.click(screen.getByRole('radio', { name: /สมมติ/ }));
    await user.click(screen.getByRole('button', { name: /บันทึกนัด/ }));
    expect(screen.getByText(/มีนัด 11:00–12:00 อยู่แล้ว/)).toBeTruthy();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('แผงเลือกเวลา: ช่องที่แพทย์ไม่ว่างหรือเกินเวลาปิดกดไม่ได้', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('radio', { name: /HIFU/ }));
    await user.click(screen.getByRole('radio', { name: /สมมติ/ }));
    await user.click(document.getElementById('f-time')!);
    const busy = screen.getByRole('button', { name: '11:30 แพทย์ไม่ว่าง' }) as HTMLButtonElement;
    const late = screen.getByRole('button', { name: '19:00 เกินเวลาปิด' }) as HTMLButtonElement;
    expect(busy.disabled).toBe(true);
    expect(late.disabled).toBe(true);
    expect((screen.getByRole('button', { name: '12:00' }) as HTMLButtonElement).disabled).toBe(
      false,
    );
    await user.click(screen.getByRole('button', { name: '12:00' }));
    expect(document.getElementById('f-time')!.textContent).toContain('12:00');
  });

  it('ข้อมูลถูกต้อง → ส่งข้อมูลไปบันทึก', async () => {
    const { user, onSubmit } = setup();
    await user.type(screen.getByLabelText(/ชื่อลูกค้า/), 'สมใจ รักสวย');
    await user.type(screen.getByLabelText(/เบอร์โทร/), '081-234-5600');
    await user.click(screen.getByRole('radio', { name: /HIFU/ }));
    await user.click(screen.getByRole('radio', { name: /สมมติ/ }));
    await pickTime(user, '12:00');
    await user.click(screen.getByRole('button', { name: /บันทึกนัด/ }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        phone: '0812345600',
        date: '2026-12-14',
        time: '12:00',
        doctorId: 'd1',
        treatmentId: 't3',
      }),
    );
  });
});
