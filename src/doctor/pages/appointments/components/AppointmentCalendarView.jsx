/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard, Button } from '../../../../shared/components/ui-elements';
import { EmptyState } from '../../../../shared/components/feedback';
import { formatDate } from '../../../../shared/utils/formatters';
import {
  formatLocalIsoDate,
  parseTimeToMinutes,
} from '../../../../shared/services/hospitalAppointmentService';
import {
  AppointmentPriorityPill,
  AppointmentStatusPill,
} from './AppointmentStatusPill';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const STATUS_DOT_CLASS = {
  Scheduled: 'dot-scheduled',
  Confirmed: 'dot-confirmed',
  'Checked In': 'dot-checked-in',
  Waiting: 'dot-waiting',
  'In Consultation': 'dot-in-consultation',
  Completed: 'dot-completed',
  Cancelled: 'dot-cancelled',
  'No Show': 'dot-no-show',
};

const AppointmentCalendarView = ({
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
    const start = new Date(base);
    start.setDate(base.getDate() - base.getDay());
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

  const canBookSelectedDate = selectedIso >= todayIso;

  return (
    <div className="dp-appt-cal-layout">
      <GlassCard className="dp-appt-cal-main">
        <div className="dp-appt-cal-toolbar">
          <div className="dp-appt-cal-nav">
            <button
              type="button"
              className="dp-appt-cal-icon-btn"
              aria-label="Previous period"
              onClick={() => navigateCursor(-1)}
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <h2 className="dp-appt-cal-title">{headerTitle}</h2>
            <button
              type="button"
              className="dp-appt-cal-icon-btn"
              aria-label="Next period"
              onClick={() => navigateCursor(1)}
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
            <Button size="sm" variant="glass" onClick={goToday}>
              Today
            </Button>
          </div>

          <div
            className="dp-appt-view-switch"
            role="group"
            aria-label="Calendar granularity"
          >
            {['day', 'week', 'month'].map((mode) => (
              <button
                key={mode}
                type="button"
                className={`dp-appt-switch-btn ${
                  calendarMode === mode ? 'is-active' : ''
                }`.trim()}
                onClick={() => setCalendarMode(mode)}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Month View */}
        {calendarMode === 'month' && (
          <div className="dp-cal-month-wrap">
            <div className="dp-cal-weekdays">
              {WEEKDAYS.map((wd) => (
                <div key={wd} className="dp-cal-weekday-cell">
                  {wd}
                </div>
              ))}
            </div>
            <div className="dp-cal-month-grid">
              {monthCells.map((cell) => {
                const items = byDateMap.get(cell.iso) || [];
                const isSelected = cell.iso === selectedIso;
                const isToday = cell.iso === todayIso;
                return (
                  <div
                    key={cell.iso}
                    role="button"
                    tabIndex={0}
                    className={`dp-cal-day-cell ${
                      !cell.inCurrentMonth ? 'is-outside' : ''
                    } ${isSelected ? 'is-selected' : ''} ${
                      isToday ? 'is-today' : ''
                    }`.trim()}
                    onClick={() => setSelectedIso(cell.iso)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedIso(cell.iso);
                      }
                    }}
                  >
                    <div className="dp-cal-day-top">
                      <span>{cell.dayNum}</span>
                      {items.length > 0 && (
                        <small className="dp-cal-count-pill">{items.length}</small>
                      )}
                    </div>

                    <div className="dp-cal-day-items">
                      {items.slice(0, 2).map((appt) => (
                        <button
                          key={appt.id}
                          type="button"
                          className={`dp-cal-event-chip ${
                            STATUS_DOT_CLASS[appt.status] || 'dot-scheduled'
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedIso(cell.iso);
                            onSelectAppointment(appt);
                          }}
                        >
                          {appt.startTime} · {appt.patientName.split(' ')[0]}
                        </button>
                      ))}
                      {items.length > 2 && (
                        <span className="dp-cal-more-chip">
                          +{items.length - 2} more
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Week View */}
        {calendarMode === 'week' && (
          <div className="dp-cal-week-grid">
            {weekDays.map((day) => {
              const items = byDateMap.get(day.iso) || [];
              return (
                <div
                  key={day.iso}
                  className={`dp-cal-week-col ${
                    day.iso === selectedIso ? 'is-selected' : ''
                  } ${day.iso === todayIso ? 'is-today' : ''}`.trim()}
                >
                  <button
                    type="button"
                    className="dp-cal-week-col-head"
                    onClick={() => setSelectedIso(day.iso)}
                  >
                    <span>{day.label}</span>
                    <strong>
                      {day.dayNum} {day.monthLabel}
                    </strong>
                  </button>

                  <div className="dp-cal-week-list">
                    {items.length === 0 ? (
                      <span className="dp-cal-empty-slot">No visits</span>
                    ) : (
                      items.map((appt) => (
                        <button
                          key={appt.id}
                          type="button"
                          className="dp-cal-week-event"
                          onClick={() => onSelectAppointment(appt)}
                        >
                          <div className="dp-cal-week-event-top">
                            <span>{appt.startTime}</span>
                            <span
                              className={`dp-cal-status-dot ${
                                STATUS_DOT_CLASS[appt.status] || 'dot-scheduled'
                              }`}
                            />
                          </div>
                          <strong>{appt.patientName}</strong>
                          <small>{appt.appointmentType || appt.type}</small>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Day View */}
        {calendarMode === 'day' && (
          <div className="dp-cal-day-agenda">
            {selectedDayAppointments.length === 0 ? (
              <EmptyState
                icon="event_note"
                title={`No appointments on ${formatDate(selectedIso)}`}
                description={
                  canBookSelectedDate
                    ? 'Select another date or schedule a new consultation for this date.'
                    : 'No historical appointments recorded for this date.'
                }
                action={
                  canBookSelectedDate ? (
                    <Button icon="add" onClick={() => onBookForDate(selectedIso)}>
                      Schedule on {formatDate(selectedIso)}
                    </Button>
                  ) : null
                }
              />
            ) : (
              selectedDayAppointments.map((appt) => (
                <button
                  key={appt.id}
                  type="button"
                  className="dp-cal-agenda-card"
                  onClick={() => onSelectAppointment(appt)}
                >
                  <div className="dp-cal-agenda-time">
                    <strong>{appt.startTime}</strong>
                    <small>{appt.endTime || ''}</small>
                  </div>
                  <div className="dp-cal-agenda-body">
                    <div className="dp-cal-agenda-top">
                      <strong>
                        {appt.patientName} ({appt.appointmentNumber || appt.id})
                      </strong>
                      <AppointmentPriorityPill priority={appt.priority || 'Normal'} />
                    </div>
                    <small>
                      {appt.appointmentType || appt.type} ·{' '}
                      {appt.consultationMode || 'In-Person'} ·{' '}
                      {appt.reasonForVisit}
                    </small>
                  </div>
                  <AppointmentStatusPill status={appt.status} />
                </button>
              ))
            )}
          </div>
        )}
      </GlassCard>

      {/* Selected Date Side Summary */}
      <GlassCard className="dp-appt-cal-side">
        <div className="dp-appt-cal-side-head">
          <div>
            <h3>{formatDate(selectedIso)}</h3>
            <small>{selectedDayAppointments.length} scheduled visit(s)</small>
          </div>
          {canBookSelectedDate && (
            <Button
              size="sm"
              variant="primary"
              icon="add"
              onClick={() => onBookForDate(selectedIso)}
            >
              Book
            </Button>
          )}
        </div>

        {selectedDayAppointments.length === 0 ? (
          <EmptyState
            icon="calendar_today"
            title="Open day"
            description="No appointments scheduled on this date."
          />
        ) : (
          <div className="dp-appt-cal-side-list">
            {selectedDayAppointments.map((appt) => (
              <button
                key={appt.id}
                type="button"
                className="dp-cal-side-item"
                onClick={() => onSelectAppointment(appt)}
              >
                <div className="dp-cal-side-item-top">
                  <strong>{appt.startTime}</strong>
                  <AppointmentStatusPill status={appt.status} />
                </div>
                <div className="dp-cal-side-item-name">{appt.patientName}</div>
                <div className="dp-cal-side-item-sub">
                  {appt.appointmentType || appt.type} · {appt.reasonForVisit}
                </div>
              </button>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
};

export default AppointmentCalendarView;
