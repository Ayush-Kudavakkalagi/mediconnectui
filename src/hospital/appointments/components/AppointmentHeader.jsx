/* eslint-disable react/prop-types */
import { Button } from '../../../shared/components/ui-elements';

const AppointmentHeader = ({
  viewMode,
  onChangeViewMode,
  onNewAppointment,
  onExportCsv,
}) => (
  <div className="hp-page-header hp-appt-header">
    <div>
      <h1 className="hp-page-title">Appointments</h1>
      <p className="hp-page-subtitle">
        Manage hospital appointments, patient visits, doctor schedules and consultation bookings.
      </p>
    </div>

    <div className="hp-appt-header-actions">
      <div className="hp-appt-view-switch" role="group" aria-label="View mode">
        <button
          type="button"
          className={`hp-appt-switch-btn ${viewMode === 'list' ? 'is-active' : ''}`}
          onClick={() => onChangeViewMode('list')}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            view_list
          </span>
          <span>List View</span>
        </button>
        <button
          type="button"
          className={`hp-appt-switch-btn ${viewMode === 'calendar' ? 'is-active' : ''}`}
          onClick={() => onChangeViewMode('calendar')}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            calendar_view_month
          </span>
          <span>Calendar View</span>
        </button>
      </div>

      <Button variant="glass" icon="download" onClick={onExportCsv}>
        Export Appointments
      </Button>

      <Button variant="primary" icon="add" onClick={onNewAppointment}>
        New Appointment
      </Button>
    </div>
  </div>
);

export default AppointmentHeader;
