'use client';
import { useState } from 'react';
import { CLINIC_CLOSE, CLINIC_OPEN } from '@/features/appointments/domain/time';
import { STATUS_HINT, STATUS_LABEL } from '@/features/appointments/domain/types';
import { Icon } from '@/components/ui/icons';
import { PanelHead } from './shared';

const MOCK_MODES: { mode: string | null; label: string; desc: string }[] = [
  { mode: null, label: 'ปกติ', desc: 'API ตอบภายใน ~0.3 วินาที' },
  { mode: 'slow', label: 'ช้า', desc: 'หน่วง 2.5 วินาที ดูหน้ากำลังโหลด' },
  { mode: 'error', label: 'ล้มครั้งแรก', desc: 'โหลดครั้งแรกได้ HTTP 500 แล้วลองใหม่สำเร็จ' },
  { mode: 'down', label: 'ล่มตลอด', desc: 'โหลดข้อมูลไม่สำเร็จทุกครั้ง' },
  { mode: 'save-error', label: 'บันทึกไม่ได้', desc: 'อ่านได้ แต่บันทึก/เปลี่ยนสถานะได้ HTTP 500' },
  { mode: 'empty', label: 'ไม่มีนัดเลย', desc: 'ระบบยังไม่มีนัด ดูหน้าว่างทุกหน้า' },
];

export function SettingsPage({
  collapsed,
  setCollapsed,
  onReset,
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  onReset: () => Promise<void>;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);
  const current =
    typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('mock');
  const hrefFor = (mode: string | null) => {
    const hash = typeof window === 'undefined' ? '' : window.location.hash;
    return `${mode ? `?mock=${mode}` : '?'}${hash}`;
  };

  return (
    <div className="grid-2">
      <div className="stack">
        <section className="panel">
          <PanelHead title="เมนูด้านข้าง" sub="ย่อเหลือแต่ไอคอนเพื่อให้ตารางกว้างขึ้น (จอตั้งแต่ 1200px)" />
          <div className="setting-row">
            <span>
              <b>ย่อเมนูด้านข้าง</b>
              <small>หรือกดปุ่มไอคอนแผงเมนูที่หัวเมนูก็ได้ ระบบจำค่าไว้ในเบราว์เซอร์นี้</small>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={collapsed}
              className={`switch${collapsed ? ' is-on' : ''}`}
              onClick={() => setCollapsed(!collapsed)}
            >
              <span className="sr-only">ย่อเมนูด้านข้าง</span>
            </button>
          </div>
        </section>

        <section className="panel">
          <PanelHead title="กฎการนัด" sub="ใช้ตรวจทั้งในฟอร์มและใน API" />
          <ul className="rules">
            <li>
              เวลาเปิดคลินิก{' '}
              <b className="num">
                {CLINIC_OPEN}–{CLINIC_CLOSE}
              </b>{' '}
              นัดต้องจบไม่เกิน {CLINIC_CLOSE}
            </li>
            <li>เบอร์โทร 10 หลัก ขึ้นต้นด้วย 0</li>
            <li>เลือกวันหรือเวลาที่ผ่านไปแล้วไม่ได้</li>
            <li>แพทย์คนเดียวกันมีนัดทับกันไม่ได้ (ไม่นับนัดที่ยกเลิก จบพอดีกับเวลาเริ่มไม่ถือว่าทับ)</li>
            <li>
              สถานะเปลี่ยนทีละขั้น:{' '}
              {(['pending', 'confirmed', 'arrived'] as const).map((s, i) => (
                <span key={s}>
                  {i > 0 && ' → '}
                  <span title={STATUS_HINT[s]}>{STATUS_LABEL[s]}</span>
                </span>
              ))}{' '}
              ยกเลิกได้ก่อนลูกค้ามาถึง และต้องยืนยันก่อน
            </li>
          </ul>
        </section>
      </div>

      <div className="stack">
        <section className="panel">
          <PanelHead
            title="จำลองการทำงานของ API"
            sub="สลับเพื่อดูหน้ากำลังโหลด / error ได้โดยไม่ต้องแก้โค้ด"
          />
          <div className="panel-list">
            {MOCK_MODES.map((m) => {
              const on = (current ?? null) === m.mode;
              return (
                <a
                  key={m.label}
                  href={hrefFor(m.mode)}
                  className={`mock-opt${on ? ' is-on' : ''}`}
                  aria-current={on ? 'true' : undefined}
                >
                  <span className={`radio-dot${on ? ' is-on' : ''}`} />
                  <span>
                    <b>{m.label}</b>
                    <small>{m.desc}</small>
                  </span>
                  {m.mode && <code>?mock={m.mode}</code>}
                </a>
              );
            })}
          </div>
        </section>

        <section className="panel">
          <PanelHead
            title="ข้อมูลตัวอย่าง"
            sub="ข้อมูลเก็บในหน่วยความจำของเซิร์ฟเวอร์ รีสตาร์ตแล้วจะกลับเป็นค่าเริ่มต้น"
          />
          <div className="setting-row">
            <span>
              <b>รีเซ็ตข้อมูลตัวอย่าง</b>
              <small>ลบนัดที่เพิ่ม/เปลี่ยนสถานะไว้ทั้งหมด แล้วกลับไปเป็นข้อมูลตั้งต้นจากโจทย์</small>
            </span>
            {confirmReset ? (
              <span className="row-actions">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => setConfirmReset(false)}
                  disabled={resetting}
                >
                  ไม่รีเซ็ต
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  aria-busy={resetting}
                  disabled={resetting}
                  onClick={async () => {
                    setResetting(true);
                    try {
                      await onReset();
                      setConfirmReset(false);
                    } finally {
                      setResetting(false);
                    }
                  }}
                >
                  {resetting ? 'กำลังรีเซ็ต...' : 'ยืนยันรีเซ็ต'}
                </button>
              </span>
            ) : (
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setConfirmReset(true)}
              >
                <Icon name="refresh" size={14} /> รีเซ็ต
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
