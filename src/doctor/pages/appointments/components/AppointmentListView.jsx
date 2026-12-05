/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard, Button } from '../../../../shared/components/ui-elements';
import { TableScrollShell } from '../../../../shared/components/tables';
import { Pagination } from '../../../../shared/components/navigation';
import { EmptyState } from '../../../../shared/components/feedback';
import { FormSelect } from '../../../../shared/components/formelements';
import { formatDate, getInitials } from '../../../../shared/utils/formatters';
import { getDoctorValidNextStatuses } from '../../../services/doctorDataService';
import {
  AppointmentPriorityPill,
  AppointmentStatusPill,
} from './AppointmentStatusPill';

const PAGE_SIZE_OPTIONS = [
  { value: '6', label: '6 / page' },
  { value: '10', label: '10 / page' },
  { value: '20', label: '20 / page' },
];

const QUICK_ACTION_MAP = {
  Scheduled: { status: 'Confirmed', label: 'Confirm', icon: 'check_circle', tone: 'teal' },
  Confirmed: { status: 'Checked In', label: 'Check In', icon: 'how_to_reg', tone: 'blue' },
  'Checked In': { status: 'In Consultation', label: 'Start Consult', icon: 'stethoscope', tone: 'teal' },
  Waiting: { status: 'In Consultation', label: 'Start Consult', icon: 'stethoscope', tone: 'teal' },
  'In Consultation': { status: 'Completed', label: 'Complete', icon: 'task_alt', tone: 'teal' },
};

const AppointmentListView = ({
  appointments = [],
  patientsById = {},
  hasActiveFilters = false,
  onClearFilters,
  onNewAppointment,
  onSelectAppointment,
  onStatusAction,
  onReschedule,
  onCancel,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const hasPaymentColumn = useMemo(
    () => appointments.some((appt) => Boolean(appt.paymentStatus)),
    [appointments]
  );

  const totalPages = Math.max(1, Math.ceil(appointments.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleRows = useMemo(
    () =>
      appointments.slice((safePage - 1) * pageSize, safePage * pageSize),
    [appointments, safePage, pageSize]
  );

  if (appointments.length === 0) {
    return (
      <GlassCard className="dp-appt-list-card">
        <EmptyState
          icon={hasActiveFilters ? 'search_off' : 'event_busy'}
          title={
            hasActiveFilters
              ? 'No appointments match your filters'
              : 'No appointments scheduled'
          }
          description={
            hasActiveFilters
              ? 'Try clearing or adjusting your search query, date, status, or type filters.'
              : 'Your scheduled outpatient and tele-consult appointments will appear here. Create one to begin.'
          }
          action={
            <div className="dp-appt-empty-actions">
              {hasActiveFilters && (
                <Button variant="glass" icon="filter_alt_off" onClick={onClearFilters}>
                  Clear All Filters
                </Button>
              )}
              <Button variant="primary" icon="add" onClick={onNewAppointment}>
                + New Appointment
              </Button>
            </div>
          }
        />
      </GlassCard>
    );
  }

  const renderRowActions = (appt) => {
    const validNext = getDoctorValidNextStatuses(appt.status);
    const primaryNext = QUICK_ACTION_MAP[appt.status];
    const canModify =
      appt.status !== 'Completed' &&
      appt.status !== 'Cancelled' &&
      appt.status !== 'No Show';

    return (
      <div className="dp-appt-row-actions">
        {primaryNext && validNext.includes(primaryNext.status) && (
          <button
            type="button"
            className={`dp-mini-btn ${primaryNext.tone === 'teal' ? 'is-teal' : ''}`.trim()}
            onClick={() => onStatusAction(appt, primaryNext.status)}
            title={primaryNext.label}
          >
            <span className="material-symbols-outlined">{primaryNext.icon}</span>
            <span>{primaryNext.label}</span>
          </button>
        )}

        <button
          type="button"
          className="dp-mini-btn"
          onClick={() => onSelectAppointment(appt)}
          title="View appointment details"
        >
          <span className="material-symbols-outlined">visibility</span>
          <span>Details</span>
        </button>

        {canModify && (
          <>
            <button
              type="button"
              className="dp-appt-icon-action"
              onClick={() => onReschedule(appt)}
              aria-label={`Reschedule ${appt.appointmentNumber || appt.id}`}
              title="Reschedule appointment"
            >
              <span className="material-symbols-outlined">event_repeat</span>
            </button>

            {validNext.includes('No Show') && (
              <button
                type="button"
                className="dp-appt-icon-action"
                onClick={() => onStatusAction(appt, 'No Show')}
                aria-label={`Mark ${appt.appointmentNumber || appt.id} as No Show`}
                title="Mark No Show"
              >
                <span className="material-symbols-outlined">person_off</span>
              </button>
            )}

            {validNext.includes('Cancelled') && (
              <button
                type="button"
                className="dp-appt-icon-action is-danger"
                onClick={() => onCancel(appt)}
                aria-label={`Cancel ${appt.appointmentNumber || appt.id}`}
                title="Cancel appointment"
              >
                <span className="material-symbols-outlined">cancel</span>
              </button>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <GlassCard className="dp-appt-list-card">
      <div className="dp-appt-list-top">
        <span className="dp-appt-list-summary">
          Showing <strong>{visibleRows.length}</strong> of{' '}
          <strong>{appointments.length}</strong> appointments
        </span>

        <div className="dp-appt-rows-control">
          <span>Rows</span>
          <div style={{ width: '118px' }}>
            <FormSelect
              id="docApptPageSize"
              value={String(pageSize)}
              options={PAGE_SIZE_OPTIONS}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {/* Desktop / Tablet Glass Table */}
      <div className="dp-appt-desktop-table">
        <TableScrollShell>
          <table className="hp-table dp-appt-table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Patient</th>
                <th>Date &amp; Time</th>
                <th>Type</th>
                <th>Consultation Reason</th>
                <th>Status</th>
                <th>Priority</th>
                {hasPaymentColumn && <th>Payment</th>}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((appt) => {
                const patient = patientsById[appt.patientId];
                const avatar = patient?.personalInfo?.profilePhoto || null;
                const ageGender =
                  patient && (patient.age || patient.gender)
                    ? [
                        patient.age ? `${patient.age} yrs` : '',
                        patient.gender && patient.gender !== 'Prefer not to say'
                          ? patient.gender
                          : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')
                    : '';

                return (
                  <tr key={appt.id}>
                    <td>
                      <button
                        type="button"
                        className="dp-appt-id-btn"
                        onClick={() => onSelectAppointment(appt)}
                      >
                        {appt.appointmentNumber || appt.id}
                      </button>
                      <span className="dp-appt-subtext">{appt.department}</span>
                    </td>

                    <td>
                      <div className="dp-appt-patient-cell">
                        <span className="dp-appt-avatar">
                          {avatar ? (
                            <img src={avatar} alt={appt.patientName} />
                          ) : (
                            getInitials(appt.patientName)
                          )}
                        </span>
                        <div className="dp-appt-patient-meta">
                          <button
                            type="button"
                            className="dp-patient-btn"
                            onClick={() => onSelectAppointment(appt)}
                          >
                            {appt.patientName}
                          </button>
                          <small>
                            {appt.patientId || '—'}
                            {ageGender ? ` · ${ageGender}` : ''}
                          </small>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="dp-appt-datetime">
                        <strong>{formatDate(appt.appointmentDate || appt.date)}</strong>
                        <small>
                          {appt.startTime || appt.time}
                          {appt.endTime ? ` – ${appt.endTime}` : ''}
                        </small>
                      </div>
                    </td>

                    <td>
                      <div className="dp-appt-type-cell">
                        <strong>{appt.appointmentType || appt.type}</strong>
                        <small>{appt.consultationMode || 'In-Person'}</small>
                      </div>
                    </td>

                    <td>
                      <span className="dp-appt-reason-text" title={appt.reasonForVisit}>
                        {appt.reasonForVisit || '—'}
                      </span>
                    </td>

                    <td>
                      <AppointmentStatusPill status={appt.status} />
                    </td>

                    <td>
                      <AppointmentPriorityPill priority={appt.priority || 'Normal'} />
                    </td>

                    {hasPaymentColumn && (
                      <td>
                        <span className="dp-source-tag">
                          {appt.paymentStatus || '—'}
                        </span>
                      </td>
                    )}

                    <td>{renderRowActions(appt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScrollShell>
      </div>

      {/* Mobile Appointment Cards */}
      <div className="dp-appt-mobile-cards">
        {visibleRows.map((appt) => {
          const patient = patientsById[appt.patientId];
          const avatar = patient?.personalInfo?.profilePhoto || null;
          const ageGender =
            patient && (patient.age || patient.gender)
              ? [
                  patient.age ? `${patient.age} yrs` : '',
                  patient.gender && patient.gender !== 'Prefer not to say'
                    ? patient.gender
                    : '',
                ]
                  .filter(Boolean)
                  .join(' · ')
              : '';

          return (
            <article key={appt.id} className="dp-appt-mobile-card">
              <div className="dp-appt-mobile-head">
                <button
                  type="button"
                  className="dp-appt-id-btn"
                  onClick={() => onSelectAppointment(appt)}
                >
                  {appt.appointmentNumber || appt.id}
                </button>
                <AppointmentStatusPill status={appt.status} />
              </div>

              <div className="dp-appt-patient-cell">
                <span className="dp-appt-avatar">
                  {avatar ? (
                    <img src={avatar} alt={appt.patientName} />
                  ) : (
                    getInitials(appt.patientName)
                  )}
                </span>
                <div className="dp-appt-patient-meta">
                  <button
                    type="button"
                    className="dp-patient-btn"
                    onClick={() => onSelectAppointment(appt)}
                  >
                    {appt.patientName}
                  </button>
                  <small>
                    {appt.patientId || '—'}
                    {ageGender ? ` · ${ageGender}` : ''}
                  </small>
                </div>
                <AppointmentPriorityPill priority={appt.priority || 'Normal'} />
              </div>

              <div className="dp-appt-mobile-meta">
                <span>
                  <span className="material-symbols-outlined">calendar_today</span>
                  {formatDate(appt.appointmentDate || appt.date)} ·{' '}
                  {appt.startTime || appt.time}
                </span>
                <span>
                  <span className="material-symbols-outlined">medical_services</span>
                  {appt.appointmentType || appt.type} ({appt.consultationMode || 'In-Person'})
                </span>
              </div>

              {appt.reasonForVisit && (
                <p className="dp-appt-mobile-reason">{appt.reasonForVisit}</p>
              )}

              {renderRowActions(appt)}
            </article>
          );
        })}
      </div>

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={appointments.length}
        onPageChange={setCurrentPage}
      />
    </GlassCard>
  );
};

export default AppointmentListView;
