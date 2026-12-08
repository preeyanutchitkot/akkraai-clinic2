import { busyDates } from './filters';
import type { Appointment } from './types';

/** วันของข้อมูลตัวอย่างในโจทย์ (ตรงกับดีไซน์ใน Figma) */
export const SAMPLE_DAY = '2026-12-14';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * วันที่ที่เปิดมาเจอเป็นอย่างแรก เพื่อให้เห็นรายการทันที ไม่ใช่หน้าว่าง
 * ?date= ใน URL > วันนี้ (ถ้ามีนัด) > วันของข้อมูลตัวอย่าง > วันถัดไปที่มีนัด > วันนี้
 */
export function pickDefaultDate(
  appointments: readonly Appointment[],
  today: string,
  fromUrl?: string | null,
): string {
  if (fromUrl && DATE_PATTERN.test(fromUrl)) return fromUrl;
  const upcoming = [...busyDates(appointments)].filter((d) => d >= today).sort();
  if (upcoming.length === 0 || upcoming.includes(today)) return today;
  return upcoming.includes(SAMPLE_DAY) ? SAMPLE_DAY : upcoming[0];
}
