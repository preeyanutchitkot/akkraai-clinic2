import { appointmentEnd } from './overlap';
import { bangkokTime } from './time';
import type { Appointment, Doctor, Treatment } from './types';

/** ข้อมูลนัด 1 รายการที่เตรียมไว้สำหรับแสดงผล (ชื่อแพทย์/ทรีตเมนต์ + เวลาเริ่ม–จบแบบ HH:mm) */
export interface RowView {
  appt: Appointment;
  doctor?: Doctor;
  treatment?: Treatment;
  start: string;
  end: string;
}

export function toRowView(
  appt: Appointment,
  ref: { doctors: readonly Doctor[]; treatments: readonly Treatment[] },
): RowView {
  return {
    appt,
    doctor: ref.doctors.find((d) => d.id === appt.doctorId),
    treatment: ref.treatments.find((t) => t.id === appt.treatmentId),
    start: bangkokTime(appt.start),
    end: bangkokTime(appointmentEnd(appt, ref.treatments)),
  };
}
