'use client';
import { useMemo, useRef, useState, type FormEvent } from 'react';
import { CLINIC_CLOSE, fromMinutes, toMinutes } from '@/features/appointments/domain/time';
import { getTimeSlots } from '@/features/appointments/domain/time-slots';
import type {
  Appointment,
  AppointmentDraft,
  Doctor,
  Treatment,
} from '@/features/appointments/domain/types';
import {
  PHONE_PATTERN,
  validateDraft,
  type DraftErrors,
  type DraftField,
} from '@/features/appointments/domain/validation';
import { ApiError } from '@/features/appointments/api/clinic-api';
import { useNow } from '@/hooks/useNow';

export type AppointmentFormPreset = Partial<
  Pick<AppointmentDraft, 'customerName' | 'phone' | 'treatmentId' | 'doctorId'>
>;

export interface UseAppointmentFormOptions {
  doctors: Doctor[];
  treatments: Treatment[];
  appointments: Appointment[];
  initialDate: string;
  today: string;
  preset?: AppointmentFormPreset;
  onSubmit: (draft: AppointmentDraft) => Promise<void>;
}

const FIELD_ORDER: DraftField[] = [
  'customerName',
  'phone',
  'treatmentId',
  'doctorId',
  'date',
  'time',
];

export function useAppointmentForm({
  doctors,
  treatments,
  appointments,
  initialDate,
  today,
  preset,
  onSubmit,
}: UseAppointmentFormOptions) {
  const [draft, setDraft] = useState<AppointmentDraft>({
    customerName: preset?.customerName ?? '',
    phone: preset?.phone ?? '',
    treatmentId: preset?.treatmentId ?? '',
    doctorId: preset?.doctorId ?? '',
    date: initialDate < today ? today : initialDate,
    time: '',
    note: '',
  });
  // ตรวจทันทีหลังกดบันทึกครั้งแรก (ก่อนหน้านั้นไม่ขึ้นแดงใส่ช่องที่ยังไม่ได้กรอก)
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<DraftErrors>({});
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  // กันกดบันทึกซ้ำเร็ว ๆ ก่อน React render รอบใหม่ (ref เปลี่ยนทันที แต่ state ยังไม่ทัน)
  const savingLock = useRef(false);

  // ตัวเลือกเวลา: ซ่อนช่องที่เลยเวลาแล้ว ส่วนช่องที่แพทย์ไม่ว่าง/เกินเวลาปิดยังเลือกได้ เพื่อให้ขึ้นข้อความบอกเหตุผล
  const now = useNow();
  const slots = useMemo(
    () => getTimeSlots(draft, { doctors, treatments, appointments }, now),
    [draft, doctors, treatments, appointments, now],
  );
  const dayIsOver = slots.length > 0 && slots.every((s) => s.past);

  const liveErrors = useMemo(
    () => validateDraft(draft, { doctors, treatments, appointments, now: new Date(now) }),
    [draft, doctors, treatments, appointments, now],
  );
  const errors: DraftErrors = submitted ? { ...serverErrors, ...liveErrors } : {};
  const errorCount = FIELD_ORDER.filter((f) => errors[f]).length;

  const set = <K extends keyof AppointmentDraft>(key: K, value: AppointmentDraft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setServerErrors({});
    setSaveError(null);
  };

  const treatment = treatments.find((t) => t.id === draft.treatmentId);
  const endLabel =
    treatment && draft.time ? fromMinutes(toMinutes(draft.time) + treatment.durationMin) : null;
  const scheduleError = errors.date ?? errors.time;
  // กล่องเวลาสิ้นสุดเป็นสีแดงเมื่อนัดจะจบเกินเวลาปิด (ตามเฟรม Mobile / 05 ใน Figma)
  const pastClosing = Boolean(
    treatment &&
    draft.time &&
    toMinutes(draft.time) + treatment.durationMin > toMinutes(CLINIC_CLOSE),
  );
  const phoneOk = PHONE_PATTERN.test(draft.phone);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (Object.keys(liveErrors).length > 0) {
      const first = FIELD_ORDER.find((f) => liveErrors[f]);
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    if (savingLock.current) return;
    savingLock.current = true;
    setSaving(true);
    try {
      await onSubmit(draft);
    } catch (err) {
      if (err instanceof ApiError && err.fields && Object.keys(err.fields).length) {
        setServerErrors(err.fields as DraftErrors);
      } else {
        setSaveError(
          err instanceof Error ? `${err.message} — ข้อมูลในฟอร์มยังอยู่ ลองบันทึกอีกครั้ง` : 'บันทึกไม่สำเร็จ',
        );
      }
    } finally {
      savingLock.current = false;
      setSaving(false);
    }
  }

  return {
    draft,
    set,
    slots,
    dayIsOver,
    errors,
    errorCount,
    saveError,
    saving,
    treatment,
    endLabel,
    scheduleError,
    pastClosing,
    phoneOk,
    submit,
  };
}
