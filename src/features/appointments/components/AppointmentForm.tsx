'use client';
import { useCallback, useState } from 'react';
import {
  doctorInitial,
  formatDateCompact,
  formatDateShort,
} from '@/features/appointments/domain/format';
import { shiftDate } from '@/features/appointments/domain/time';
import type {
  Appointment,
  AppointmentDraft,
  Doctor,
  Treatment,
} from '@/features/appointments/domain/types';
import {
  useAppointmentForm,
  type AppointmentFormPreset,
} from '@/features/appointments/hooks/useAppointmentForm';
import { Calendar } from './Calendar';
import { Icon } from '@/components/ui/icons';
import { TimePicker } from './TimePicker';
import { useDismiss } from '@/components/ui/Overlay';

interface Props {
  doctors: Doctor[];
  treatments: Treatment[];
  appointments: Appointment[];
  initialDate: string;
  today: string;
  busyDates: Set<string>;
  mobile: boolean;
  /** ค่าที่กรอกไว้ให้ก่อน เช่น เปิดฟอร์มจากหน้าลูกค้า/แพทย์/ทรีตเมนต์ */
  preset?: AppointmentFormPreset;
  onSubmit: (draft: AppointmentDraft) => Promise<void>;
  onClose: () => void;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p className="field-error" id={id} role="alert">
      <Icon name="alert" size={14} />
      <span>{message}</span>
    </p>
  );
}

export function AppointmentForm(props: Props) {
  const {
    doctors,
    treatments,
    appointments,
    initialDate,
    today,
    busyDates,
    mobile,
    preset,
    onSubmit,
    onClose,
  } = props;
  const {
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
  } = useAppointmentForm({
    doctors,
    treatments,
    appointments,
    initialDate,
    today,
    preset,
    onSubmit,
  });

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);
  const closeCalendar = useCallback(() => {
    setCalendarOpen(false);
    document.getElementById('f-date')?.focus();
  }, []);
  const closeTime = useCallback(() => setTimeOpen(false), []);
  const ref = useDismiss<HTMLFormElement>(onClose);

  return (
    <>
      <div className="scrim" onClick={onClose} />
      <form
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="form-title"
        onSubmit={submit}
        noValidate
        ref={ref}
      >
        <div className="drawer-body">
          {mobile && (
            <div className="m-form-top">
              <button type="button" className="close-btn" aria-label="ปิด" onClick={onClose}>
                <Icon name="x" size={18} />
              </button>
              <span className="draft">ร่าง · ยังไม่บันทึก</span>
            </div>
          )}
          <div className="drawer-head">
            <div>
              <p className="drawer-eyebrow">NEW APPOINTMENT</p>
              <h2 className="drawer-title" id="form-title">
                เพิ่มนัดใหม่
              </h2>
              {!mobile && <p className="drawer-desc">เวลาสิ้นสุดคำนวณจากระยะเวลาของทรีตเมนต์ที่เลือก</p>}
            </div>
            <button type="button" className="close-btn" aria-label="ปิด" onClick={onClose}>
              <Icon name="x" />
            </button>
          </div>

          {(errorCount > 0 || saveError) && (
            <div className="error-summary" role="alert">
              <Icon name="alert" />
              <div>
                <p className="t">ยังบันทึกไม่ได้</p>
                <p className="d">{saveError ?? `แก้ไข ${errorCount} ช่องที่ไฮไลต์ด้านล่างก่อนบันทึก`}</p>
              </div>
            </div>
          )}

          <div className="field">
            <label className="field-label" htmlFor="f-customerName">
              ชื่อลูกค้า<span className="req">*</span>
            </label>
            <span className={`input${errors.customerName ? ' is-error' : ''}`}>
              <Icon name="user" />
              <input
                id="f-customerName"
                value={draft.customerName}
                onChange={(e) => set('customerName', e.target.value)}
                placeholder="ชื่อ นามสกุล"
                autoComplete="off"
                maxLength={80}
                aria-invalid={Boolean(errors.customerName)}
                aria-describedby="e-customerName"
              />
            </span>
            <FieldError id="e-customerName" message={errors.customerName} />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="f-phone">
              เบอร์โทร<span className="req">*</span>
            </label>
            <span className={`input${errors.phone ? ' is-error' : ''}`}>
              <Icon name="phone" />
              <input
                id="f-phone"
                className="input-mono"
                value={draft.phone}
                onChange={(e) => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="0XXXXXXXXX"
                inputMode="numeric"
                autoComplete="off"
                aria-invalid={Boolean(errors.phone)}
                aria-describedby="e-phone"
              />
              {phoneOk && <Icon name="check" className="ok" />}
            </span>
            <FieldError id="e-phone" message={errors.phone} />
          </div>

          <div className="field">
            <span className="field-label" id="l-treatment">
              ทรีตเมนต์<span className="req">*</span>
            </span>
            <div
              className={`options${errors.treatmentId ? ' is-error' : ''}`}
              role="radiogroup"
              aria-labelledby="l-treatment"
            >
              {treatments.map((t, i) => (
                <button
                  key={t.id}
                  id={i === 0 ? 'f-treatmentId' : undefined}
                  type="button"
                  role="radio"
                  aria-checked={draft.treatmentId === t.id}
                  className="option"
                  onClick={() => set('treatmentId', t.id)}
                >
                  <span className="name">{t.name}</span>
                  <span className="dur">{t.durationMin} น.</span>
                </button>
              ))}
            </div>
            <FieldError id="e-treatmentId" message={errors.treatmentId} />
          </div>

          <div className="field">
            <span className="field-label" id="l-doctor">
              แพทย์<span className="req">*</span>
            </span>
            <div
              className={`doctors${errors.doctorId ? ' is-error' : ''}`}
              role="radiogroup"
              aria-labelledby="l-doctor"
            >
              {doctors.map((d, i) => (
                <button
                  key={d.id}
                  id={i === 0 ? 'f-doctorId' : undefined}
                  type="button"
                  role="radio"
                  aria-checked={draft.doctorId === d.id}
                  className="doctor"
                  onClick={() => set('doctorId', d.id)}
                >
                  <span className="avatar avatar-30">{doctorInitial(d.name)}</span>
                  <span className="name">{d.name}</span>
                  <span className="radio" />
                </button>
              ))}
            </div>
            <FieldError id="e-doctorId" message={errors.doctorId} />
          </div>

          <div className="row-2">
            <div className="field field-popover">
              <span className="field-label" id="l-date">
                วันที่<span className="req">*</span>
              </span>
              <button
                id="f-date"
                type="button"
                className={`input input-button${errors.date ? ' is-error' : ''}`}
                aria-labelledby="l-date f-date"
                aria-expanded={calendarOpen}
                onClick={() => {
                  setTimeOpen(false);
                  setCalendarOpen((v) => !v);
                }}
              >
                <Icon name="calendar" style={{ color: 'var(--ink)' }} />
                <span style={{ flex: 1, whiteSpace: 'nowrap' }}>
                  {mobile ? formatDateCompact(draft.date) : formatDateShort(draft.date)}
                </span>
                {!mobile && <Icon name="down" className="chev" />}
              </button>
              {calendarOpen && (
                <Calendar
                  value={draft.date}
                  today={today}
                  busy={busyDates}
                  onSelect={(d) => {
                    set('date', d);
                    setCalendarOpen(false);
                  }}
                  onClose={closeCalendar}
                />
              )}
            </div>
            <div className="field field-popover tp-anchor">
              <span className="field-label" id="l-time">
                เวลาเริ่ม<span className="req">*</span>
              </span>
              <button
                id="f-time"
                type="button"
                className={`input input-button${errors.time ? ' is-error' : ''}`}
                aria-labelledby="l-time f-time"
                aria-haspopup="dialog"
                aria-expanded={timeOpen}
                aria-describedby="e-schedule"
                onClick={() => {
                  setCalendarOpen(false);
                  setTimeOpen((v) => !v);
                }}
              >
                <Icon name="clock" />
                <span
                  className={`input-mono${draft.time ? '' : ' is-placeholder'}`}
                  style={{ flex: 1 }}
                >
                  {draft.time || 'เลือกเวลา'}
                </span>
                <Icon name="down" className="chev" />
              </button>
              {timeOpen && (
                <TimePicker
                  slots={slots}
                  value={draft.time}
                  ready={Boolean(draft.treatmentId && draft.doctorId)}
                  onSelect={(t) => {
                    set('time', t);
                    setTimeOpen(false);
                    document.getElementById('f-time')?.focus();
                  }}
                  onClose={closeTime}
                  onNextDay={() => set('date', shiftDate(draft.date, 1))}
                />
              )}
            </div>
          </div>
          <FieldError id="e-schedule" message={scheduleError} />
          {dayIsOver && !scheduleError && (
            <p className="field-hint">
              วันนี้เลยเวลาเริ่มนัดสุดท้ายแล้ว{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => set('date', shiftDate(draft.date, 1))}
              >
                ไปวันถัดไป
              </button>
            </p>
          )}

          <div
            className={`computed${pastClosing ? ' is-error' : ''}${endLabel ? '' : ' is-empty'}`}
            aria-live="polite"
          >
            <span className="ic">
              <Icon name="clock" size={18} />
            </span>
            <div>
              <p className="lbl">เวลาสิ้นสุด (คำนวณอัตโนมัติ)</p>
              <p className="range">
                <span>{draft.time || '--:--'}</span>
                <Icon name="arrow" />
                <span className="end">{endLabel ?? '--:--'}</span>
              </p>
            </div>
            {treatment && (
              <span className="pill">
                {mobile
                  ? `${treatment.durationMin} นาที`
                  : `${treatment.name} · ${treatment.durationMin} นาที`}
              </span>
            )}
          </div>

          <label className="field">
            <span className="field-label">
              หมายเหตุ<span className="opt">{'  (ไม่บังคับ)'}</span>
            </span>
            <span className="input textarea">
              <textarea
                rows={1}
                value={draft.note}
                onChange={(e) => set('note', e.target.value)}
                placeholder={mobile ? 'เช่น แพ้ยา ลูกค้าใหม่' : 'เช่น แพ้ยา ลูกค้าใหม่ ขอห้องส่วนตัว'}
                maxLength={200}
              />
            </span>
          </label>
        </div>
        <div className="drawer-footer">
          <span className="hint">ช่องที่มี * ต้องกรอก</span>
          <button type="button" className="btn btn-outline" onClick={onClose}>
            ยกเลิก
          </button>
          <button type="submit" className="btn btn-primary" aria-busy={saving} disabled={saving}>
            <Icon name="check" className="icon-accent" />
            {saving ? 'กำลังบันทึก…' : 'บันทึกนัด'}
          </button>
        </div>
      </form>
    </>
  );
}
