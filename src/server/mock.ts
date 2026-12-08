import { NextResponse } from 'next/server';

// ตัวช่วยจำลองสถานการณ์ของ API สำหรับทดสอบหน้าจอ
//   ?delay=1500  → หน่วงเวลาตอบกลับ (ดูหน้ากำลังโหลด)
//   ?fail=1      → ตอบ HTTP 500 (ดูหน้าโหลดไม่สำเร็จ)
export async function simulate(request: Request): Promise<NextResponse | undefined> {
  const url = new URL(request.url);
  const delay = Math.min(Number(url.searchParams.get('delay') ?? 300) || 0, 10_000);
  if (delay > 0) await new Promise((r) => setTimeout(r, delay));
  if (url.searchParams.get('fail') === '1') {
    return NextResponse.json({ message: 'ระบบนัดหมายขัดข้อง (จำลอง)' }, { status: 500 });
  }
  return undefined;
}

export const fail = (message: string, status: number, fields?: Record<string, string>) =>
  NextResponse.json({ message, fields }, { status });
