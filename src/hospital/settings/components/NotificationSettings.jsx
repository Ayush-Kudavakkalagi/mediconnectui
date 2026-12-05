/* eslint-disable react/prop-types */
import { Badge, GlassCard } from '../../../shared/components/ui-elements';

const ToggleSwitch = ({ checked, onChange, disabled = false }) => (
  <label className={`hp-set-switch ${disabled ? 'is-disabled' : ''}`}>
    <input
      type="checkbox"
      checked={Boolean(checked)}
      disabled={disabled}
      onChange={(e) => onChange(e.target.checked)}
    />
    <span className="hp-set-switch-slider" />
  </label>
);

const NOTIFICATION_GROUPS = [
  {
    key: 'appointments',
    title: 'Appointment Notifications',
    subtitle: 'Alerts triggered by scheduling, check-in, and consultation changes.',
    items: [
      { key: 'newAppointment', label: 'New Appointment', desc: 'Alert when a new patient consultation is booked.' },
      { key: 'confirmation', label: 'Appointment Confirmation', desc: 'Notify when slots are confirmed by front desk or patients.' },
      { key: 'cancellation', label: 'Appointment Cancellation', desc: 'Instant warning when a scheduled consultation is cancelled.' },
      { key: 'rescheduled', label: 'Appointment Rescheduled', desc: 'Track time-slot adjustments across hospital departments.' },
      { key: 'reminder', label: 'Appointment Reminder', desc: 'Pre-visit schedule digests for today and upcoming slots.' },
    ],
  },
  {
    key: 'patients',
    title: 'Patient Notifications',
    subtitle: 'Patient onboarding, care follow-ups, and profile milestones.',
    items: [
      { key: 'newRegistration', label: 'New Patient Registration', desc: 'Alert when new patient dossiers are registered.' },
      { key: 'followUpReminder', label: 'Patient Follow-up Reminder', desc: 'Highlight patients due for follow-up evaluation.' },
      { key: 'importantUpdates', label: 'Important Patient Updates', desc: 'Status transitions and verified care coordination notes.' },
    ],
  },
  {
    key: 'doctors',
    title: 'Doctor Notifications',
    subtitle: 'Roster status, leave requests, and clinic session changes.',
    items: [
      { key: 'availabilityChange', label: 'Doctor Availability Changes', desc: 'Notify when physicians switch between Available and Busy.' },
      { key: 'leaveRequests', label: 'Doctor Leave Requests', desc: 'Alert HR & operations on new or pending leave records.' },
      { key: 'scheduleUpdates', label: 'Schedule Updates', desc: 'Changes to weekly OPD shifts or blocked clinic dates.' },
    ],
  },
  {
    key: 'recruitment',
    title: 'Recruitment Notifications',
    subtitle: 'Vacancy applications, candidate shortlists, and scheduled panels.',
    items: [
      { key: 'newApplications', label: 'New Applications', desc: 'Alert when candidates submit resumes to published vacancies.' },
      { key: 'candidateShortlisted', label: 'Candidate Shortlisted', desc: 'Track shortlist progress across hiring committees.' },
      { key: 'interviewScheduled', label: 'Interview Scheduled', desc: 'Notify coordinators on scheduled, rescheduled, or cancelled panels.' },
      { key: 'closingReminder', label: 'Vacancy Closing Reminder', desc: 'Warning before published vacancy closing dates expire.' },
    ],
  },
  {
    key: 'system',
    title: 'System Notifications',
    subtitle: 'Portal governance, security logs, and platform maintenance.',
    items: [
      { key: 'securityAlerts', label: 'Security Alerts', desc: 'Notify on role modifications and access policy changes.' },
      { key: 'loginAlerts', label: 'Login Alerts', desc: 'Sign-in tracking across administrator accounts.' },
      { key: 'systemUpdates', label: 'System Updates', desc: 'Platform release notes and portal health announcements.' },
      { key: 'backupNotifications', label: 'Backup Notifications', desc: 'Requires connected cloud backup integration.' },
    ],
  },
];

const NotificationSettings = ({ notifications = {}, integrations = [], onChange }) => {
  const emailConnected = integrations.some(
    (i) => i.category === 'Email Service' && i.status !== 'Not Configured'
  );
  const smsConnected = integrations.some(
    (i) => i.category === 'SMS Gateway' && i.status !== 'Not Configured'
  );

  const toggleGroupItem = (groupKey, itemKey, val) => {
    onChange({
      ...notifications,
      [groupKey]: {
        ...(notifications[groupKey] || {}),
        [itemKey]: val,
      },
    });
  };

  const toggleChannel = (channelKey, val) => {
    onChange({
      ...notifications,
      channels: {
        ...(notifications.channels || {}),
        [channelKey]: val,
      },
    });
  };

  return (
    <div className="hp-set-section-stack">
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Delivery Channels</h3>
            <p>Choose which delivery mechanisms receive saved hospital alerts.</p>
          </div>
        </div>

        <div className="hp-set-alert is-info">
          <span className="material-symbols-outlined">info</span>
          <span>
            External Email and SMS dispatches will only transmit once Email Relay and SMS Gateway
            integrations are connected to your backend.
          </span>
        </div>

        <div className="hp-set-toggle-list">
          <div className="hp-set-toggle-row">
            <div>
              <strong>In-App Notifications</strong>
              <small>Always shown live inside the Hospital Header bell &amp; activity feed.</small>
            </div>
            <ToggleSwitch
              checked={notifications.channels?.inApp}
              onChange={(val) => toggleChannel('inApp', val)}
            />
          </div>

          <div className="hp-set-toggle-row">
            <div>
              <div className="hp-set-row-title">
                <strong>Email Channel</strong>
                <Badge tone={emailConnected ? 'green' : 'amber'}>
                  {emailConnected ? 'Configured' : 'Gateway Not Connected'}
                </Badge>
              </div>
              <small>Preference saved for automated SMTP / transactional email delivery.</small>
            </div>
            <ToggleSwitch
              checked={notifications.channels?.email}
              onChange={(val) => toggleChannel('email', val)}
            />
          </div>

          <div className="hp-set-toggle-row">
            <div>
              <div className="hp-set-row-title">
                <strong>SMS Channel</strong>
                <Badge tone={smsConnected ? 'green' : 'amber'}>
                  {smsConnected ? 'Configured' : 'Gateway Not Connected'}
                </Badge>
              </div>
              <small>Preference saved for instant SMS reminders when SMS Gateway is integrated.</small>
            </div>
            <ToggleSwitch
              checked={notifications.channels?.sms}
              onChange={(val) => toggleChannel('sms', val)}
            />
          </div>
        </div>
      </GlassCard>

      {NOTIFICATION_GROUPS.map((group) => (
        <GlassCard key={group.key} className="hp-set-panel">
          <div className="hp-set-panel-head">
            <div>
              <h3>{group.title}</h3>
              <p>{group.subtitle}</p>
            </div>
          </div>

          <div className="hp-set-toggle-list">
            {group.items.map((item) => (
              <div key={item.key} className="hp-set-toggle-row">
                <div>
                  <strong>{item.label}</strong>
                  <small>{item.desc}</small>
                </div>
                <ToggleSwitch
                  checked={notifications[group.key]?.[item.key]}
                  onChange={(val) => toggleGroupItem(group.key, item.key, val)}
                />
              </div>
            ))}
          </div>
        </GlassCard>
      ))}
    </div>
  );
};

export default NotificationSettings;
