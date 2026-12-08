// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/features/appointments/api/clinic-api';
import { toRowView } from '@/features/appointments/domain/row-view';
import * as seed from '@/features/appointments/domain/seed';
import type { Appointment, Status } from '@/features/appointments/domain/types';
import { useStatusActions } from '../useStatusActions';

const rowOf = (status: Status) => {
  const appt: Appointment = { ...seed.appointments[0], status };
  return toRowView(appt, seed);
};

function setup(changeStatus = vi.fn().mockResolvedValue({})) {
  const reload = vi.fn();
  const toast = vi.fn();
  const hook = renderHook(() => useStatusActions({ changeStatus, reload }, toast));
  return { hook, changeStatus, reload, toast };
}

describe('useStatusActions', () => {
  it('เปลี่ยนสถานะตามลำดับได้ และแจ้ง toast', async () => {
    const { hook, changeStatus, toast } = setup();
    await act(() => hook.result.current.pickStatus(rowOf('pending'), 'confirmed'));
    expect(changeStatus).toHaveBeenCalledWith(seed.appointments[0].id, 'confirmed');
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ tone: 'success' }));
  });

  it('ข้ามขั้น (รอยืนยัน → มาแล้ว) ไม่ยิง API', async () => {
    const { hook, changeStatus } = setup();
    await act(() => hook.result.current.pickStatus(rowOf('pending'), 'arrived'));
    expect(changeStatus).not.toHaveBeenCalled();
  });

  it('เลือก "ยกเลิก" เปิด dialog ก่อน ยังไม่ยิง API', async () => {
    const { hook, changeStatus } = setup();
    await act(() => hook.result.current.pickStatus(rowOf('confirmed'), 'cancelled'));
    expect(changeStatus).not.toHaveBeenCalled();
    expect(hook.result.current.cancel.row?.appt.status).toBe('confirmed');

    await act(() => hook.result.current.confirmCancel('ลูกค้าติดธุระ'));
    expect(changeStatus).toHaveBeenCalledWith(seed.appointments[0].id, 'cancelled', 'ลูกค้าติดธุระ');
    expect(hook.result.current.cancel.row).toBeNull();
  });

  it('กดซ้ำระหว่างรอ API ยิงแค่ครั้งเดียว', async () => {
    let resolve!: () => void;
    const changeStatus = vi.fn(() => new Promise<void>((r) => (resolve = r)));
    const { hook } = setup(changeStatus);
    let first!: Promise<void>;
    act(() => {
      first = hook.result.current.pickStatus(rowOf('pending'), 'confirmed');
      void hook.result.current.pickStatus(rowOf('pending'), 'confirmed');
    });
    resolve();
    await act(() => first);
    expect(changeStatus).toHaveBeenCalledTimes(1);
  });

  it('ได้ 409 (สถานะบนเซิร์ฟเวอร์เปลี่ยนไปแล้ว) → แจ้ง error และโหลดข้อมูลใหม่', async () => {
    const changeStatus = vi.fn().mockRejectedValue(new ApiError('สถานะเปลี่ยนไปแล้ว', 409, '/api'));
    const { hook, reload, toast } = setup(changeStatus);
    await act(() => hook.result.current.pickStatus(rowOf('pending'), 'confirmed'));
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ tone: 'error' }));
    expect(reload).toHaveBeenCalled();
  });

  it('ยกเลิกไม่สำเร็จ → dialog ยังเปิดอยู่พร้อมข้อความ error', async () => {
    const changeStatus = vi.fn().mockRejectedValue(new Error('เครือข่ายขัดข้อง'));
    const { hook } = setup(changeStatus);
    await act(() => hook.result.current.pickStatus(rowOf('pending'), 'cancelled'));
    await act(() => hook.result.current.confirmCancel('x'));
    expect(hook.result.current.cancel.row).not.toBeNull();
    expect(hook.result.current.cancel.error).toBe('เครือข่ายขัดข้อง');
  });
});
