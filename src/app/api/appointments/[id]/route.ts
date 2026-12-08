import { NextResponse } from 'next/server';
import { canTransition } from '@/features/appointments/domain/status';
import { STATUS_LABEL, isStatus } from '@/features/appointments/domain/types';
import { fail, simulate } from '@/server/mock';
import { db } from '@/server/store';

export const dynamic = 'force-dynamic';

// PATCH /api/appointments/:id { status, reason? } → เปลี่ยนสถานะนัด
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const simulated = await simulate(request);
  if (simulated) return simulated;

  const { id } = await params;
  const appointment = db().appointments.find((a) => a.id === id);
  if (!appointment) return fail('ไม่พบนัดนี้', 404);

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return fail('รูปแบบข้อมูลไม่ถูกต้อง', 400);
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fail('รูปแบบข้อมูลไม่ถูกต้อง', 422);
  const body = raw as { status?: unknown; reason?: unknown };
  if (!isStatus(body.status)) return fail('สถานะไม่ถูกต้อง', 422);
  if (!canTransition(appointment.status, body.status)) {
    return fail(
      `เปลี่ยนจาก "${STATUS_LABEL[appointment.status]}" เป็น "${STATUS_LABEL[body.status]}" ไม่ได้ สถานะนัดอาจเปลี่ยนไปแล้ว กรุณาโหลดข้อมูลใหม่`,
      409,
    );
  }
  appointment.status = body.status;
  if (body.status === 'cancelled' && typeof body.reason === 'string' && body.reason.trim()) {
    appointment.note = body.reason.trim();
  }
  return NextResponse.json(appointment);
}
