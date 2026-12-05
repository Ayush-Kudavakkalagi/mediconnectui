/* eslint-disable react/prop-types */
import { Badge, Button, GlassCard } from '../../../../shared/components/ui-elements';
import { formatDate } from '../../../../shared/utils/formatters';
import { getDoctorDisplayName } from '../../../utils/doctorFormatters';

const VIEW_MODES = [
  { id: 'list', label: 'List', icon: 'table_rows' },
  { id: 'calendar', label: 'Calendar', icon: 'calendar_month' },
  { id: 'timeline', label: 'Timeline', icon: 'view_timeline' },
];

const AppointmentsPageHeader = ({
  activeDoctor,
  todayIso,
  selectedDate,
  onSelectDate,
  viewMode,
  onChangeViewMode,
  onNewAppointment,
}) => {
  const doctorName = getDoctorDisplayName(activeDoctor);
  const specialization =
    activeDoctor?.specialization || activeDoctor?.department || 'General Medicine';
  const availability = activeDoctor?.availability || 'Available';

  const availDotClass =
    availability === 'Busy'
      ? 'is-busy'
      : availability === 'On Leave' || availability === 'Inactive'
        ? 'is-off'
        : '';

  return (
    <GlassCard className="dp-appt-hero-header">
      <div className="dp-appt-hero-left">
        <div className="dp-appt-hero-badges">
          <Badge tone="blue" icon="calendar_today">
            {formatDate(todayIso)}
          </Badge>
          <Badge tone="purple" icon="stethoscope">
            {doctorName} · {specialization}
          </Badge>
          <span className="dp-appt-avail-pill" title="Current live availability status">
            <span className={`dp-status-dot ${availDotClass}`.trim()} aria-hidden="true" />
            <span>{availability}</span>
          </span>
        </div>

        <h1 className="dp-appt-page-title">My Appointments</h1>
        <p className="dp-appt-page-subtitle">
          Manage your daily consultations, patient visits, and upcoming appointments from one clinical workspace.
        </p>
      </div>

      <div className="dp-appt-hero-right">
        <div className="dp-appt-header-controls">
          <label className="dp-appt-date-picker-pill" htmlFor="headerDateSelector">
            <span className="material-symbols-outlined" aria-hidden="true">
              event
            </span>
            <input
              id="headerDateSelector"
              type="date"
              aria-label="Filter appointments by date"
              value={selectedDate}
              onChange={(e) => onSelectDate(e.target.value)}
            />
            {selectedDate && (
              <button
                type="button"
                className="dp-appt-date-clear"
                aria-label="Clear selected date"
                onClick={() => onSelectDate('')}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            )}
          </label>

          <Button
            type="button"
            variant="primary"
            icon="add"
            onClick={onNewAppointment}
          >
            + New Appointment
          </Button>
        </div>

        <div className="dp-appt-view-switch" role="group" aria-label="Appointment workspace view">
          {VIEW_MODES.map((mode) => (
            <button
              key={mode.id}
              type="button"
              className={`dp-appt-switch-btn ${viewMode === mode.id ? 'is-active' : ''}`.trim()}
              onClick={() => onChangeViewMode(mode.id)}
            >
              <span className="material-symbols-outlined" aria-hidden="true">
                {mode.icon}
              </span>
              <span>{mode.label}</span>
            </button>
          ))}
        </div>
      </div>
    </GlassCard>
  );
};

export default AppointmentsPageHeader;
