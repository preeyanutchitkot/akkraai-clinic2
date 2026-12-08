// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import * as seed from '@/features/appointments/domain/seed';
import { CancelDialog } from '@/features/appointments/components/CancelDialog';

const appt = seed.appointments[1];

function setup() {
  const onConfirm = vi.fn();
  const onClose = vi.fn();
  render(
    <CancelDialog
      appointment={appt}
      doctor={seed.doctors[0]}
      treatment={seed.treatments[2]}
      start="11:00"
      end="12:00"
      mobile={false}
      busy={false}
      onConfirm={onConfirm}
      onClose={onClose}
    />,
  );
  return { onConfirm, onClose, user: userEvent.setup() };
}

describe('CancelDialog — ถามยืนยันก่อนยกเลิก', () => {
  it('แสดงชื่อลูกค้าและรายละเอียดนัด', () => {
    setup();
    expect(screen.getByRole('alertdialog', { name: 'ยกเลิกนัดของ ปิติ ยิ้มแย้ม?' })).toBeTruthy();
    expect(screen.getByText('HIFU · 60 นาที')).toBeTruthy();
  });

  it('กด "ไม่ยกเลิก" → ปิดโดยไม่ยกเลิก', async () => {
    const { user, onConfirm, onClose } = setup();
    await user.click(screen.getByRole('button', { name: 'ไม่ยกเลิก' }));
    expect(onClose).toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('กดยืนยัน → ส่งเหตุผลไปด้วย', async () => {
    const { user, onConfirm } = setup();
    await user.type(screen.getByPlaceholderText('เช่น ลูกค้าขอเลื่อนนัด'), 'ลูกค้าไม่สบาย');
    await user.click(screen.getByRole('button', { name: 'ยืนยันยกเลิกนัด' }));
    expect(onConfirm).toHaveBeenCalledWith('ลูกค้าไม่สบาย');
  });
});
