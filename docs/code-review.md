# รีวิวโค้ดแบบ senior frontend (เทียบกับ `akkraai-clinic`)

รีวิวเมื่อ 8 ธ.ค. 2569 โดยใช้โปรเจกต์ `akkraai-clinic` เดิมเป็นเกณฑ์ (อ่านอย่างเดียว ไม่ได้แก้) แล้วแก้ทุกข้อที่ควรแก้ก่อนส่งให้ senior ตรวจ

## สรุป

| เรื่อง            | ก่อนรีวิว                                                   | หลังแก้                                                                       | โปรเจกต์เดิม     |
| --------------- | -------------------------------------------------------- | --------------------------------------------------------------------------- | -------------- |
| โครงสร้างโฟลเดอร์ | แบ่งตามชนิดไฟล์ (`components/`, `domain/`, `lib/`)          | แบ่งตาม feature (`features/appointments/{api,components,domain,hooks}`)      | แบ่งตาม feature |
| ไฟล์ใหญ่สุด        | `AppointmentScreen.tsx` 792 บรรทัด, `Pages.tsx` 625 บรรทัด | ใหญ่สุด 444 บรรทัด (ฟอร์ม) ที่เหลือแยกเป็นไฟล์ละ 1 หน้าที่                              | ไฟล์ละ 1 หน้าที่   |
| ESLint          | ไม่มี                                                      | `eslint-config-next` (core-web-vitals + typescript), `--max-warnings 0` ผ่าน | เหมือนกัน        |
| Prettier        | ไม่มี                                                      | config เดียวกับโปรเจกต์เดิม, `format:check` ผ่าน                                 | มี              |
| TypeScript      | strict ผ่าน                                               | strict ผ่าน                                                                  | strict         |
| เทสต์            | 72                                                       | 83 (เพิ่มเทสต์ hook เปลี่ยนสถานะ และวันเริ่มต้น)                                     | 80             |
| UAT บนหน้าจอจริง  | ยังไม่มีรายงาน                                              | ผ่าน 34/34 ([UAT.md](./UAT.md))                                              | มีรายงาน        |

คำสั่งเช็กทั้งหมดรันผ่านแล้ว: `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm test`, `npm run build`

## สิ่งที่เจอและแก้แล้ว

### 1. Component ใหญ่เกินไป และถือ state ทุกอย่างไว้ที่เดียว

`AppointmentScreen.tsx` เดิมมี state 20 กว่าตัว มี JSX ของตาราง การ์ดมือถือ หัวหน้าเพจ แผงแจ้งเตือน และ logic เปลี่ยนสถานะรวมกันในไฟล์เดียว อ่านยากและเทสต์แยกส่วนไม่ได้

แยกเป็น

- `app/_components/ClinicApp.tsx` โครงแอป: sidebar + แท็บ + overlay และ state ที่หลายหน้าใช้ร่วมกัน
- `features/appointments/components/AppointmentsView.tsx` หน้าตารางนัด (การ์ดสรุป ตาราง การ์ดมือถือ)
- `features/appointments/components/NotifyPanel.tsx` กระดิ่งและแผงแจ้งเตือน
- `components/layout/PageHeader.tsx` หัวหน้าเพจ desktop/มือถือ
- `features/appointments/hooks/useStatusActions.ts` เปลี่ยนสถานะ ยืนยันยกเลิก ล็อกกันกดซ้ำ และโหลดใหม่เมื่อได้ 409 (มีเทสต์ 6 กรณี)
- `features/appointments/domain/default-date.ts` กติกาเลือกวันที่เปิดมาเจอ เป็นฟังก์ชันล้วน (มีเทสต์ 5 กรณี)
- `features/appointments/domain/row-view.ts` แปลงนัดเป็นข้อมูลสำหรับแสดงผล ใช้ร่วมกันทุกหน้า
- `components/ui/Toast.tsx` เพิ่ม `useToast()` ที่ปิดเองใน 6 วินาที

`Pages.tsx` แยกเป็นไฟล์ละหน้า (`OverviewPage`, `CustomersPage`, `DoctorsPage`, `TreatmentsPage`, `SettingsPage`) + `shared.tsx` และ type อยู่ที่ `features/dashboard/types.ts`

### 2. ESLint เจอ 5 error และ 2 warning (กฎ React 19 / React Compiler)

| จุด                                  | ปัญหา                                                                                                  | วิธีแก้                                                                                                                              |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `useClinic`                         | เรียก `setState` ตรง ๆ ใน effect (`void load()`) ทำให้ render ซ้อน และผลของ request เก่าอาจทับ request ใหม่ | effect ยิง fetch อย่างเดียว setState ใน callback ของ promise และมี flag `active` ทิ้งผลของรอบเก่า ส่วน `reload()` แค่ตั้ง loading แล้วเพิ่มตัวนับ |
| แท็บ (`#hash`)                       | copy ค่าจาก URL เข้า state ใน effect                                                                    | `useTab()` ใช้ `useSyncExternalStore` อ่านจาก URL ตรง ๆ (ฟัง `hashchange`/`popstate`)                                                |
| sidebar ย่อ/ขยาย                     | อ่าน localStorage แล้ว setState ใน effect                                                               | `useStoredFlag()` ใช้ `useSyncExternalStore` ไม่มี hydration mismatch                                                                |
| วันที่เริ่มต้น                            | setState ใน effect หลังข้อมูลโหลดเสร็จ                                                                    | ฟังก์ชันล้วน `pickDefaultDate()` + ปรับ state ระหว่าง render ครั้งเดียว ตามแนวทาง "adjusting state when a prop changes" ของ React          |
| `AppointmentForm`, `TreatmentsPage` | เรียก `Date.now()` ระหว่าง render (ผลไม่คงที่)                                                             | ใช้ `useNow()` ที่อัปเดตทุก 30 วินาที                                                                                                    |
| ปุ่มเลือกเวลา                          | `aria-invalid` บน `<button>` ซึ่ง role นี้ไม่รองรับ                                                         | เอาออก ข้อความ error ผูกด้วย `aria-describedby` อยู่แล้ว                                                                                |
| `AppointmentScreen`                 | ตัวแปรที่ไม่ได้ใช้ (`searched`)                                                                             | ลบออก                                                                                                                             |

### 3. เครื่องมือคุณภาพโค้ดไม่ครบ

เพิ่ม `eslint.config.mjs`, `.prettierrc.json` (ค่าเดียวกับโปรเจกต์เดิม), `.prettierignore` และ script `lint`, `format`, `format:check`, `typecheck` แล้ว format ทั้งโปรเจกต์หนึ่งรอบ

### 4. สภาพแวดล้อมของเทสต์

เดิมทุกไฟล์รันบน jsdom ตอนนี้ค่าเริ่มต้นเป็น `node` (เทสต์ domain เร็วขึ้น) และไฟล์เทสต์ component ประกาศ `// @vitest-environment jsdom` ที่หัวไฟล์ เหมือนโปรเจกต์เดิม

## สิ่งที่ดีอยู่แล้ว (ไม่ได้แก้)

- business logic เป็นฟังก์ชันล้วนใน `domain/` ใช้ชุดเดียวกันทั้งหน้าเว็บและ API (`validateDraft`, `findOverlap`, `canTransition`)
- เช็กเวลาทับแบบช่วงครึ่งเปิด `[start, end)` มีเทสต์ 17 กรณี รวมกรณีจบพอดีและนัดที่ยกเลิก ตามโจทย์เพิ่ม
- เวลาไทย `+07:00` แบบตายตัว ผลไม่ขึ้นกับ timezone ของเครื่อง
- API ตอบ HTTP ตรงความหมาย (201 / 409 เวลาชนหรือสถานะเปลี่ยนแล้ว / 422 ข้อมูลผิด / 500 จำลอง)
- Accessibility: input มี label, error ผูกด้วย `aria-describedby`, เมนูใช้ `menuitemradio`, dialog ปิดด้วย Esc และย้าย focus

## สิ่งที่ยังเหลือ (ตั้งใจไม่ทำในรอบนี้)

- **ชื่อไฟล์ component เป็น PascalCase** ส่วนโปรเจกต์เดิมใช้ kebab-case ทั้งสองแบบเป็นแนวทางที่ใช้กันทั่วไป และในโปรเจกต์นี้ใช้แบบเดียวกันทุกไฟล์ จึงไม่เปลี่ยนเพื่อไม่ให้ diff ใหญ่เกินจำเป็น
- **`AppointmentForm.tsx` 444 บรรทัด** ยังยาวแต่เป็นฟอร์มเดียวที่ทุกส่วนผูกกับ draft เดียวกัน ถ้าจะแยกต่อ ควรแยก `useAppointmentDraft()` ออกมาเป็น hook
- **ยังไม่มี E2E ใน repo** UAT รันด้วยสคริปต์ Playwright นอก repo ถ้าจะเพิ่มควรใช้ `@playwright/test` และรันใน CI
- **ยังไม่มี CI** (GitHub Actions) สำหรับรัน lint, typecheck, test และ build ทุก push
