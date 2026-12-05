/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormSelect,
} from '../../../shared/components/formelements';
import { TableScrollShell } from '../../../shared/components/tables';
import { EmptyState } from '../../../shared/components/feedback';
import { formatDate } from '../../../shared/utils/formatters';
import { APPOINTMENT_STATUSES } from '../../../shared/services/hospitalAppointmentService';
import AppointmentStatusBadge from '../../appointments/components/AppointmentStatusBadge';

const DoctorAppointments = ({
  doctor,
  appointments = [],
  onOpenAppointmentInModule,
  onOpenPatientInModule,
}) => {
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = useMemo(() => {
    return appointments
      .filter((a) => {
        const sameDoc =
          a.doctorId === doctor.id ||
          String(a.doctorName || '').toLowerCase() ===
            String(doctor.name || '').toLowerCase();
        if (!sameDoc) return false;
        const apptDate = a.appointmentDate || a.date;
        if (dateFilter && apptDate !== dateFilter) return false;
        if (statusFilter && a.status !== statusFilter) return false;
        return true;
      })
      .sort((a, b) =>
        String(b.appointmentDate || b.date).localeCompare(
          String(a.appointmentDate || a.date)
        )
      );
  }, [appointments, doctor, dateFilter, statusFilter]);

  return (
    <GlassCard className="hp-doc-section-card">
      <div className="hp-doc-section-card-head">
        <div>
          <h3>Doctor Appointments</h3>
          <small>
            Live bookings assigned to {doctor.name} synchronized with the Appointments module
          </small>
        </div>

        <div className="hp-doc-appt-filters">
          <FormDatePicker
            id="docApptDateFilter"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
          <div style={{ minWidth: '170px' }}>
            <FormSelect
              id="docApptStatusFilter"
              value={statusFilter}
              placeholder="All Statuses"
              options={APPOINTMENT_STATUSES}
              onChange={(e) => setStatusFilter(e.target.value)}
            />
          </div>
          {(dateFilter || statusFilter) && (
            <Button
              size="sm"
              variant="glass"
              icon="filter_alt_off"
              onClick={() => {
                setDateFilter('');
                setStatusFilter('');
              }}
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="event_note"
          title="No matching appointments"
          description="No consultation records match the selected date or status filters for this physician."
        />
      ) : (
        <TableScrollShell
          metaLeft={
            <span>
              <strong>{filtered.length}</strong> assigned appointments
            </span>
          }
        >
          <table className="hp-table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Patient Name</th>
                <th>Appointment Date</th>
                <th>Time</th>
                <th>Department</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((appt) => (
                <tr key={appt.id}>
                  <td>
                    <span className="hp-doc-id-chip">
                      {appt.appointmentNumber || appt.id}
                    </span>
                  </td>
                  <td>
                    <strong>{appt.patientName}</strong>
                  </td>
                  <td>{formatDate(appt.appointmentDate || appt.date)}</td>
                  <td>{appt.startTime || appt.time}</td>
                  <td>{appt.department}</td>
                  <td>{appt.appointmentType || appt.type}</td>
                  <td>
                    <AppointmentStatusBadge status={appt.status} />
                  </td>
                  <td>
                    <div className="hp-doc-inline-actions">
                      <Button
                        size="sm"
                        variant="glass"
                        icon="open_in_new"
                        onClick={() => onOpenAppointmentInModule(appt)}
                      >
                        View Appointment
                      </Button>
                      {appt.patientId && (
                        <Button
                          size="sm"
                          variant="glass"
                          icon="person"
                          onClick={() => onOpenPatientInModule(appt.patientId)}
                        >
                          View Patient
                        </Button>
                      )}
                    </div>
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

export default DoctorAppointments;
