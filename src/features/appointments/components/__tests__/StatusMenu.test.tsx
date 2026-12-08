// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as seed from '@/features/appointments/domain/seed';
import { StatusMenu } from '@/features/appointments/components/StatusMenu';

const anchor = {
  left: 100,
  top: 100,
  bottom: 120,
  right: 200,
  width: 100,
  height: 20,
  x: 100,
  y: 100,
  toJSON: () => ({}),
} as DOMRect;
const open = (status: 'pending' | 'confirmed' | 'arrived') =>
  render(
    <StatusMenu
      appointment={{ ...seed.appointments[1], status }}
      rangeLabel="11:00–12:00"
      anchor={anchor}
      mobile={false}
      onPick={vi.fn()}
      onClose={vi.fn()}
    />,
  );
const option = (name: RegExp) => screen.getByRole('menuitemradio', { name }) as HTMLButtonElement;

describe('StatusMenu — ลำดับสถานะทีละขั้น', () => {
  it('รอยืนยัน: ไป "ยืนยันแล้ว" ได้ แต่ข้ามไป "มาแล้ว" ไม่ได้', () => {
    open('pending');
    expect(option(/^ยืนยันแล้ว/).disabled).toBe(false);
    expect(option(/^มาแล้ว/).disabled).toBe(true);
    expect(screen.getByText('ต้องเป็น “ยืนยันแล้ว” ก่อน')).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: /ยกเลิกนัดนี้/ })).toBeTruthy();
  });

  it('มาแล้ว: เป็นสถานะสุดท้าย ยกเลิกไม่ได้', () => {
    open('arrived');
    expect(option(/^รอยืนยัน/).disabled).toBe(true);
    expect(option(/^ยืนยันแล้ว/).disabled).toBe(true);
    expect(screen.queryByRole('menuitem', { name: /ยกเลิกนัดนี้/ })).toBeNull();
    expect(screen.getByText('ลูกค้ามาถึงแล้ว ยกเลิกนัดนี้ไม่ได้')).toBeTruthy();
  });
});
