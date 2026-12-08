'use client';
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { NAV, type Tab } from '@/components/layout/nav';
import { PageHeader } from '@/components/layout/PageHeader';
import { Sidebar } from '@/components/layout/Sidebar';
import { useTab } from '@/components/layout/useTab';
import { Icon } from '@/components/ui/icons';
import { Popover, Sheet } from '@/components/ui/Overlay';
import { Toast, useToast } from '@/components/ui/Toast';
import { AppointmentForm } from '@/features/appointments/components/AppointmentForm';
import { AppointmentsView } from '@/features/appointments/components/AppointmentsView';
import { Calendar } from '@/features/appointments/components/Calendar';
import { CancelDialog } from '@/features/appointments/components/CancelDialog';
import { FilterSheet } from '@/features/appointments/components/FilterSheet';
import { BellButton, NotifyPanel } from '@/features/appointments/components/NotifyPanel';
import { ErrorState, SkeletonText } from '@/features/appointments/components/States';
import { StatusMenu } from '@/features/appointments/components/StatusMenu';
import { pickDefaultDate } from '@/features/appointments/domain/default-date';
import {
  appointmentsOn,
  busyDates,
  type StatusFilter,
} from '@/features/appointments/domain/filters';
import { formatDateDots, formatDateLong } from '@/features/appointments/domain/format';
import { pendingUpcoming } from '@/features/appointments/domain/insights';
import { appointmentEnd } from '@/features/appointments/domain/overlap';
import { toRowView, type RowView } from '@/features/appointments/domain/row-view';
import { bangkokDate, bangkokTime } from '@/features/appointments/domain/time';
import type { Appointment, AppointmentDraft } from '@/features/appointments/domain/types';
import { useClinic } from '@/features/appointments/hooks/useClinic';
import { useStatusActions } from '@/features/appointments/hooks/useStatusActions';
import { CustomersPage } from '@/features/dashboard/components/CustomersPage';
import { DoctorsPage } from '@/features/dashboard/components/DoctorsPage';
import { OverviewPage } from '@/features/dashboard/components/OverviewPage';
import {
  CustomersSkeleton,
  DoctorsSkeleton,
  OverviewSkeleton,
  TreatmentsSkeleton,
} from '@/features/dashboard/components/PageSkeletons';
import { SettingsPage } from '@/features/dashboard/components/SettingsPage';
import { TreatmentsPage } from '@/features/dashboard/components/TreatmentsPage';
import type { FormPreset, GoOptions, PageProps } from '@/features/dashboard/types';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { useNow } from '@/hooks/useNow';
import { useStoredFlag } from '@/hooks/useStoredFlag';

const PAGE_SKELETONS = {
  overview: OverviewSkeleton,
  customers: CustomersSkeleton,
  doctors: DoctorsSkeleton,
  treatments: TreatmentsSkeleton,
} as const;

const DATA_PAGES = {
  overview: OverviewPage,
  customers: CustomersPage,
  doctors: DoctorsPage,
  treatments: TreatmentsPage,
} as const;

/** หาแถวที่มองเห็นอยู่ (ตารางบน desktop หรือการ์ดบนมือถือ) แล้วเลื่อนไปให้อยู่กลางจอ */
function scrollToAppointment(id: string) {
  const els = [document.getElementById(`appt-${id}`), document.getElementById(`card-${id}`)];
  const target = els.find((e) => e && e.offsetParent !== null) ?? els.find(Boolean);
  target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

/**
 * โครงหลักของแอป: sidebar + หน้าตามแท็บ + overlay ทั้งหมด
 * เก็บ state ที่หลายหน้าใช้ร่วมกัน (วันที่/ตัวกรอง/ฟอร์ม/เมนูสถานะ) ส่วนตรรกะของแต่ละเรื่องอยู่ใน hook และ domain
 */
export function ClinicApp() {
  const clinic = useClinic();
  const { data, state } = clinic;
  const ready = state.kind === 'ready';
  const mobile = useIsMobile();
  const now = useNow();
  const [today] = useState(() => bangkokDate(Date.now()));

  // วันที่ที่ผู้ใช้เลือก; ยังไม่เลือก = เลือกวันเริ่มต้นให้ครั้งเดียวตอนข้อมูลพร้อม (ปรับ state ระหว่าง render ตามแนวทางของ React)
  const [pickedDate, setDate] = useState<string | null>(null);
  if (pickedDate === null && ready) {
    const fromUrl = new URLSearchParams(window.location.search).get('date');
    setDate(pickDefaultDate(data.appointments, today, fromUrl));
  }
  const date = pickedDate ?? today;
  // ยังไม่รู้วันเริ่มต้นจนกว่าข้อมูลจะมา: แสดง skeleton แทนวันที่ เพื่อไม่ให้เห็นวันนี้แล้วกระโดดไปวันอื่น
  const dateKnown = pickedDate !== null || state.kind !== 'loading';
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');

  const [tab, setTabState] = useTab();
  const [collapsed, setCollapsed] = useStoredFlag('akkra:sidebar-collapsed');
  const [navOpen, setNavOpen] = useState(false);
  const [menu, setMenu] = useState<{ row: RowView; anchor: DOMRect } | null>(null);
  const [form, setForm] = useState<{ preset?: FormPreset } | null>(null);
  const [calendarAnchor, setCalendarAnchor] = useState<DOMRect | null>(null);
  const [filterSheet, setFilterSheet] = useState(false);
  const [notify, setNotify] = useState<DOMRect | null>(null);
  const [highlight, setHighlight] = useState<string | null>(null);
  const toast = useToast();
  const actions = useStatusActions(clinic, toast.show);

  useEffect(() => {
    if (!highlight) return;
    const t = setTimeout(() => setHighlight(null), 8000);
    return () => clearTimeout(t);
  }, [highlight]);

  useEffect(() => {
    const label = NAV.find((n) => n.id === tab)?.label ?? '';
    document.title = `${label} · AKKRA clinic`;
  }, [tab]);

  const setTab = useCallback(
    (next: Tab) => {
      setTabState(next);
      setNavOpen(false);
      setMenu(null);
      window.scrollTo({ top: 0 });
    },
    [setTabState],
  );

  const busy = useMemo(() => busyDates(data.appointments), [data.appointments]);
  const dayTotal = useMemo(
    () => appointmentsOn(data.appointments, date).length,
    [data.appointments, date],
  );
  const pending = useMemo(() => pendingUpcoming(data.appointments, now), [data.appointments, now]);
  const toRow = useCallback((a: Appointment) => toRowView(a, data), [data]);

  const focusAppointment = (id: string) => {
    setHighlight(id);
    requestAnimationFrame(() => setTimeout(() => scrollToAppointment(id), 80));
  };

  const openForm = (preset?: FormPreset) => {
    if (preset?.date) setDate(preset.date);
    setForm({ preset });
  };
  const openMenu = (row: RowView, el: HTMLElement) =>
    setMenu({ row, anchor: el.getBoundingClientRect() });

  const goAppointments = (opts: GoOptions) => {
    setTab('appointments');
    if (opts.date) setDate(opts.date);
    setQuery(opts.query ?? '');
    setStatus(opts.status ?? 'all');
    setNotify(null);
    if (opts.highlight) focusAppointment(opts.highlight);
  };

  async function handleCreate(draft: AppointmentDraft) {
    const created = await clinic.create(draft);
    const t = data.treatments.find((x) => x.id === created.treatmentId);
    setForm(null);
    goAppointments({ date: bangkokDate(created.start) });
    focusAppointment(created.id);
    toast.show({
      tone: 'success',
      title: 'บันทึกนัดแล้ว',
      desc: `${created.customerName} · ${t?.name ?? ''} · ${bangkokTime(created.start)}–${bangkokTime(appointmentEnd(created, data.treatments))}`,
      action: { label: 'ดูนัด', onClick: () => scrollToAppointment(created.id) },
    });
  }

  async function handleReset() {
    try {
      await clinic.reset();
      toast.show({
        tone: 'success',
        title: 'รีเซ็ตข้อมูลตัวอย่างแล้ว',
        desc: 'นัดทั้งหมดกลับเป็นข้อมูลตั้งต้นจากโจทย์',
      });
    } catch (e) {
      toast.show({
        tone: 'error',
        title: 'รีเซ็ตไม่สำเร็จ',
        desc: e instanceof Error ? e.message : undefined,
      });
    }
  }

  const header = (eyebrow: string, title: string, sub?: string, subNeedsData = false) => (
    <PageHeader
      eyebrow={eyebrow}
      dateLabel={dateKnown ? formatDateDots(date) : <SkeletonText width={64} height={10} />}
      title={title}
      sub={subNeedsData && !dateKnown ? <SkeletonText width={150} height={14} /> : sub}
      addDisabled={!ready}
      loading={state.kind === 'loading'}
      onAdd={() => openForm()}
      onOpenNav={() => setNavOpen(true)}
      bell={
        state.kind === 'loading' ? (
          <span className="skel skel-round" style={{ width: 44, height: 44 }} aria-hidden="true" />
        ) : (
          <BellButton
            pendingCount={pending.length}
            showBadge={ready && pending.length > 0}
            expanded={Boolean(notify)}
            onOpen={(el) => setNotify(el.getBoundingClientRect())}
          />
        )
      }
    />
  );

  const pageProps: PageProps = {
    data,
    now,
    today,
    date,
    mobile,
    setDate,
    openCalendar: (el) => setCalendarAnchor(el.getBoundingClientRect()),
    goAppointments,
    openForm,
    onStatus: openMenu,
    menuId: menu?.row.appt.id ?? null,
    toRow,
  };

  function otherPage(current: Exclude<Tab, 'appointments'>) {
    const nav = NAV.find((n) => n.id === current)!;
    const subs: Record<typeof current, string> = {
      overview: formatDateLong(date),
      customers: 'รายชื่อจากประวัติการนัด',
      doctors: formatDateLong(date),
      treatments: `${data.treatments.length} รายการ`,
      settings: 'การแสดงผลและข้อมูลทดสอบ',
    };
    let body: ReactNode;
    if (current === 'settings') {
      body = (
        <SettingsPage collapsed={collapsed} setCollapsed={setCollapsed} onReset={handleReset} />
      );
    } else if (state.kind === 'loading') {
      const Skeleton = PAGE_SKELETONS[current];
      body = <Skeleton />;
    } else if (state.kind === 'error') {
      body = (
        <section className="panel">
          <ErrorState
            meta={`HTTP ${state.error.status || '—'}  ·  GET ${state.error.url}  ·  ${bangkokTime(state.at)}`}
            onRetry={clinic.reload}
          />
        </section>
      );
    } else {
      const Page = DATA_PAGES[current];
      body = <Page {...pageProps} />;
    }
    return (
      <>
        {header(
          nav.eyebrow,
          current === 'overview' ? 'ภาพรวมคลินิก' : nav.label,
          subs[current],
          current === 'overview' || current === 'doctors' || current === 'treatments',
        )}
        {body}
      </>
    );
  }

  const notifyPanel = (
    <NotifyPanel
      state={state}
      pending={pending}
      treatments={data.treatments}
      onGo={goAppointments}
    />
  );

  return (
    <div className={`shell${navOpen ? ' is-nav-open' : ''}${collapsed ? ' is-collapsed' : ''}`}>
      <Sidebar
        tab={tab}
        count={ready ? dayTotal : null}
        countLoading={state.kind === 'loading'}
        loading={state.kind === 'loading'}
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        onClose={() => setNavOpen(false)}
        onTab={setTab}
      />
      {navOpen && <div className="nav-scrim" onClick={() => setNavOpen(false)} />}

      <main
        className="main"
        id="main-panel"
        role="tabpanel"
        aria-label={NAV.find((n) => n.id === tab)?.label}
      >
        <div className="main-inner">
          {tab === 'appointments' ? (
            <AppointmentsView
              clinic={clinic}
              header={header('FRONT DESK', 'ตารางนัดหมาย', formatDateLong(date), true)}
              dateKnown={dateKnown}
              mobile={mobile}
              today={today}
              now={now}
              date={date}
              query={query}
              status={status}
              setDate={setDate}
              setQuery={setQuery}
              setStatus={setStatus}
              highlight={highlight}
              menuId={menu?.row.appt.id ?? null}
              calendarOpen={Boolean(calendarAnchor)}
              onStatus={openMenu}
              onOpenForm={() => openForm()}
              onOpenCalendar={setCalendarAnchor}
              onOpenFilterSheet={() => setFilterSheet(true)}
            />
          ) : (
            otherPage(tab)
          )}
        </div>
      </main>

      {state.kind === 'loading' ? (
        <span className="skel skel-pill fab-skel" aria-hidden="true" />
      ) : (
        <button type="button" className="fab m-only" onClick={() => openForm()} disabled={!ready}>
          <Icon name="plus" size={18} />
          เพิ่มนัด
        </button>
      )}

      {/* ================= OVERLAYS ================= */}
      {calendarAnchor && (!mobile || tab !== 'appointments') && (
        <Popover
          anchor={calendarAnchor}
          width={340}
          offsetX={-19}
          onClose={() => setCalendarAnchor(null)}
        >
          <Calendar
            value={date}
            today={today}
            busy={busy}
            onSelect={(d) => {
              setDate(d);
              setCalendarAnchor(null);
            }}
          />
        </Popover>
      )}
      {filterSheet && mobile && (
        <FilterSheet
          appointments={data.appointments}
          date={date}
          status={status}
          query={query}
          today={today}
          busy={busy}
          onClose={() => setFilterSheet(false)}
          onApply={(d, s) => {
            setDate(d);
            setStatus(s);
            setFilterSheet(false);
          }}
        />
      )}
      {menu && (
        <StatusMenu
          appointment={menu.row.appt}
          rangeLabel={`${menu.row.start}–${menu.row.end}`}
          anchor={menu.anchor}
          mobile={mobile}
          onPick={(s) => {
            setMenu(null);
            void actions.pickStatus(menu.row, s);
          }}
          onClose={() => setMenu(null)}
        />
      )}
      {actions.cancel.row && (
        <CancelDialog
          appointment={actions.cancel.row.appt}
          doctor={actions.cancel.row.doctor}
          treatment={actions.cancel.row.treatment}
          start={actions.cancel.row.start}
          end={actions.cancel.row.end}
          mobile={mobile}
          busy={actions.cancel.busy}
          error={actions.cancel.error}
          onConfirm={(r) => void actions.confirmCancel(r)}
          onClose={actions.closeCancel}
        />
      )}
      {form && ready && (
        <AppointmentForm
          doctors={data.doctors}
          treatments={data.treatments}
          appointments={data.appointments}
          initialDate={date}
          today={today}
          busyDates={busy}
          mobile={mobile}
          preset={form.preset}
          onSubmit={handleCreate}
          onClose={() => setForm(null)}
        />
      )}
      {notify && !mobile && (
        <Popover anchor={notify} width={340} offsetX={-296} onClose={() => setNotify(null)}>
          {notifyPanel}
        </Popover>
      )}
      {notify && mobile && (
        <Sheet label="การแจ้งเตือน" onClose={() => setNotify(null)}>
          {notifyPanel}
        </Sheet>
      )}
      {toast.toast && <Toast key={toast.toast.id} toast={toast.toast} onClose={toast.dismiss} />}
    </div>
  );
}
