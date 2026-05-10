'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Clock3, Globe2, Video } from 'lucide-react';

export type BookingSlotItem = {
  startAt: string;
  endAt?: string;
};

type SurfaceMessage = {
  tone: 'success' | 'error' | 'neutral';
  text: string;
};

type PackageStat = {
  label: string;
  value: string | number;
};

type BaseProps = {
  title: string;
  description: string;
  durationLabel: string;
  timezone: string;
  slots: BookingSlotItem[];
  messages?: SurfaceMessage[];
  currentBookingLabel?: string;
  packageStats?: PackageStat[];
  footerNote?: string;
};

type PackageBookingSurfaceProps = BaseProps & {
  flow: 'package';
  token: string;
  bookingId?: string;
  mode: 'book' | 'reschedule';
};

type DiagnosticBookingSurfaceProps = BaseProps & {
  flow: 'diagnostic';
};

export type BookingSurfaceProps = PackageBookingSurfaceProps | DiagnosticBookingSurfaceProps;

type DayGroup = {
  key: string;
  date: Date;
  slots: BookingSlotItem[];
};

type MonthView = {
  key: string;
  year: number;
  month: number;
  label: string;
};

type TimeFormat = '12h' | '24h';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const timezoneOptions = [
  'Europe/Bucharest',
  'Europe/London',
  'Europe/Paris',
  'Europe/Rome',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
];

function zonedParts(date: Date, timezone: string) {
  const values = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  );

  return {
    year: Number(values.year),
    month: Number(values.month),
    day: Number(values.day),
    hour: Number(values.hour),
    minute: Number(values.minute),
  };
}

function zonedDateKey(date: Date, timezone: string): string {
  const parts = zonedParts(date, timezone);
  return [parts.year, String(parts.month).padStart(2, '0'), String(parts.day).padStart(2, '0')].join('-');
}

function localDateFromKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12);
}

function groupSlots(slots: BookingSlotItem[], timezone: string): DayGroup[] {
  const groups = new Map<string, BookingSlotItem[]>();
  for (const slot of slots) {
    const key = zonedDateKey(new Date(slot.startAt), timezone);
    const items = groups.get(key) ?? [];
    items.push(slot);
    groups.set(key, items);
  }

  return [...groups.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, items]) => ({
      key,
      date: localDateFromKey(key),
      slots: items.sort((left, right) => left.startAt.localeCompare(right.startAt)),
    }));
}

function monthViews(days: DayGroup[]): MonthView[] {
  const views = new Map<string, MonthView>();
  for (const day of days) {
    const key = `${day.date.getFullYear()}-${day.date.getMonth()}`;
    if (!views.has(key)) {
      views.set(key, {
        key,
        year: day.date.getFullYear(),
        month: day.date.getMonth(),
        label: new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(day.date),
      });
    }
  }
  return [...views.values()];
}

function formatTime(iso: string, timezone: string, timeFormat: TimeFormat = '12h'): string {
  return new Intl.DateTimeFormat('en', {
    hour: timeFormat === '24h' ? '2-digit' : 'numeric',
    minute: '2-digit',
    hourCycle: timeFormat === '24h' ? 'h23' : undefined,
    timeZone: timezone,
  })
    .format(new Date(iso))
    .replace(/\b(am|pm)\b/i, (match) => match.toUpperCase());
}

function formatDateLine(date: Date): string {
  return new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(date);
}

function formatTimezoneLabel(timezone: string): string {
  return timezone.replace(/_/g, ' ');
}

function formatTimezoneOptionLabel(timezone: string): string {
  const offsetPart = new Intl.DateTimeFormat('en', {
    timeZone: timezone,
    timeZoneName: 'shortOffset',
  })
    .formatToParts(new Date())
    .find((part) => part.type === 'timeZoneName')?.value ?? 'GMT';

  return `${formatTimezoneLabel(timezone)} (${offsetPart})`;
}

function calendarCells(view: MonthView): Array<Date | null> {
  const first = new Date(view.year, view.month, 1);
  const last = new Date(view.year, view.month + 1, 0);
  const cells: Array<Date | null> = [];

  for (let index = 0; index < first.getDay(); index += 1) cells.push(null);
  for (let day = 1; day <= last.getDate(); day += 1) cells.push(new Date(view.year, view.month, day, 12));
  while (cells.length % 7 !== 0) cells.push(null);

  return cells;
}

function StudioMark() {
  return (
    <div className="vc-studio-mark">
      <Image src="/vocality-portrait.png" alt="Vocality" width={34} height={34} priority />
    </div>
  );
}

function MetaRow({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="vc-meta-row">
      <span>{icon}</span>
      <span>{children}</span>
    </div>
  );
}

function TimezonePicker({ timezone, setTimezone }: { timezone: string; setTimezone: (timezone: string) => void }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selectedLabel = formatTimezoneOptionLabel(timezone);

  useEffect(() => {
    if (!open) return;

    function closeOnOutsidePointer(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false);
    }

    document.addEventListener('pointerdown', closeOnOutsidePointer);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div className="vc-tz-picker" ref={rootRef}>
      <button
        type="button"
        className="vc-tz-control"
        aria-label={`Timezone, ${selectedLabel}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{selectedLabel}</span>
        <ChevronDown size={12} aria-hidden="true" />
      </button>
      {open ? (
        <div className="vc-tz-menu" role="listbox" aria-label="Timezone">
          {timezoneOptions.map((option) => {
            const optionLabel = formatTimezoneOptionLabel(option);
            const selected = option === timezone;
            return (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={selected}
                className={`vc-tz-option ${selected ? 'is-selected' : ''}`}
                onClick={() => {
                  setTimezone(option);
                  setOpen(false);
                }}
              >
                {optionLabel}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function MessageList({ messages }: { messages: SurfaceMessage[] }) {
  if (messages.length === 0) return null;

  return (
    <div className="vc-message-stack">
      {messages.map((message) => (
        <div key={`${message.tone}-${message.text}`} className={`vc-message vc-message-${message.tone}`}>
          <AlertCircle size={14} aria-hidden="true" />
          <span>{message.text}</span>
        </div>
      ))}
    </div>
  );
}

function SummaryColumn({
  title,
  description,
  durationLabel,
  timezone,
  packageStats,
  currentBookingLabel,
  footerNote,
  setTimezone,
}: {
  title: string;
  description: string;
  durationLabel: string;
  timezone: string;
  packageStats?: PackageStat[];
  currentBookingLabel?: string;
  footerNote?: string;
  setTimezone?: (timezone: string) => void;
}) {
  return (
    <section className="vc-summary-column" aria-label="Session summary">
      <div className="vc-studio-row">
        <StudioMark />
        <span>Ionuț Roșu</span>
      </div>

      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      <div className="vc-meta-stack">
        <MetaRow icon={<Clock3 size={13} aria-hidden="true" />}>{durationLabel}</MetaRow>
        <MetaRow icon={<Video size={13} aria-hidden="true" />}>Private online session</MetaRow>
        <MetaRow icon={<Globe2 size={13} aria-hidden="true" />}>
          {setTimezone ? (
            <TimezonePicker timezone={timezone} setTimezone={setTimezone} />
          ) : (
            formatTimezoneLabel(timezone)
          )}
        </MetaRow>
      </div>

      {currentBookingLabel ? (
        <div className="vc-current-booking">
          <span>Current booking</span>
          <strong>{currentBookingLabel}</strong>
        </div>
      ) : null}

      {packageStats && packageStats.length > 0 ? (
        <dl className="vc-stat-grid">
          {packageStats.map((stat) => (
            <div key={stat.label}>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      <div className="vc-summary-spacer" />
      {footerNote ? <p className="vc-footer-note">{footerNote}</p> : null}
    </section>
  );
}

function CalendarColumn({
  days,
  timezone,
  selectedDayKey,
  selectedMonthIndex,
  setSelectedMonthIndex,
  selectDay,
}: {
  days: DayGroup[];
  timezone: string;
  selectedDayKey: string | null;
  selectedMonthIndex: number;
  setSelectedMonthIndex: (index: number) => void;
  selectDay: (key: string) => void;
}) {
  const dayMap = new Map(days.map((day) => [day.key, day]));
  const views = monthViews(days);
  const view = views[selectedMonthIndex] ?? views[0];
  const todayKey = zonedDateKey(new Date(), timezone);

  if (!view) {
    return (
      <section className="vc-calendar-column" aria-label="Calendar">
        <div className="vc-empty-state">
          <strong>No available times found.</strong>
          <span>Check back later or contact Ionuț directly.</span>
        </div>
      </section>
    );
  }

  return (
    <section className="vc-calendar-column" aria-label="Calendar">
      <div className="vc-calendar-header">
        <h2>{view.label}</h2>
        <div>
          <button type="button" className="vc-nav-button" aria-label="Previous month" disabled={selectedMonthIndex === 0} onClick={() => setSelectedMonthIndex(Math.max(0, selectedMonthIndex - 1))}>
            <ChevronLeft size={15} aria-hidden="true" />
          </button>
          <button type="button" className="vc-nav-button" aria-label="Next month" disabled={selectedMonthIndex >= views.length - 1} onClick={() => setSelectedMonthIndex(Math.min(views.length - 1, selectedMonthIndex + 1))}>
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="vc-weekdays">
        {weekdays.map((weekday) => <span key={weekday}>{weekday}</span>)}
      </div>

      <div className="vc-day-grid">
        {calendarCells(view).map((date, index) => {
          if (!date) return <span key={`empty-${index}`} />;
          const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
          const available = dayMap.has(key);
          const selected = key === selectedDayKey;
          const today = key === todayKey;
          return (
            <button
              key={key}
              type="button"
              className={`vc-day-button ${available ? 'is-available' : 'is-off'} ${selected ? 'is-selected' : ''} ${today ? 'is-today' : ''}`}
              disabled={!available}
              aria-pressed={selected}
              aria-current={today ? 'date' : undefined}
              onClick={() => selectDay(key)}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function PackageTimeButton({ slot, timezone, timeFormat, props }: { slot: BookingSlotItem; timezone: string; timeFormat: TimeFormat; props: PackageBookingSurfaceProps }) {
  const label = props.mode === 'reschedule' ? 'Reschedule session' : 'Book session';
  const timeLabel = formatTime(slot.startAt, timezone, timeFormat);

  return (
    <form action="#">
      <input type="hidden" name="token" value={props.token} />
      {props.bookingId ? <input type="hidden" name="bookingId" value={props.bookingId} /> : null}
      <input type="hidden" name="startAt" value={slot.startAt} />
      <button type="submit" className="vc-time-button" aria-label={`${label} at ${timeLabel}`}>
        <span>{timeLabel}</span>
      </button>
    </form>
  );
}

function DiagnosticDetails({ selectedSlot, timezone, back }: { selectedSlot: BookingSlotItem; timezone: string; back: () => void }) {
  return (
    <form action="#" className="vc-details-form">
      <button type="button" className="vc-back-button" onClick={back}>
        <ChevronLeft size={14} aria-hidden="true" />
        Change time
      </button>
      <div>
        <h2>{formatDateLine(new Date(selectedSlot.startAt))} · {formatTime(selectedSlot.startAt, timezone)}</h2>
        <p>25 minutes · Private online · {formatTimezoneLabel(timezone)}</p>
      </div>
      <input type="hidden" name="startAt" value={selectedSlot.startAt} />
      <input type="hidden" name="leadTimezone" value={timezone} />
      <label>
        <span>Name</span>
        <input name="leadName" required minLength={2} autoComplete="name" placeholder="Your full name" />
      </label>
      <label>
        <span>Email</span>
        <input name="leadEmail" required type="email" autoComplete="email" placeholder="you@domain.com" />
      </label>
      <button type="submit" className="vc-primary-button">
        Continue to payment
        <ArrowRight size={15} aria-hidden="true" />
      </button>
      <p className="vc-form-note">Secure checkout opens next. Your calendar is only confirmed after payment.</p>
    </form>
  );
}

function TimeColumn({
  selectedDay,
  timezone,
  props,
  timeFormat,
  setTimeFormat,
  selectDiagnosticSlot,
}: {
  selectedDay: DayGroup | undefined;
  timezone: string;
  props: BookingSurfaceProps;
  timeFormat: TimeFormat;
  setTimeFormat: (format: TimeFormat) => void;
  selectDiagnosticSlot: (slot: BookingSlotItem) => void;
}) {
  return (
    <section className="vc-times-column" aria-label="Available times">
      <div className="vc-times-header">
        <h2>{selectedDay ? formatDateLine(selectedDay.date) : 'Pick a date'}</h2>
        <div className="vc-time-format-toggle" aria-label="Time format">
          {(['12h', '24h'] as const).map((format) => (
            <button key={format} type="button" className={timeFormat === format ? 'is-selected' : ''} aria-pressed={timeFormat === format} onClick={() => setTimeFormat(format)}>
              {format}
            </button>
          ))}
        </div>
      </div>
      {!selectedDay ? (
        <div className="vc-empty-state compact">
          <strong>Select a date</strong>
          <span>Available times will appear here.</span>
        </div>
      ) : (
        <div className="vc-times-list">
          {selectedDay.slots.map((slot) => (
            props.flow === 'package' ? (
              <PackageTimeButton key={slot.startAt} slot={slot} timezone={timezone} timeFormat={timeFormat} props={props} />
            ) : (
              <button key={slot.startAt} type="button" className="vc-time-button" aria-label={`Select ${formatTime(slot.startAt, timezone, timeFormat)}`} onClick={() => selectDiagnosticSlot(slot)}>
                <span>{formatTime(slot.startAt, timezone, timeFormat)}</span>
              </button>
            )
          ))}
        </div>
      )}
    </section>
  );
}

export function BookingSurface(props: BookingSurfaceProps) {
  const [timezone, setTimezone] = useState(props.timezone);
  const days = useMemo(() => groupSlots(props.slots, timezone), [props.slots, timezone]);
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null);
  const [selectedMonthIndex, setSelectedMonthIndex] = useState(0);
  const [diagnosticSlot, setDiagnosticSlot] = useState<BookingSlotItem | null>(null);
  const [timeFormat, setTimeFormat] = useState<TimeFormat>('12h');

  const normalizedSelectedDayKey = days.some((day) => day.key === selectedDayKey) ? selectedDayKey : null;
  const selectedDay = days.find((day) => day.key === normalizedSelectedDayKey);
  const compactDetails = props.flow === 'diagnostic' && diagnosticSlot;
  const messages = props.messages ?? [];

  return (
    <main className="vc-root">
      <div className="vc-bg" />
      <div className="vc-shell">
        <div className={`vc-surface ${compactDetails ? 'is-compact' : selectedDay ? 'has-times' : 'no-times'}`}>
          <SummaryColumn
            title={props.title}
            description={props.description}
            durationLabel={props.durationLabel}
            timezone={timezone}
            setTimezone={props.flow === 'diagnostic' ? setTimezone : undefined}
            packageStats={props.packageStats}
            currentBookingLabel={props.currentBookingLabel}
            footerNote={props.footerNote}
          />
          <div className="vc-divider vertical" />
          <div className="vc-main-column">
            <MessageList messages={messages} />
            {compactDetails ? (
              <div className="vc-view-panel" key="details">
                <DiagnosticDetails selectedSlot={diagnosticSlot} timezone={timezone} back={() => setDiagnosticSlot(null)} />
              </div>
            ) : (
              <div className="vc-picker-grid vc-view-panel" key="picker">
                <CalendarColumn
                  days={days}
                  timezone={timezone}
                  selectedDayKey={normalizedSelectedDayKey}
                  selectedMonthIndex={selectedMonthIndex}
                  setSelectedMonthIndex={setSelectedMonthIndex}
                  selectDay={(key) => {
                    setSelectedDayKey(key);
                    const monthIndex = monthViews(days).findIndex((view) => view.key === `${localDateFromKey(key).getFullYear()}-${localDateFromKey(key).getMonth()}`);
                    if (monthIndex >= 0) setSelectedMonthIndex(monthIndex);
                  }}
                />
                {selectedDay ? <div className="vc-divider vertical times-divider" /> : null}
                {selectedDay ? <TimeColumn selectedDay={selectedDay} timezone={timezone} timeFormat={timeFormat} setTimeFormat={setTimeFormat} props={props} selectDiagnosticSlot={setDiagnosticSlot} /> : null}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export function BookingNoticePage({ title, message, renewalUrl }: { title: string; message: string; renewalUrl?: string | null }) {
  return (
    <main className="vc-root">
      <div className="vc-bg" />
      <div className="vc-shell">
        <div className="vc-notice-card">
          <div className="vc-notice-icon"><Check size={18} aria-hidden="true" /></div>
          <h1>{title}</h1>
          <p>{message}</p>
          {renewalUrl ? <a className="vc-primary-link" href={renewalUrl}>Renew package</a> : null}
        </div>
      </div>
    </main>
  );
}

