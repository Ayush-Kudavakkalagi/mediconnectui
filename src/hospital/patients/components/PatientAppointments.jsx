/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import { TableScrollShell } from '../../../shared/components/tables';
import { AlertMessage, EmptyState } from '../../../shared/components/feedback';
import { formatDate } from '../../../shared/utils/formatters';
import { getTodayIso } from '../../../shared/services/hospitalPatientService';
import AppointmentStatusBadge from '../../appointments/components/AppointmentStatusBadge';

const PatientAppointments = ({
  patient,
  appointments = [],
  onBookAppointment,
  onOpenAppointmentInModule,
}) => {
  const [scope, setScope] = useState('all');
  const todayIso = getTodayIso();

  const patientAppointments = useMemo(() => {
    const list = appointments
      .filter((a) => a.patientId === patient.id)
      .sort((a, b) =>
        String(b.appointmentDate || b.date).localeCompare(
          String(a.appointmentDate || a.date)
        )
      );

    if (scope === 'upcoming') {
      return list.filter(
        (a) =>
          (a.appointmentDate || a.date) >= todayIso &&
          a.status !== 'Cancelled' &&
          a.status !== 'No Show' &&
          a.status !== 'Completed'
      );
    }
    if (scope === 'completed') {
      return list.filter((a) => a.status === 'Completed');
    }
    return list;
  }, [appointments, patient.id, scope, todayIso]);

  const isInactive = patient.status === 'Inactive';

  return (
    <GlassCard className="hp-pat-section-card">
      <div className="hp-pat-section-card-head">
        <div>
          <h3>Linked Appointment History</h3>
          <small>
            Synchronized live with the Hospital Appointments module for {patient.name} ({patient.id})
          </small>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="hp-appt-view-switch" role="group" aria-label="Filter patient appointments">
            {[
              { id: 'all', label: 'All' },
              { id: 'upcoming', label: 'Upcoming' },
              { id: 'completed', label: 'Completed' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                className={`hp-appt-switch-btn ${scope === item.id ? 'is-active' : ''}`}
                onClick={() => setScope(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <Button
            size="sm"
            variant="primary"
            icon="calendar_add_on"
            disabled={isInactive}
            onClick={onBookAppointment}
          >
            Book New Appointment
          </Button>
        </div>
      </div>

      {isInactive && (
        <AlertMessage type="info">
          This patient is currently marked <strong>Inactive</strong>. Reactivate the patient profile before booking new appointments.
        </AlertMessage>
      )}

      {patientAppointments.length === 0 ? (
        <EmptyState
          icon="event_busy"
          title="No appointments in this view"
          description={
            scope === 'upcoming'
              ? 'No upcoming consultations are currently scheduled for this patient.'
              : 'No consultation history recorded yet.'
          }
          action={
            !isInactive && (
              <Button size="sm" icon="calendar_add_on" onClick={onBookAppointment}>
                Book Appointment
              </Button>
            )
          }
        />
      ) : (
        <TableScrollShell
          metaLeft={
            <span>
              <strong>{patientAppointments.length}</strong> linked appointments
            </span>
          }
        >
          <table className="hp-table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Doctor</th>
                <th>Department</th>
                <th>Date &amp; Time</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patientAppointments.map((appt) => (
                <tr key={appt.id}>
                  <td>
                    <span className="hp-pat-id-chip">
                      {appt.appointmentNumber || appt.id}
                    </span>
                  </td>
                  <td>
                    <strong>{appt.doctorName}</strong>
                  </td>
                  <td>{appt.department}</td>
                  <td>
                    {formatDate(appt.appointmentDate || appt.date)} ·{' '}
                    {appt.startTime || appt.time}
                  </td>
                  <td>{appt.appointmentType || appt.type}</td>
                  <td>
                    <AppointmentStatusBadge status={appt.status} />
                  </td>
                  <td>
                    <Button
                      size="sm"
                      variant="glass"
                      icon="open_in_new"
                      onClick={() => onOpenAppointmentInModule(appt)}
                    >
                      View Appointment
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScrollShell>
      )}
    </GlassCard>
  );
};

export default PatientAppointments;
