/* eslint-disable react/prop-types */
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import { FormInput, FormSelect } from '../../../shared/components/formelements';
import { APPOINTMENT_STATUSES } from '../../../shared/services/hospitalAppointmentService';

const ToggleSwitch = ({ checked, onChange }) => (
  <label className="hp-set-switch">
    <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
    <span className="hp-set-switch-slider" />
  </label>
);

const AppointmentSettings = ({ appointments = {}, onChange }) => {
  const setVal = (key, val) => onChange({ ...appointments, [key]: val });

  return (
    <div className="hp-set-section-stack">
      <div className="hp-set-alert is-info">
        <span className="material-symbols-outlined">info</span>
        <span>
          <strong>Schedule Preservation:</strong> Updating defaults affects future appointment bookings
          and will never overwrite existing scheduled appointments or doctor slots.
        </span>
      </div>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Appointment Configuration</h3>
            <p>Control default consultation duration, advance booking windows, and cancellation cutoffs.</p>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormSelect
            id="setAptDuration"
            label="Default Appointment Duration"
            icon="timer"
            value={appointments.defaultDuration}
            options={[
              { value: '15', label: '15 Minutes' },
              { value: '20', label: '20 Minutes' },
              { value: '30', label: '30 Minutes' },
              { value: '45', label: '45 Minutes' },
              { value: '60', label: '60 Minutes' },
            ]}
            onChange={(e) => setVal('defaultDuration', e.target.value)}
          />
          <FormSelect
            id="setAptNotice"
            label="Minimum Booking Notice"
            icon="schedule"
            value={appointments.minBookingNoticeHours}
            options={[
              { value: '1', label: '1 Hour Ahead' },
              { value: '2', label: '2 Hours Ahead' },
              { value: '6', label: '6 Hours Ahead' },
              { value: '24', label: '24 Hours Ahead' },
            ]}
            onChange={(e) => setVal('minBookingNoticeHours', e.target.value)}
          />
          <FormInput
            id="setAptAdvance"
            type="number"
            min="7"
            max="365"
            label="Maximum Advance Booking (Days)"
            icon="date_range"
            value={appointments.maxAdvanceBookingDays || '60'}
            onChange={(e) => setVal('maxAdvanceBookingDays', e.target.value)}
          />
          <FormSelect
            id="setAptBuffer"
            label="Appointment Buffer Time"
            icon="hourglass_empty"
            value={appointments.bufferTimeMinutes}
            options={[
              { value: '0', label: 'No Buffer' },
              { value: '5', label: '5 Minutes' },
              { value: '10', label: '10 Minutes' },
              { value: '15', label: '15 Minutes' },
            ]}
            onChange={(e) => setVal('bufferTimeMinutes', e.target.value)}
          />
          <FormSelect
            id="setAptCancelDeadline"
            label="Cancellation Deadline"
            icon="event_busy"
            value={appointments.cancellationDeadlineHours}
            options={[
              { value: '2', label: '2 Hours Before Visit' },
              { value: '4', label: '4 Hours Before Visit' },
              { value: '12', label: '12 Hours Before Visit' },
              { value: '24', label: '24 Hours Before Visit' },
            ]}
            onChange={(e) => setVal('cancellationDeadlineHours', e.target.value)}
          />
        </div>

        <div className="hp-set-toggle-list">
          <div className="hp-set-toggle-row">
            <div>
              <strong>Allow Online Consultation Booking</strong>
              <small>Expose video consultation slots alongside in-person OPD schedules.</small>
            </div>
            <ToggleSwitch
              checked={appointments.allowOnlineBooking}
              onChange={(v) => setVal('allowOnlineBooking', v)}
            />
          </div>
          <div className="hp-set-toggle-row">
            <div>
              <strong>Allow Appointment Cancellation</strong>
              <small>Permit cancellation transitions prior to the configured deadline.</small>
            </div>
            <ToggleSwitch
              checked={appointments.allowCancellation}
              onChange={(v) => setVal('allowCancellation', v)}
            />
          </div>
          <div className="hp-set-toggle-row">
            <div>
              <strong>Enable Appointment Reminders</strong>
              <small>Queue pre-visit reminder notifications for confirmed slots.</small>
            </div>
            <ToggleSwitch
              checked={appointments.enableReminders}
              onChange={(v) => setVal('enableReminders', v)}
            />
          </div>
        </div>
      </GlassCard>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Scheduling Preferences</h3>
            <p>Hospital baseline clinic hours and break timings used when onboarding new doctors.</p>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormInput
            id="setAptWorkDays"
            label="Default Working Days"
            icon="calendar_view_week"
            value={appointments.workingDays || ''}
            onChange={(e) => setVal('workingDays', e.target.value)}
          />
          <FormInput
            id="setAptBreak"
            label="Default Break Window"
            icon="coffee"
            value={appointments.breakWindow || ''}
            onChange={(e) => setVal('breakWindow', e.target.value)}
          />
          <FormInput
            id="setAptStart"
            type="time"
            label="Default Working Hours Start"
            icon="schedule"
            value={appointments.workingHoursStart || '09:00'}
            onChange={(e) => setVal('workingHoursStart', e.target.value)}
          />
          <FormInput
            id="setAptEnd"
            type="time"
            label="Default Working Hours End"
            icon="schedule"
            value={appointments.workingHoursEnd || '18:00'}
            onChange={(e) => setVal('workingHoursEnd', e.target.value)}
          />
        </div>
      </GlassCard>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Active Appointment Workflow Statuses</h3>
            <p>Standard statuses synchronized across Appointments and Reports modules.</p>
          </div>
        </div>
        <div className="hp-set-pill-list">
          {APPOINTMENT_STATUSES.map((st) => (
            <Badge key={st} tone={st === 'Completed' ? 'green' : st === 'Cancelled' ? 'red' : 'blue'}>
              {st}
            </Badge>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

export default AppointmentSettings;
