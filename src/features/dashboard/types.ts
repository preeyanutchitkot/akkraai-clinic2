import { type StatusFilter } from '@/features/appointments/domain/filters';
import { type Appointment, type AppointmentDraft } from '@/features/appointments/domain/types';
import type { ClinicData } from '@/features/appointments/api/clinic-api';
import type { RowView } from '@/features/appointments/domain/row-view';

export type FormPreset = Partial<
  Pick<AppointmentDraft, 'customerName' | 'phone' | 'treatmentId' | 'doctorId' | 'date'>
>;

export interface GoOptions {
  date?: string;
  query?: string;
  status?: StatusFilter;
  highlight?: string;
}

export interface PageProps {
  /** เวลาปัจจุบันจาก useNow (อัปเดตทุก 30 วินาที) */
  now: number;
  data: ClinicData;
  today: string;
  date: string;
  mobile: boolean;
  setDate: (d: string) => void;
  openCalendar: (el: HTMLElement) => void;
  goAppointments: (opts: GoOptions) => void;
  openForm: (preset?: FormPreset) => void;
  onStatus: (row: RowView, el: HTMLElement) => void;
  menuId: string | null;
  toRow: (a: Appointment) => RowView;
}
