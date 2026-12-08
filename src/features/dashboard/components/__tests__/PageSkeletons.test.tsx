// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  CustomersSkeleton,
  DoctorsSkeleton,
  OverviewSkeleton,
  TreatmentsSkeleton,
} from '../PageSkeletons';

describe('skeleton ของแต่ละหน้า', () => {
  it.each([
    ['ภาพรวม', OverviewSkeleton],
    ['ลูกค้า', CustomersSkeleton],
    ['แพทย์', DoctorsSkeleton],
    ['ทรีตเมนต์', TreatmentsSkeleton],
  ])('%s: บอก screen reader ว่ากำลังโหลด และมีแท่ง skeleton', (_, Skeleton) => {
    const { container } = render(<Skeleton />);
    expect(screen.getByRole('status').textContent).toContain('กำลังโหลด');
    expect(container.querySelectorAll('.skel').length).toBeGreaterThan(5);
  });

  it('ส่วน skeleton ไม่มีปุ่มให้กด (กันกดก่อนข้อมูลมา)', () => {
    render(
      <>
        <OverviewSkeleton />
        <CustomersSkeleton />
        <DoctorsSkeleton />
        <TreatmentsSkeleton />
      </>,
    );
    expect(screen.queryAllByRole('button')).toHaveLength(0);
  });
});
