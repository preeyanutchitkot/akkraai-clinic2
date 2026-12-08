// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Sidebar } from './Sidebar';

function setup(collapsed = false) {
  const props = { onTab: vi.fn(), onToggle: vi.fn(), onClose: vi.fn() };
  render(<Sidebar tab="appointments" count={6} collapsed={collapsed} {...props} />);
  return { ...props, user: userEvent.setup() };
}

describe('Sidebar — เมนูแท็บ', () => {
  it('แท็บที่เปิดอยู่ถูกเลือก และมีจำนวนนัด', () => {
    setup();
    const active = screen.getByRole('tab', { selected: true });
    expect(active.textContent).toContain('ตารางนัด');
    expect(active.textContent).toContain('6');
    expect(screen.getAllByRole('tab')).toHaveLength(6);
  });

  it('กดแท็บอื่น → เปลี่ยนหน้า', async () => {
    const { user, onTab } = setup();
    await user.click(screen.getByRole('tab', { name: /ลูกค้า/ }));
    expect(onTab).toHaveBeenCalledWith('customers');
  });

  it('ปุ่มย่อ/ขยายเมนู', async () => {
    const { user, onToggle } = setup();
    await user.click(screen.getByRole('button', { name: 'ย่อเมนู' }));
    expect(onToggle).toHaveBeenCalled();
  });

  it('ตอนย่อ ปุ่มเปลี่ยนเป็น "ขยายเมนู"', () => {
    setup(true);
    expect(screen.getByRole('button', { name: 'ขยายเมนู' }).getAttribute('aria-expanded')).toBe(
      'false',
    );
  });
});
