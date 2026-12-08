import type { IconName } from '@/components/ui/icons';

export type Tab = 'overview' | 'appointments' | 'customers' | 'doctors' | 'treatments' | 'settings';

export const NAV: { id: Tab; label: string; icon: IconName; eyebrow: string }[] = [
  { id: 'overview', label: 'ภาพรวม', icon: 'grid', eyebrow: 'OVERVIEW' },
  { id: 'appointments', label: 'ตารางนัด', icon: 'calendar', eyebrow: 'FRONT DESK' },
  { id: 'customers', label: 'ลูกค้า', icon: 'users', eyebrow: 'CUSTOMERS' },
  { id: 'doctors', label: 'แพทย์', icon: 'steth', eyebrow: 'DOCTORS' },
  { id: 'treatments', label: 'ทรีตเมนต์', icon: 'syringe', eyebrow: 'TREATMENTS' },
  { id: 'settings', label: 'ตั้งค่า', icon: 'sliders', eyebrow: 'SETTINGS' },
];

export const DEFAULT_TAB: Tab = 'appointments';

export function isTab(v: string): v is Tab {
  return NAV.some((n) => n.id === v);
}
