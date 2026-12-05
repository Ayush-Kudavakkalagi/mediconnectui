/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import { EmptyState } from '../../../shared/components/feedback';
import { formatDate } from '../../../shared/utils/formatters';
import {
  formatLocalIsoDate,
  parseTimeToMinutes,
} from '../../../shared/services/hospitalAppointmentService';
import AppointmentStatusBadge from './AppointmentStatusBadge';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const STATUS_DOT_CLASS = {
  Scheduled: 'dot-scheduled',
  Confirmed: 'dot-confirmed',
  'Checked In': 'dot-checked-in',
  'In Consultation': 'dot-in-consultation',
  Completed: 'dot-completed',
  Cancelled: 'dot-cancelled',
  'No Show': 'dot-no-show',
};

const AppointmentCalendar = ({
  appointments = [],
  onSelectAppointment,
  onBookForDate,
}) => {
  const todayIso = formatLocalIsoDate();
  const [calendarMode, setCalendarMode] = useState('month');
  const [cursorDate, setCursorDate] = useState(() => new Date());
  const [selectedIso, setSelectedIso] = useState(todayIso);

  const byDateMap = useMemo(() => {
    const map = new Map();
    appointments.forEach((appt) => {
      const key = appt.appointmentDate || appt.date;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(appt);
    });
    map.forEach((list) =>
      list.sort(
        (a, b) =>
          parseTimeToMinutes(a.startTime || a.time) -
          parseTimeToMinutes(b.startTime || b.time)
      )
    );
    return map;
  }, [appointments]);

  const navigateCursor = (delta) => {
    const next = new Date(cursorDate);
    if (calendarMode === 'month') {
      next.setMonth(next.getMonth() + delta);
    } else if (calendarMode === 'week') {
      next.setDate(next.getDate() + delta * 7);
    } else {
      next.setDate(next.getDate() + delta);
      setSelectedIso(formatLocalIsoDate(next));
    }
    setCursorDate(next);
  };

  const goToday = () => {
    const now = new Date();
    setCursorDate(now);
    setSelectedIso(formatLocalIsoDate(now));
  };

  const monthCells = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    const cells = [];
    for (let i = 0; i < 42; i += 1) {
      const cellDate = new Date(gridStart);
      cellDate.setDate(gridStart.getDate() + i);
      cells.push({
        iso: formatLocalIsoDate(cellDate),
        dayNum: cellDate.getDate(),
        inCurrentMonth: cellDate.getMonth() === month,
      });
    }
    return cells;
  }, [cursorDate]);

  const weekDays = useMemo(() => {
    const base = new Date(cursorDate);
    const day = base.getDay();
    const start = new Date(base);
    start.setDate(base.getDate() - day);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return {
        iso: formatLocalIsoDate(d),
        label: WEEKDAYS[d.getDay()],
        dayNum: d.getDate(),
        monthLabel: d.toLocaleDateString('en-IN', { month: 'short' }),
      };
    });
  }, [cursorDate]);

  const headerTitle = useMemo(() => {
    if (calendarMode === 'month') {
      return cursorDate.toLocaleDateString('en-IN', {
        month: 'long',
        year: 'numeric',
      });
    }
    if (calendarMode === 'week') {
      const first = weekDays[0];
      const last = weekDays[6];
      return `${first.monthLabel} ${first.dayNum} – ${last.monthLabel} ${last.dayNum}`;
    }
    return formatDate(selectedIso);
  }, [calendarMode, cursorDate, weekDays, selectedIso]);

  const selectedDayAppointments = useMemo(
    () => byDateMap.get(selectedIso) || [],
    [byDateMap, selectedIso]
  );

  return (
    <div className="hp-appt-cal-layout">
      <GlassCard className="hp-appt-cal-main">
        <div className="hp-appt-cal-toolbar">
          <div className="hp-appt-cal-nav">
            <button
              type="button"
              className="hp-appt-cal-icon-btn"
              aria-label="Previous period"
              onClick={() => navigateCursor(-1)}
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <h2 className="hp-appt-cal-title">{headerTitle}</h2>
            <button
              type="button"
              className="hp-appt-cal-icon-btn"
              aria-label="Next period"
              onClick={() => navigateCursor(1)}
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
            <Button size="sm" variant="glass" onClick={goToday}>
              Today
            </Button>
          </div>

          <div className="hp-appt-view-switch" role="group" aria-label="Calendar granularity">
            {['month', 'week', 'day'].map((mode) => (
              <button
                key={mode}
                type="button"
                className={`hp-appt-switch-btn ${calendarMode === mode ? 'is-active' : ''}`}
                onClick={() => setCalendarMode(mode)}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {calendarMode === 'month' && (
          <div className="hp-cal-month-wrap">
            <div className="hp-cal-weekdays">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="hp-cal-weekday-cell">
                  {wd}
                </div>
              ))}
            </div>
            <div className="hp-cal-month-grid">
              {monthCells.map((cell) => {
                const items = byDateMap.get(cell.iso) || [];
                const isSelected = cell.iso === selectedIso;
                const isToday = cell.iso === todayIso;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    className={`hp-cal-day-cell ${
                      !cell.inCurrentMonth ? 'is-outside' : ''
                    } ${isSelected ? 'is-selected' : ''} ${
                      isToday ? 'is-today' : ''
                    }`.trim()}
                    onClick={() => setSelectedIso(cell.iso)}
                  >
                    <div className="hp-cal-day-top">
                      <span>{cell.dayNum}</span>
                      {items.length > 0 && (
                        <small className="hp-cal-count-pill">{items.length}</small>
                      )}
                    </div>

                    <div className="hp-cal-day-items">
                      {items.slice(0, 2).map((appt) => (
                        <span
                          key={appt.id}
                          className={`hp-cal-event-chip ${
                            STATUS_DOT_CLASS[appt.status] || 'dot-scheduled'
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedIso(cell.iso);
                            onSelectAppointment(appt);
                          }}
                        >
                          {appt.startTime} · {appt.patientName.split(' ')[0]}
                        </span>
                      ))}
                      {items.length > 2 && (
                        <span className="hp-cal-more-chip">
                          +{items.length - 2} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {calendarMode === 'week' && (
          <div className="hp-cal-week-grid">
            {weekDays.map((day) => {
              const items = byDateMap.get(day.iso) || [];
              return (
                <div
                  key={day.iso}
                  className={`hp-cal-week-col ${
                    day.iso === selectedIso ? 'is-selected' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="hp-cal-week-col-head"
                    onClick={() => setSelectedIso(day.iso)}
                  >
                    <span>{day.label}</span>
                    <strong>
                      {day.dayNum} {day.monthLabel}
                    </strong>
                  </button>

                  <div className="hp-cal-week-list">
                    {items.length === 0 ? (
                      <span className="hp-cal-empty-slot">No bookings</span>
                    ) : (
                      items.map((appt) => (
                        <button
                          key={appt.id}
                          type="button"
                          className="hp-cal-week-event"
                          onClick={() => onSelectAppointment(appt)}
                        >
                          <div className="hp-cal-week-event-top">
                            <span>{appt.startTime}</span>
                            <span
                              className={`hp-cal-status-dot ${
                                STATUS_DOT_CLASS[appt.status] || 'dot-scheduled'
                              }`}
                            />
                          </div>
                          <strong>{appt.patientName}</strong>
                          <small>{appt.doctorName}</small>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {calendarMode === 'day' && (
          <div className="hp-cal-day-agenda">
            {selectedDayAppointments.length === 0 ? (
              <EmptyState
                icon="event_note"
                title={`No appointments on ${formatDate(selectedIso)}`}
                description="Select another date or schedule a consultation for this date."
                action={
                  <Button icon="add" onClick={() => onBookForDate(selectedIso)}>
                    Schedule on {formatDate(selectedIso)}
                  </Button>
                }
              />
            ) : (
              selectedDayAppointments.map((appt) => (
                <button
                  key={appt.id}
                  type="button"
                  className="hp-cal-agenda-card"
                  onClick={() => onSelectAppointment(appt)}
                >
                  <div className="hp-cal-agenda-time">
                    <strong>{appt.startTime}</strong>
                    <small>{appt.endTime}</small>
                  </div>
                  <div className="hp-cal-agenda-body">
                    <strong>
                      {appt.patientName} ({appt.appointmentNumber || appt.id})
                    </strong>
                    <small>
                      {appt.doctorName} · {appt.department} · {appt.appointmentType}
                    </small>
                  </div>
                  <AppointmentStatusBadge status={appt.status} />
                </button>
              ))
            )}
          </div>
        )}
      </GlassCard>

      {/* Selected Date Details Drawer / Card */}
      <GlassCard className="hp-appt-cal-side">
        <div className="hp-appt-cal-side-head">
          <div>
            <h3>{formatDate(selectedIso)}</h3>
            <small>{selectedDayAppointments.length} scheduled consultations</small>
          </div>
          <Button
            size="sm"
            variant="primary"
            icon="add"
            onClick={() => onBookForDate(selectedIso)}
          >
            Book
          </Button>
        </div>

        {selectedDayAppointments.length === 0 ? (
          <EmptyState
            icon="calendar_today"
            title="Open day"
            description="No consultations currently scheduled on this date."
          />
        ) : (
          <div className="hp-appt-cal-side-list">
            {selectedDayAppointments.map((appt) => (
              <button
                key={appt.id}
                type="button"
                className="hp-cal-side-item"
                onClick={() => onSelectAppointment(appt)}
              >
                <div className="hp-cal-side-item-top">
                  <strong>{appt.startTime}</strong>
                  <AppointmentStatusBadge status={appt.status} />
                </div>
                <div className="hp-cal-side-item-name">{appt.patientName}</div>
                <div className="hp-cal-side-item-sub">
                  {appt.doctorName} · {appt.department}
                </div>
              </button>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
};

export default AppointmentCalendar;
