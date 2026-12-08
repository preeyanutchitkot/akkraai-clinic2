import { NextResponse } from 'next/server';
import { findOverlap } from '@/features/appointments/domain/overlap';
import { bangkokDate, toStart } from '@/features/appointments/domain/time';
import type { Appointment, AppointmentDraft } from '@/features/appointments/domain/types';
import { validateDraft } from '@/features/appointments/domain/validation';
import { fail, simulate } from '@/server/mock';
import { db, doctors, treatments } from '@/server/store';

export const dynamic = 'force-dynamic';

const byStart = (a: Appointment, b: Appointment) => Date.parse(a.start) - Date.parse(b.start);

// GET /api/appointments            → นัดทั้งหมด (หน้าจอใช้ทำจุดในปฏิทินและตรวจนัดทับ)
// GET /api/appointments?date=YYYY-MM-DD → เฉพาะวันนั้น
export async function GET(request: Request) {
  const simulated = await simulate(request);
  if (simulated) return simulated;
  const params = new URL(request.url).searchParams;
  if (params.get('empty') === '1') return NextResponse.json([]);
  const date = params.get('date');
  const list = db().appointments.filter((a) => !date || bangkokDate(a.start) === date);
  return NextResponse.json([...list].sort(byStart));
}

function isDraft(value: unknown): value is AppointmentDraft {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return ['customerName', 'phone', 'treatmentId', 'doctorId', 'date', 'time', 'note'].every(
    (k) => typeof v[k] === 'string',
  );
}

// POST /api/appointments → สร้างนัดใหม่ (ตรวจซ้ำฝั่ง server ด้วยกติกาเดียวกับฟอร์ม)
export async function POST(request: Request) {
  const simulated = await simulate(request);
  if (simulated) return simulated;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail('รูปแบบข้อมูลไม่ถูกต้อง', 400);
  }
  if (!isDraft(body)) return fail('รูปแบบข้อมูลไม่ถูกต้อง', 422);

  const store = db();
  const draft = { ...body, phone: body.phone.replace(/[\s-]/g, '') };
  const fields = validateDraft(draft, { doctors, treatments, appointments: store.appointments });
  if (Object.keys(fields).length > 0) {
    const start = toStart(draft.date, draft.time);
    const conflict = findOverlap({ ...draft, start }, store.appointments, treatments);
    // 409 เฉพาะกรณีที่ปัญหาเดียวคือเวลาชนกับนัดอื่น (ข้อมูลถูกหมด แต่ช่วงเวลาถูกจองไปก่อน)
    // ถ้ามีช่องอื่นผิดด้วย ถือว่าข้อมูลไม่ถูกต้อง = 422
    const onlyConflict =
      conflict !== undefined && Object.keys(fields).length === 1 && Boolean(fields.time);
    return fail('ตรวจสอบข้อมูลนัดอีกครั้ง', onlyConflict ? 409 : 422, fields);
  }

  store.seq += 1;
  const appointment: Appointment = {
    id: `a${store.seq}`,
    customerName: draft.customerName.trim(),
    phone: draft.phone,
    treatmentId: draft.treatmentId,
    doctorId: draft.doctorId,
    start: toStart(draft.date, draft.time),
    status: 'pending',
    note: draft.note.trim(),
  };
  store.appointments.push(appointment);
  return NextResponse.json(appointment, { status: 201 });
}
