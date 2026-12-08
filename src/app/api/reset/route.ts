import { NextResponse } from 'next/server';
import { db, resetDb } from '@/server/store';
import { simulate } from '@/server/mock';

export const dynamic = 'force-dynamic';

/** คืนข้อมูลตัวอย่างกลับเป็นค่าตั้งต้น (ใช้จากหน้าตั้งค่า) */
export async function POST(request: Request) {
  const fail = await simulate(request);
  if (fail) return fail;
  resetDb();
  return NextResponse.json(db().appointments);
}
