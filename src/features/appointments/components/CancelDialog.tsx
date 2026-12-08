'use client';
import { useState } from 'react';
import { formatPhone } from '@/features/appointments/domain/format';
import type { Appointment, Doctor, Treatment } from '@/features/appointments/domain/types';
import { Icon } from '@/components/ui/icons';
import { Sheet, useDismiss } from '@/components/ui/Overlay';

interface Props {
  appointment: Appointment;
  doctor?: Doctor;
  treatment?: Treatment;
  start: string;
  end: string;
  mobile: boolean;
  busy: boolean;
  error?: string;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}

/** หน้าต่างยืนยันก่อนยกเลิกนัด (desktop = modal กลางจอ, มือถือ = bottom sheet) */
export function CancelDialog({
  appointment,
  doctor,
  treatment,
  start,
  end,
  mobile,
  busy,
  error,
  onConfirm,
  onClose,
}: Props) {
  const [reason, setReason] = useState('');
  const title = `ยกเลิกนัดของ ${appointment.customerName}?`;
  const summary = (
    <div className="appt-summary">
      <div>
        <p className="time">{start}</p>
        <p className="t-sub">ถึง {end}</p>
      </div>
      <div className="vr" />
      <div style={{ minWidth: 0 }}>
        <p className="what">
          {treatment?.name} · {treatment?.durationMin} นาที
        </p>
        <p className="who">
          {doctor?.name}
          {!mobile && `  ·  ${formatPhone(appointment.phone)}`}
        </p>
      </div>
    </div>
  );
  const errorBox = error && (
    <div className="error-summary modal-error" role="alert">
      <Icon name="alert" />
      <div>
        <p className="t">ยกเลิกนัดไม่สำเร็จ</p>
        <p className="d">{error}</p>
      </div>
    </div>
  );

  const reasonField = (
    <label className="field" style={{ width: '100%' }}>
      <span className="field-label">
        เหตุผลที่ยกเลิก<span className="opt">{'  (ไม่บังคับ)'}</span>
      </span>
      <span className="input">
        <input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="เช่น ลูกค้าขอเลื่อนนัด"
          maxLength={120}
        />
      </span>
    </label>
  );

  if (mobile) {
    return (
      <Sheet onClose={onClose} label={title}>
        <div className="modal-icon">
          <Icon name="ban" size={22} />
        </div>
        <div>
          <h2 className="modal-title">{title}</h2>
          <p className="modal-desc">ช่วงเวลานี้จะว่างให้จองใหม่ได้ทันที</p>
        </div>
        {summary}
        {reasonField}
        {errorBox}
        <button
          type="button"
          className="btn btn-danger btn-block"
          aria-busy={busy}
          disabled={busy}
          onClick={() => onConfirm(reason)}
        >
          {busy ? 'กำลังยกเลิก…' : 'ยืนยันยกเลิกนัด'}
        </button>
        <button type="button" className="btn btn-outline btn-block" onClick={onClose}>
          ไม่ยกเลิก
        </button>
      </Sheet>
    );
  }
  return (
    <DesktopModal
      {...{ title, summary, reasonField, errorBox, reason, busy, onConfirm, onClose }}
    />
  );
}

function DesktopModal({
  title,
  summary,
  reasonField,
  errorBox,
  reason,
  busy,
  onConfirm,
  onClose,
}: {
  title: string;
  summary: React.ReactNode;
  reasonField: React.ReactNode;
  errorBox: React.ReactNode;
  reason: string;
  busy: boolean;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) {
  const ref = useDismiss(onClose);
  return (
    <>
      <div className="scrim is-strong" onClick={onClose} />
      <div className="modal-wrap">
        <div className="modal" role="alertdialog" aria-modal="true" aria-label={title} ref={ref}>
          <div className="modal-icon">
            <Icon name="ban" size={22} />
          </div>
          <div>
            <h2 className="modal-title">{title}</h2>
            <p className="modal-desc">ช่วงเวลานี้จะว่างให้จองใหม่ได้ทันที และไม่นับเป็นนัดทับกันอีก</p>
          </div>
          {summary}
          {reasonField}
          {errorBox}
          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              ไม่ยกเลิก
            </button>
            <button
              type="button"
              className="btn btn-danger"
              aria-busy={busy}
              disabled={busy}
              onClick={() => onConfirm(reason)}
            >
              {busy ? 'กำลังยกเลิก…' : 'ยืนยันยกเลิกนัด'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
