import type {
  Appointment,
  AppointmentDraft,
  Doctor,
  Status,
  Treatment,
} from '@/features/appointments/domain/types';

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly url: string,
    readonly fields?: Record<string, string>,
  ) {
    super(message);
  }
}

// อ่านโหมดจำลองจาก URL ของหน้า เพื่อเปิดดูสถานะหน้าจอได้ง่าย ๆ
//   /?mock=slow   → API หน่วง 2.5 วินาที (เห็นหน้ากำลังโหลดชัด ๆ)
//   /?mock=error  → โหลดครั้งแรกได้ HTTP 500 (กด "ลองอีกครั้ง" แล้วจะสำเร็จ)
//   /?mock=down   → API ล่มตลอด
//   /?mock=save-error → บันทึก/เปลี่ยนสถานะได้ HTTP 500
//   /?mock=empty  → ยังไม่มีนัดในระบบเลย (ดูหน้าว่าง)
function mockMode(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('mock');
}

let readAttempts = 0;

function withMock(path: string, kind: 'read' | 'write'): string {
  const mode = mockMode();
  const params = new URLSearchParams();
  if (mode === 'slow') params.set('delay', '2500');
  if (kind === 'read' && mode === 'empty' && path.startsWith('/api/appointments'))
    params.set('empty', '1');
  if (kind === 'read' && (mode === 'down' || (mode === 'error' && readAttempts === 0)))
    params.set('fail', '1');
  if (kind === 'write' && mode === 'save-error') params.set('fail', '1');
  const qs = params.toString();
  return qs ? `${path}${path.includes('?') ? '&' : '?'}${qs}` : path;
}

async function request<T>(path: string, kind: 'read' | 'write', init?: RequestInit): Promise<T> {
  const url = withMock(path, kind);
  let res: Response;
  try {
    res = await fetch(url, {
      cache: 'no-store',
      ...init,
      headers: { 'Content-Type': 'application/json', ...init?.headers },
    });
  } catch {
    throw new ApiError('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้', 0, path);
  }
  if (!res.ok) {
    const body = await readErrorBody(res);
    throw new ApiError(body.message, res.status, path, body.fields);
  }
  return (await res.json()) as T;
}

// error response อาจไม่ใช่ JSON (เช่น proxy ตอบเป็น HTML) จึงต้องมีข้อความสำรองเป็นภาษาไทยเสมอ
// (ปรับจาก api-client ของโปรเจกต์ akkraai-clinic เดิม)
async function readErrorBody(
  res: Response,
): Promise<{ message: string; fields?: Record<string, string> }> {
  const fallback = { message: `เกิดข้อผิดพลาดจากเซิร์ฟเวอร์ (${res.status}) กรุณาลองใหม่` };
  try {
    const body: unknown = await res.json();
    if (!body || typeof body !== 'object' || Array.isArray(body)) return fallback;
    const rec = body as Record<string, unknown>;
    if (typeof rec.message !== 'string' || !rec.message.trim()) return fallback;
    const f = rec.fields;
    const fieldsOk =
      f &&
      typeof f === 'object' &&
      !Array.isArray(f) &&
      Object.values(f).every((v) => typeof v === 'string');
    return fieldsOk
      ? { message: rec.message, fields: f as Record<string, string> }
      : { message: rec.message };
  } catch {
    return fallback;
  }
}

export interface ClinicData {
  doctors: Doctor[];
  treatments: Treatment[];
  appointments: Appointment[];
}

export async function fetchClinicData(): Promise<ClinicData> {
  try {
    const [doctors, treatments, appointments] = await Promise.all([
      request<Doctor[]>('/api/doctors', 'read'),
      request<Treatment[]>('/api/treatments', 'read'),
      request<Appointment[]>('/api/appointments', 'read'),
    ]);
    return { doctors, treatments, appointments };
  } finally {
    readAttempts += 1;
  }
}

export const createAppointment = (draft: AppointmentDraft) =>
  request<Appointment>('/api/appointments', 'write', {
    method: 'POST',
    body: JSON.stringify(draft),
  });

export const updateStatus = (id: string, status: Status, reason?: string) =>
  request<Appointment>(`/api/appointments/${id}`, 'write', {
    method: 'PATCH',
    body: JSON.stringify({ status, reason }),
  });

export const resetAppointments = () =>
  request<Appointment[]>('/api/reset', 'write', { method: 'POST' });
