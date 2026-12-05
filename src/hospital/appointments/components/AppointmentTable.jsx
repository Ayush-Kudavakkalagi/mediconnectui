/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GlassCard } from '../../../shared/components/ui-elements';
import { Pagination } from '../../../shared/components/navigation';
import { FormSelect } from '../../../shared/components/formelements';
import { EmptyState } from '../../../shared/components/feedback';
import { TableScrollShell } from '../../../shared/components/tables';
import { formatDate, getInitials } from '../../../shared/utils/formatters';
import {
  getValidNextStatuses,
  parseTimeToMinutes,
} from '../../../shared/services/hospitalAppointmentService';
import AppointmentStatusBadge from './AppointmentStatusBadge';
import AppointmentCard from './AppointmentCard';

const STATUS_ACTION_LABELS = {
  Confirmed: { label: 'Confirm Appointment', icon: 'check_circle' },
  'Checked In': { label: 'Check In Patient', icon: 'how_to_reg' },
  'In Consultation': { label: 'Start Consultation', icon: 'stethoscope' },
  Completed: { label: 'Mark Completed', icon: 'task_alt' },
  'No Show': { label: 'Mark No Show', icon: 'person_off' },
};

const ROW_PAGE_OPTIONS = [
  { value: '5', label: '5 / page' },
  { value: '8', label: '8 / page' },
  { value: '12', label: '12 / page' },
  { value: '20', label: '20 / page' },
];

const ActionsDropdown = ({
  appointment,
  onViewDetails,
  onEdit,
  onReschedule,
  onStatusAction,
  onCancel,
}) => {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const validNext = getValidNextStatuses(appointment.status);
  const canModify =
    appointment.status !== 'Completed' &&
    appointment.status !== 'Cancelled' &&
    appointment.status !== 'No Show';

  const updatePos = () => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = 212;
    const estimatedHeight = 250;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight && rect.top > estimatedHeight;
    setMenuStyle({
      position: 'fixed',
      top: openUp ? Math.max(8, rect.top - estimatedHeight - 6) : rect.bottom + 6,
      left: Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)),
      width: menuWidth,
    });
  };

  useEffect(() => {
    if (!open) return undefined;
    updatePos();
    const handleOutside = (e) => {
      if (btnRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) {
        return;
      }
      setOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleReposition = () => updatePos();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [open]);

  const lifecycleItems = validNext
    .filter((s) => STATUS_ACTION_LABELS[s])
    .map((s) => ({ status: s, ...STATUS_ACTION_LABELS[s] }));

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`hp-appt-action-trigger ${open ? 'is-open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span>Actions</span>
        <span className="material-symbols-outlined" aria-hidden="true">
          expand_more
        </span>
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            className="hp-appt-action-menu"
            style={menuStyle}
          >
            <button
              type="button"
              role="menuitem"
              className="hp-appt-action-item"
              onClick={() => {
                setOpen(false);
                onViewDetails(appointment);
              }}
            >
              <span className="material-symbols-outlined">visibility</span>
              <span>View Details</span>
            </button>

            {canModify && (
              <button
                type="button"
                role="menuitem"
                className="hp-appt-action-item"
                onClick={() => {
                  setOpen(false);
                  onEdit(appointment);
                }}
              >
                <span className="material-symbols-outlined">edit</span>
                <span>Edit Appointment</span>
              </button>
            )}

            {lifecycleItems.map((item) => (
              <button
                key={item.status}
                type="button"
                role="menuitem"
                className="hp-appt-action-item"
                onClick={() => {
                  setOpen(false);
                  onStatusAction(appointment, item.status);
                }}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}

            {canModify && (
              <button
                type="button"
                role="menuitem"
                className="hp-appt-action-item"
                onClick={() => {
                  setOpen(false);
                  onReschedule(appointment);
                }}
              >
                <span className="material-symbols-outlined">event_repeat</span>
                <span>Reschedule</span>
              </button>
            )}

            {validNext.includes('Cancelled') && (
              <button
                type="button"
                role="menuitem"
                className="hp-appt-action-item is-danger"
                onClick={() => {
                  setOpen(false);
                  onCancel(appointment);
                }}
              >
                <span className="material-symbols-outlined">cancel</span>
                <span>Cancel Appointment</span>
              </button>
            )}
          </div>,
          document.body
        )}
    </>
  );
};

const AppointmentTable = ({
  appointments = [],
  patientsById = {},
  doctorsById = {},
  isLoading = false,
  onClearFilters,
  onBookNew,
  onViewDetails,
  onEdit,
  onReschedule,
  onStatusAction,
  onCancel,
}) => {
  const [sortConfig, setSortConfig] = useState({
    key: 'appointmentDate',
    direction: 'desc',
  });
  const [pageSize, setPageSize] = useState(8);
  const [currentPage, setCurrentPage] = useState(1);

  const toggleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
    setCurrentPage(1);
  };

  const sortedAppointments = useMemo(() => {
    const dir = sortConfig.direction === 'asc' ? 1 : -1;
    return [...appointments].sort((a, b) => {
      if (sortConfig.key === 'appointmentDate') {
        const aDate = `${a.appointmentDate || a.date}`;
        const bDate = `${b.appointmentDate || b.date}`;
        if (aDate !== bDate) return aDate < bDate ? -dir : dir;
        const aMins = parseTimeToMinutes(a.startTime || a.time);
        const bMins = parseTimeToMinutes(b.startTime || b.time);
        return (aMins - bMins) * dir;
      }
      const aVal = String(a[sortConfig.key] ?? '').toLowerCase();
      const bVal = String(b[sortConfig.key] ?? '').toLowerCase();
      if (aVal < bVal) return -dir;
      if (aVal > bVal) return dir;
      return 0;
    });
  }, [appointments, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedAppointments.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = sortedAppointments.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return 'unfold_more';
    return sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward';
  };

  if (isLoading) {
    return (
      <GlassCard className="hp-appt-table-card">
        <div className="hp-appt-skeleton-list" aria-busy="true" aria-label="Loading appointments">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="hp-appt-skeleton-row" />
          ))}
        </div>
      </GlassCard>
    );
  }

  if (appointments.length === 0) {
    return (
      <GlassCard className="hp-appt-table-card">
        <EmptyState
          icon="event_busy"
          title="No appointments found"
          description="No appointments match the selected tab or active filters."
          action={
            <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              {onClearFilters && (
                <button
                  type="button"
                  className="hp-btn hp-btn-glass"
                  onClick={onClearFilters}
                >
                  Clear Filters
                </button>
              )}
              <button
                type="button"
                className="hp-btn hp-btn-primary"
                onClick={onBookNew}
              >
                <span className="material-symbols-outlined">add</span>
                New Appointment
              </button>
            </div>
          }
        />
      </GlassCard>
    );
  }

  return (
    <GlassCard className="hp-appt-table-card">
      {/* Desktop / Tablet Glass Table + Header Slide Controls */}
      <TableScrollShell
        className="hp-appt-desktop-table"
        metaLeft={
          <span className="hp-appt-table-count">
            Showing <strong>{paginatedRows.length}</strong> of{' '}
            <strong>{sortedAppointments.length}</strong> appointments
          </span>
        }
        metaRight={
          <div className="hp-appt-rows-control">
            <span>Rows per page</span>
            <div style={{ width: '124px' }}>
              <FormSelect
                id="apptRowsPerPage"
                value={String(pageSize)}
                options={ROW_PAGE_OPTIONS}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
              />
            </div>
          </div>
        }
      >
        <table className="hp-table hp-appt-table">
          <thead>
            <tr>
              <th
                className="is-sortable"
                onClick={() => toggleSort('appointmentNumber')}
              >
                <span className="hp-th-inner">
                  <span>Appointment ID</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('appointmentNumber')}
                  </span>
                </span>
              </th>
              <th
                className="is-sortable"
                onClick={() => toggleSort('patientName')}
              >
                <span className="hp-th-inner">
                  <span>Patient</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('patientName')}
                  </span>
                </span>
              </th>
              <th
                className="is-sortable"
                onClick={() => toggleSort('doctorName')}
              >
                <span className="hp-th-inner">
                  <span>Doctor</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('doctorName')}
                  </span>
                </span>
              </th>
              <th
                className="is-sortable"
                onClick={() => toggleSort('department')}
              >
                <span className="hp-th-inner">
                  <span>Department</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('department')}
                  </span>
                </span>
              </th>
              <th
                className="is-sortable"
                onClick={() => toggleSort('appointmentDate')}
              >
                <span className="hp-th-inner">
                  <span>Date</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('appointmentDate')}
                  </span>
                </span>
              </th>
              <th>Time</th>
              <th>Type</th>
              <th
                className="is-sortable"
                onClick={() => toggleSort('status')}
              >
                <span className="hp-th-inner">
                  <span>Status</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('status')}
                  </span>
                </span>
              </th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {paginatedRows.map((row) => {
              const patient = patientsById[row.patientId];
              const doctor = doctorsById[row.doctorId];
              const phone = patient?.phone || row.patientPhone || '—';
              const spec = doctor?.specialization || row.department;

              return (
                <tr key={row.id}>
                  <td>
                    <div className="hp-appt-id-col">
                      <button
                        type="button"
                        className="hp-appt-id-link"
                        onClick={() => onViewDetails(row)}
                      >
                        {row.appointmentNumber || row.id}
                      </button>
                      {row.priority && row.priority !== 'Normal' && (
                        <span
                          className={`hp-appt-priority-pill is-${row.priority.toLowerCase()}`}
                        >
                          {row.priority}
                        </span>
                      )}
                    </div>
                  </td>

                  <td>
                    <div className="hp-appt-person-cell">
                      <span className="hp-appt-avatar is-patient">
                        {getInitials(row.patientName)}
                      </span>
                      <div className="hp-appt-person-info">
                        <strong>{row.patientName}</strong>
                        <small>
                          {row.patientId || 'New'} · {phone}
                        </small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <div className="hp-appt-person-cell">
                      <span className="hp-appt-avatar is-doctor">
                        {doctor?.avatar ? (
                          <img src={doctor.avatar} alt={row.doctorName} />
                        ) : (
                          getInitials(row.doctorName)
                        )}
                      </span>
                      <div className="hp-appt-person-info">
                        <strong>{row.doctorName}</strong>
                        <small>{spec}</small>
                      </div>
                    </div>
                  </td>

                  <td>{row.department}</td>

                  <td>{formatDate(row.appointmentDate || row.date)}</td>

                  <td>
                    <div className="hp-appt-time-col">
                      <strong>{row.startTime || row.time}</strong>
                      <small>{row.endTime ? `to ${row.endTime}` : ''}</small>
                    </div>
                  </td>

                  <td>
                    <div className="hp-appt-type-col">
                      <span>{row.appointmentType || row.type}</span>
                      <small className="hp-appt-mode-chip">
                        <span className="material-symbols-outlined" aria-hidden="true">
                          {row.consultationMode === 'Online' ? 'videocam' : 'local_hospital'}
                        </span>
                        {row.consultationMode || 'In-Person'}
                      </small>
                    </div>
                  </td>

                  <td>
                    <AppointmentStatusBadge status={row.status} />
                  </td>

                  <td>
                    <ActionsDropdown
                      appointment={row}
                      onViewDetails={onViewDetails}
                      onEdit={onEdit}
                      onReschedule={onReschedule}
                      onStatusAction={onStatusAction}
                      onCancel={onCancel}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableScrollShell>

      {/* Mobile Glass Card List */}
      <div className="hp-appt-mobile-list">
        {paginatedRows.map((row) => (
          <AppointmentCard
            key={row.id}
            appointment={row}
            patientRecord={patientsById[row.patientId]}
            doctorRecord={doctorsById[row.doctorId]}
            onViewDetails={onViewDetails}
            onEdit={onEdit}
            onReschedule={onReschedule}
            onStatusAction={onStatusAction}
            onCancel={onCancel}
          />
        ))}
      </div>

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={sortedAppointments.length}
        onPageChange={setCurrentPage}
      />
    </GlassCard>
  );
};

export default AppointmentTable;
