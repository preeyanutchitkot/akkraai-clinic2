'use client';
import { useCallback, useEffect, useState } from 'react';
import {
  ApiError,
  createAppointment,
  fetchClinicData,
  resetAppointments,
  updateStatus,
  type ClinicData,
} from '@/features/appointments/api/clinic-api';
import type { Appointment, AppointmentDraft, Status } from '@/features/appointments/domain/types';

export type LoadState =
  { kind: 'loading' } | { kind: 'error'; error: ApiError; at: number } | { kind: 'ready' };

export function useClinic() {
  const [data, setData] = useState<ClinicData>({ doctors: [], treatments: [], appointments: [] });
  const [state, setState] = useState<LoadState>({ kind: 'loading' });
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);

  // เพิ่มค่านี้เพื่อสั่งโหลดใหม่ (ปุ่ม "ลองอีกครั้ง" หรือหลังได้ 409)
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    fetchClinicData().then(
      (next) => {
        if (!active) return;
        setData(next);
        setUpdatedAt(Date.now());
        setState({ kind: 'ready' });
      },
      (e: unknown) => {
        if (!active) return;
        const error =
          e instanceof ApiError ? e : new ApiError('โหลดข้อมูลไม่สำเร็จ', 0, '/api/appointments');
        setState({ kind: 'error', error, at: Date.now() });
      },
    );
    // ถ้าโหลดใหม่ซ้อนกัน ให้ผลของรอบเก่าถูกทิ้ง ไม่ทับข้อมูลรอบใหม่
    return () => {
      active = false;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setState({ kind: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  const create = useCallback(async (draft: AppointmentDraft) => {
    const created = await createAppointment(draft);
    setData((d) => ({ ...d, appointments: [...d.appointments, created] }));
    setUpdatedAt(Date.now());
    return created;
  }, []);

  const changeStatus = useCallback(async (id: string, status: Status, reason?: string) => {
    const updated = await updateStatus(id, status, reason);
    setData((d) => ({
      ...d,
      appointments: d.appointments.map((a) => (a.id === id ? updated : a)),
    }));
    setUpdatedAt(Date.now());
    return updated;
  }, []);

  const reset = useCallback(async () => {
    const appointments = await resetAppointments();
    setData((d) => ({ ...d, appointments }));
    setUpdatedAt(Date.now());
  }, []);

  return { data, state, updatedAt, reload, create, changeStatus, reset };
}

export type Clinic = ReturnType<typeof useClinic>;
export type { Appointment };
