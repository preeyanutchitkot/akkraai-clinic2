'use client';
import { useRef, useState } from 'react';
import type { ToastInput } from '@/components/ui/Toast';
import { ApiError } from '@/features/appointments/api/clinic-api';
import type { RowView } from '@/features/appointments/domain/row-view';
import { canTransition } from '@/features/appointments/domain/status';
import { STATUS_LABEL, type Status } from '@/features/appointments/domain/types';
import type { Clinic } from './useClinic';

/**
 * การเปลี่ยนสถานะนัด
 * - ตรวจตามลำดับ pending → confirmed → arrived ก่อนยิง API (เซิร์ฟเวอร์ตรวจซ้ำอีกชั้น)
 * - "ยกเลิก" ไม่ยิงทันที แต่เปิด dialog ยืนยันก่อน
 * - กันกดซ้ำระหว่างรอ API ด้วย ref (เปลี่ยนทันที ไม่ต้องรอ render)
 * - ได้ 409 = สถานะบนเซิร์ฟเวอร์เปลี่ยนไปแล้ว → โหลดข้อมูลใหม่ให้ตรงกัน
 */
export function useStatusActions(
  clinic: Pick<Clinic, 'changeStatus' | 'reload'>,
  toast: (t: ToastInput) => void,
) {
  const lock = useRef(false);
  const [cancelRow, setCancelRow] = useState<RowView | null>(null);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [cancelError, setCancelError] = useState<string>();

  async function pickStatus(row: RowView, next: Status) {
    if (next === 'cancelled') {
      if (!canTransition(row.appt.status, 'cancelled')) return;
      setCancelError(undefined);
      setCancelRow(row);
      return;
    }
    if (lock.current || !canTransition(row.appt.status, next)) return;
    lock.current = true;
    try {
      await clinic.changeStatus(row.appt.id, next);
      toast({
        tone: 'success',
        title: `เปลี่ยนเป็น “${STATUS_LABEL[next]}” แล้ว`,
        desc: `${row.appt.customerName} · ${row.start}–${row.end}`,
      });
    } catch (e) {
      toast({
        tone: 'error',
        title: 'เปลี่ยนสถานะไม่สำเร็จ',
        desc: e instanceof Error ? e.message : undefined,
      });
      if (e instanceof ApiError && e.status === 409) clinic.reload();
    } finally {
      lock.current = false;
    }
  }

  async function confirmCancel(reason: string) {
    if (!cancelRow || lock.current) return;
    lock.current = true;
    setCancelBusy(true);
    setCancelError(undefined);
    try {
      await clinic.changeStatus(cancelRow.appt.id, 'cancelled', reason);
      toast({
        tone: 'success',
        title: 'ยกเลิกนัดแล้ว',
        desc: `${cancelRow.appt.customerName} · ช่วง ${cancelRow.start}–${cancelRow.end} ว่างแล้ว`,
      });
      setCancelRow(null);
    } catch (e) {
      setCancelError(e instanceof Error ? e.message : 'ลองอีกครั้ง');
    } finally {
      lock.current = false;
      setCancelBusy(false);
    }
  }

  return {
    pickStatus,
    confirmCancel,
    cancel: { row: cancelRow, busy: cancelBusy, error: cancelError },
    closeCancel: () => setCancelRow(null),
  };
}
