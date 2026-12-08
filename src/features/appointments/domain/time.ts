// เวลาทั้งหมดของคลินิกคิดเป็นเวลาไทย (UTC+7 ไม่มี daylight saving)
// จึงแปลงด้วยการบวก offset ตรง ๆ ได้ ไม่ต้องพึ่ง timezone ของเครื่องที่เปิดหน้าเว็บ
const OFFSET_MS = 7 * 60 * 60 * 1000;
const MINUTE = 60_000;

export const CLINIC_OPEN = '10:30';
export const CLINIC_CLOSE = '19:30';

export function toStart(date: string, time: string): string {
  return `${date}T${time}:00+07:00`;
}

/** แปลงเวลา (ms หรือ ISO) เป็นวันที่/เวลาแบบไทย */
export function bangkokParts(value: number | string | Date): { date: string; time: string } {
  const ms =
    typeof value === 'number'
      ? value
      : typeof value === 'string'
        ? Date.parse(value)
        : value.getTime();
  const iso = new Date(ms + OFFSET_MS).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) };
}

export const bangkokDate = (value: number | string | Date) => bangkokParts(value).date;
export const bangkokTime = (value: number | string | Date) => bangkokParts(value).time;

export function addMinutes(iso: string, minutes: number): number {
  return Date.parse(iso) + minutes * MINUTE;
}

export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function fromMinutes(total: number): string {
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** ตัวเลือกเวลาเริ่มทุก 15 นาที ตั้งแต่เปิดจนถึงก่อนปิด */
export function startTimeOptions(step = 15): string[] {
  const out: string[] = [];
  for (let t = toMinutes(CLINIC_OPEN); t < toMinutes(CLINIC_CLOSE); t += step)
    out.push(fromMinutes(t));
  return out;
}

/** เพิ่ม/ลดวันจาก YYYY-MM-DD */
export function shiftDate(date: string, days: number): string {
  const ms = Date.parse(`${date}T00:00:00Z`) + days * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

/** 0 = อาทิตย์ ... 6 = เสาร์ */
export function weekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}
