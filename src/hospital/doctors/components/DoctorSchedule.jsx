/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormInput,
  FormSelect,
} from '../../../shared/components/formelements';
import { AlertMessage } from '../../../shared/components/feedback';
import {
  DISPLAY_WEEKDAYS,
  getTodayIsoDate,
  validateWeeklyScheduleMap,
  WEEKDAY_FULL_LABELS,
} from '../../../shared/services/hospitalDoctorService';
import { formatDate } from '../../../shared/utils/formatters';
import DoctorLeaveManagement from './DoctorLeaveManagement';

const DURATION_OPTIONS = [
  { value: '15', label: '15 Minutes' },
  { value: '20', label: '20 Minutes' },
  { value: '30', label: '30 Minutes' },
  { value: '45', label: '45 Minutes' },
  { value: '60', label: '60 Minutes' },
];

const DoctorSchedule = ({
  doctor,
  appointments = [],
  onUpdateSchedule,
  onAddLeave,
  onUpdateLeaveStatus,
  onRemoveLeave,
  onOpenAppointmentInModule,
}) => {
  const todayIso = getTodayIsoDate();
  const [weekly, setWeekly] = useState(doctor.schedule?.weeklyAvailability || {});
  const [duration, setDuration] = useState(
    String(doctor.consultationInfo?.consultationDuration || 30)
  );
  const [schedError, setSchedError] = useState('');

  const [blockDate, setBlockDate] = useState(todayIso);
  const [blockReason, setBlockReason] = useState('');

  const [specialForm, setSpecialForm] = useState({
    date: todayIso,
    startTime: '10:00',
    endTime: '14:00',
    note: '',
  });
  const [specialError, setSpecialError] = useState('');

  useEffect(() => {
    setWeekly(doctor.schedule?.weeklyAvailability || {});
    setDuration(String(doctor.consultationInfo?.consultationDuration || 30));
    setSchedError('');
  }, [doctor]);

  const updateDay = (day, key, value) => {
    setWeekly((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [key]: value,
      },
    }));
    setSchedError('');
  };

  const handleSaveWeekly = (e) => {
    e.preventDefault();
    const err = validateWeeklyScheduleMap(weekly);
    if (err) {
      setSchedError(err);
      return;
    }
    onUpdateSchedule(
      doctor.id,
      {
        weeklyAvailability: weekly,
        startHour: weekly.Mon?.startTime || '09:00',
        endHour: weekly.Mon?.endTime || '17:00',
        slotMinutes: Number(duration),
      },
      duration
    );
  };

  const handleAddBlockedDate = (e) => {
    e.preventDefault();
    if (!blockDate) return;
    const existing = doctor.schedule?.blockedDates || [];
    if (existing.some((b) => b.date === blockDate)) return;
    onUpdateSchedule(doctor.id, {
      blockedDates: [
        ...existing,
        {
          id: `BLK-${Date.now()}`,
          date: blockDate,
          reason: blockReason.trim() || 'Clinic Unavailable',
        },
      ],
    });
    setBlockReason('');
  };

  const handleRemoveBlockedDate = (id) => {
    onUpdateSchedule(doctor.id, {
      blockedDates: (doctor.schedule?.blockedDates || []).filter(
        (b) => b.id !== id
      ),
    });
  };

  const handleAddSpecialHours = (e) => {
    e.preventDefault();
    if (!specialForm.date || !specialForm.startTime || !specialForm.endTime) {
      setSpecialError('Date, start time, and end time are required.');
      return;
    }
    if (specialForm.endTime <= specialForm.startTime) {
      setSpecialError('End time must be after start time.');
      return;
    }
    setSpecialError('');
    const existing = (doctor.schedule?.specialHours || []).filter(
      (s) => s.date !== specialForm.date
    );
    onUpdateSchedule(doctor.id, {
      specialHours: [
        ...existing,
        {
          id: `SPH-${Date.now()}`,
          ...specialForm,
        },
      ],
    });
    setSpecialForm((p) => ({ ...p, note: '' }));
  };

  const handleRemoveSpecialHours = (id) => {
    onUpdateSchedule(doctor.id, {
      specialHours: (doctor.schedule?.specialHours || []).filter(
        (s) => s.id !== id
      ),
    });
  };

  const blockedDates = doctor.schedule?.blockedDates || [];
  const specialHours = doctor.schedule?.specialHours || [];

  return (
    <div className="hp-doc-sched-stack">
      {/* Weekly Schedule Editor */}
      <GlassCard className="hp-doc-section-card">
        <form onSubmit={handleSaveWeekly} className="hp-doc-reg-form">
          <div className="hp-doc-section-card-head">
            <div>
              <h3>Weekly Consultation Schedule</h3>
              <small>
                Controls live slot availability &amp; break times inside Appointments booking
              </small>
            </div>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <div style={{ width: '165px' }}>
                <FormSelect
                  id="schedSlotDuration"
                  value={duration}
                  options={DURATION_OPTIONS}
                  onChange={(e) => setDuration(e.target.value)}
                />
              </div>
              <Button type="submit" size="sm" variant="primary" icon="save">
                Save Schedule
              </Button>
            </div>
          </div>

          {schedError && <AlertMessage type="error">{schedError}</AlertMessage>}

          <div className="hp-doc-weekly-editor">
            {DISPLAY_WEEKDAYS.map((day) => {
              const cfg = weekly[day] || {};
              return (
                <div
                  key={day}
                  className={`hp-doc-weekday-row ${!cfg.enabled ? 'is-off' : ''}`}
                >
                  <label className="hp-doc-day-toggle">
                    <input
                      type="checkbox"
                      checked={Boolean(cfg.enabled)}
                      onChange={(e) =>
                        updateDay(day, 'enabled', e.target.checked)
                      }
                    />
                    <strong>{WEEKDAY_FULL_LABELS[day]}</strong>
                  </label>

                  {cfg.enabled ? (
                    <div className="hp-doc-day-inputs">
                      <label>
                        <span>Start</span>
                        <input
                          type="time"
                          value={cfg.startTime || '09:00'}
                          onChange={(e) =>
                            updateDay(day, 'startTime', e.target.value)
                          }
                        />
                      </label>
                      <label>
                        <span>End</span>
                        <input
                          type="time"
                          value={cfg.endTime || '17:00'}
                          onChange={(e) =>
                            updateDay(day, 'endTime', e.target.value)
                          }
                        />
                      </label>
                      <label>
                        <span>Break Start</span>
                        <input
                          type="time"
                          value={cfg.breakStart || ''}
                          onChange={(e) =>
                            updateDay(day, 'breakStart', e.target.value)
                          }
                        />
                      </label>
                      <label>
                        <span>Break End</span>
                        <input
                          type="time"
                          value={cfg.breakEnd || ''}
                          onChange={(e) =>
                            updateDay(day, 'breakEnd', e.target.value)
                          }
                        />
                      </label>
                      <label>
                        <span>Max Slots</span>
                        <input
                          type="number"
                          min="1"
                          max="48"
                          value={cfg.maxSlots ?? 12}
                          onChange={(e) =>
                            updateDay(day, 'maxSlots', Number(e.target.value))
                          }
                        />
                      </label>
                    </div>
                  ) : (
                    <span className="hp-doc-day-off-label">Off / Unavailable</span>
                  )}
                </div>
              );
            })}
          </div>
        </form>
      </GlassCard>

      {/* Blocked Dates & Special Working Hours */}
      <div className="hp-doc-sched-two-col">
        <GlassCard className="hp-doc-section-card">
          <div className="hp-doc-section-card-head">
            <div>
              <h3>Blocked Dates</h3>
              <small>Prevent appointment bookings on specific dates</small>
            </div>
          </div>

          <form onSubmit={handleAddBlockedDate} className="hp-doc-inline-form">
            <FormDatePicker
              id="blkDate"
              label="Date"
              value={blockDate}
              onChange={(e) => setBlockDate(e.target.value)}
            />
            <FormInput
              id="blkReason"
              label="Reason"
              placeholder="Surgical OT day, seminar..."
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
            />
            <Button type="submit" size="sm" variant="primary" icon="block">
              Block Date
            </Button>
          </form>

          {blockedDates.length > 0 && (
            <div className="hp-doc-date-chips">
              {blockedDates.map((b) => (
                <div key={b.id} className="hp-doc-date-pill">
                  <span>
                    <strong>{formatDate(b.date)}</strong> · {b.reason}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove blocked date"
                    onClick={() => handleRemoveBlockedDate(b.id)}
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        <GlassCard className="hp-doc-section-card">
          <div className="hp-doc-section-card-head">
            <div>
              <h3>Special Working Hours</h3>
              <small>Override weekly OPD hours on a custom date</small>
            </div>
          </div>

          <form onSubmit={handleAddSpecialHours} className="hp-doc-special-form">
            <div className="hp-form-grid-3">
              <FormDatePicker
                id="spDate"
                label="Date"
                value={specialForm.date}
                onChange={(e) =>
                  setSpecialForm((p) => ({ ...p, date: e.target.value }))
                }
              />
              <FormInput
                id="spStart"
                label="Start"
                type="time"
                value={specialForm.startTime}
                onChange={(e) =>
                  setSpecialForm((p) => ({ ...p, startTime: e.target.value }))
                }
              />
              <FormInput
                id="spEnd"
                label="End"
                type="time"
                value={specialForm.endTime}
                onChange={(e) =>
                  setSpecialForm((p) => ({ ...p, endTime: e.target.value }))
                }
              />
            </div>
            <div className="hp-doc-inline-form">
              <FormInput
                id="spNote"
                label="Note"
                placeholder="Weekend special OPD clinic"
                value={specialForm.note}
                onChange={(e) =>
                  setSpecialForm((p) => ({ ...p, note: e.target.value }))
                }
              />
              <Button type="submit" size="sm" variant="primary" icon="schedule">
                Save Hours
              </Button>
            </div>
            {specialError && <p className="hp-form-error">{specialError}</p>}
          </form>

          {specialHours.length > 0 && (
            <div className="hp-doc-date-chips">
              {specialHours.map((s) => (
                <div key={s.id} className="hp-doc-date-pill">
                  <span>
                    <strong>{formatDate(s.date)}</strong> · {s.startTime}–{s.endTime}
                    {s.note ? ` (${s.note})` : ''}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove special hours"
                    onClick={() => handleRemoveSpecialHours(s.id)}
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      </div>

      {/* Leave Management */}
      <DoctorLeaveManagement
        doctor={doctor}
        appointments={appointments}
        onAddLeave={onAddLeave}
        onUpdateLeaveStatus={onUpdateLeaveStatus}
        onRemoveLeave={onRemoveLeave}
        onOpenAppointmentInModule={onOpenAppointmentInModule}
      />
    </div>
  );
};

export default DoctorSchedule;
