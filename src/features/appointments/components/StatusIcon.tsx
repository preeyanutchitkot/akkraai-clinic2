import { Icon, type IconName } from '@/components/ui/icons';
import type { StatusFilter } from '@/features/appointments/domain/filters';

// เลือกไอคอนจากรหัสสถานะ (ไม่ผูกกับข้อความภาษาไทย) ชุดเดียวกับโปรเจกต์ akkraai-clinic เดิม:
// ทั้งหมด = ปฏิทิน, รอยืนยัน = นาฬิกา, ยืนยันแล้ว = เครื่องหมายถูก, มาแล้ว = คน, ยกเลิก = กากบาท
const STATUS_ICONS: Record<StatusFilter, IconName> = {
  all: 'calendar',
  pending: 'clock',
  confirmed: 'check',
  arrived: 'user',
  cancelled: 'x',
};

export function StatusIcon({ status, size = 16 }: { status: StatusFilter; size?: number }) {
  return (
    <span className="summary-ic" aria-hidden="true">
      <Icon name={STATUS_ICONS[status]} size={size} />
    </span>
  );
}
