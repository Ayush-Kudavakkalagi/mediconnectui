/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GlassCard } from '../../../shared/components/ui-elements';
import { FormSelect } from '../../../shared/components/formelements';
import { Pagination } from '../../../shared/components/navigation';
import { EmptyState } from '../../../shared/components/feedback';
import { TableScrollShell } from '../../../shared/components/tables';
import { formatDate, getInitials } from '../../../shared/utils/formatters';
import {
  getPatientAppointmentMetrics,
  isPatientFollowUpRequired,
  isPatientNewThisMonth,
} from '../../../shared/services/hospitalPatientService';
import PatientStatusBadge from './PatientStatusBadge';
import PatientCard from './PatientCard';

const ROW_PAGE_OPTIONS = [
  { value: '5', label: '5 / page' },
  { value: '8', label: '8 / page' },
  { value: '12', label: '12 / page' },
  { value: '20', label: '20 / page' },
];

const PatientActionsDropdown = ({
  patient,
  onViewProfile,
  onEdit,
  onToggleStatus,
}) => {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const updatePos = () => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = 218;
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

  const isInactive = patient.status === 'Inactive';

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`hp-pat-action-trigger ${open ? 'is-open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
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
            className="hp-pat-action-menu"
            style={menuStyle}
          >
            <button
              type="button"
              role="menuitem"
              className="hp-pat-action-item"
              onClick={() => {
                setOpen(false);
                onViewProfile(patient, 'overview');
              }}
            >
              <span className="material-symbols-outlined">visibility</span>
              <span>View Patient</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="hp-pat-action-item"
              onClick={() => {
                setOpen(false);
                onEdit(patient);
              }}
            >
              <span className="material-symbols-outlined">edit</span>
              <span>Edit Patient</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="hp-pat-action-item"
              onClick={() => {
                setOpen(false);
                onViewProfile(patient, 'appointments');
              }}
            >
              <span className="material-symbols-outlined">calendar_month</span>
              <span>View Appointments</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="hp-pat-action-item"
              onClick={() => {
                setOpen(false);
                onViewProfile(patient, 'medical');
              }}
            >
              <span className="material-symbols-outlined">clinical_notes</span>
              <span>View Medical Records</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="hp-pat-action-item"
              onClick={() => {
                setOpen(false);
                onViewProfile(patient, 'documents');
              }}
            >
              <span className="material-symbols-outlined">upload_file</span>
              <span>Upload Documents</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className={`hp-pat-action-item ${isInactive ? '' : 'is-danger'}`}
              onClick={() => {
                setOpen(false);
                onToggleStatus(patient);
              }}
            >
              <span className="material-symbols-outlined">
                {isInactive ? 'how_to_reg' : 'person_off'}
              </span>
              <span>{isInactive ? 'Reactivate Patient' : 'Deactivate Patient'}</span>
            </button>
          </div>,
          document.body
        )}
    </>
  );
};

const PatientTable = ({
  patients = [],
  appointments = [],
  isLoading = false,
  onClearFilters,
  onAddNew,
  onViewProfile,
  onEdit,
  onToggleStatus,
}) => {
  const [sortConfig, setSortConfig] = useState({
    key: 'registrationDate',
    direction: 'desc',
  });
  const [pageSize, setPageSize] = useState(8);
  const [currentPage, setCurrentPage] = useState(1);

  const metricsByPatientId = useMemo(() => {
    const map = {};
    patients.forEach((p) => {
      map[p.id] = getPatientAppointmentMetrics(p.id, appointments);
    });
    return map;
  }, [patients, appointments]);

  const toggleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
    setCurrentPage(1);
  };

  const sortedPatients = useMemo(() => {
    const dir = sortConfig.direction === 'asc' ? 1 : -1;
    return [...patients].sort((a, b) => {
      if (sortConfig.key === 'totalAppointments') {
        const aCnt = metricsByPatientId[a.id]?.totalCount || 0;
        const bCnt = metricsByPatientId[b.id]?.totalCount || 0;
        return (aCnt - bCnt) * dir;
      }
      if (sortConfig.key === 'age') {
        return (Number(a.age || 0) - Number(b.age || 0)) * dir;
      }
      if (sortConfig.key === 'lastVisit') {
        const aLv = metricsByPatientId[a.id]?.latestVisitDate || a.lastVisit || '';
        const bLv = metricsByPatientId[b.id]?.latestVisitDate || b.lastVisit || '';
        return String(aLv).localeCompare(String(bLv)) * dir;
      }
      const aVal = String(a[sortConfig.key] ?? '').toLowerCase();
      const bVal = String(b[sortConfig.key] ?? '').toLowerCase();
      if (aVal < bVal) return -dir;
      if (aVal > bVal) return dir;
      return 0;
    });
  }, [patients, sortConfig, metricsByPatientId]);

  const totalPages = Math.max(1, Math.ceil(sortedPatients.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = sortedPatients.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return 'unfold_more';
    return sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward';
  };

  if (isLoading) {
    return (
      <GlassCard className="hp-pat-table-card">
        <div className="hp-pat-skeleton-list" aria-busy="true" aria-label="Loading patients">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="hp-pat-skeleton-row" />
          ))}
        </div>
      </GlassCard>
    );
  }

  if (patients.length === 0) {
    return (
      <GlassCard className="hp-pat-table-card">
        <EmptyState
          icon="person_off"
          title="No patients found"
          description="No patient records match the active tab or search filters."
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
                onClick={onAddNew}
              >
                <span className="material-symbols-outlined">person_add</span>
                Add New Patient
              </button>
            </div>
          }
        />
      </GlassCard>
    );
  }

  return (
    <GlassCard className="hp-pat-table-card">
      <TableScrollShell
        className="hp-pat-desktop-table"
        metaLeft={
          <span>
            Showing <strong>{paginatedRows.length}</strong> of{' '}
            <strong>{sortedPatients.length}</strong> patients
          </span>
        }
        metaRight={
          <div className="hp-pat-rows-control">
            <span>Rows per page</span>
            <div style={{ width: '124px' }}>
              <FormSelect
                id="patRowsPerPage"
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
        <table className="hp-table hp-pat-table">
          <thead>
            <tr>
              <th className="is-sortable" onClick={() => toggleSort('name')}>
                <span className="hp-th-inner">
                  <span>Patient</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('name')}
                  </span>
                </span>
              </th>
              <th className="is-sortable" onClick={() => toggleSort('id')}>
                <span className="hp-th-inner">
                  <span>Patient ID</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('id')}
                  </span>
                </span>
              </th>
              <th className="is-sortable" onClick={() => toggleSort('age')}>
                <span className="hp-th-inner">
                  <span>Age / Gender</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('age')}
                  </span>
                </span>
              </th>
              <th>Contact Information</th>
              <th className="is-sortable" onClick={() => toggleSort('bloodGroup')}>
                <span className="hp-th-inner">
                  <span>Blood Group</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('bloodGroup')}
                  </span>
                </span>
              </th>
              <th className="is-sortable" onClick={() => toggleSort('lastVisit')}>
                <span className="hp-th-inner">
                  <span>Last Visit</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('lastVisit')}
                  </span>
                </span>
              </th>
              <th
                className="is-sortable"
                onClick={() => toggleSort('totalAppointments')}
              >
                <span className="hp-th-inner">
                  <span>Total Appointments</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('totalAppointments')}
                  </span>
                </span>
              </th>
              <th className="is-sortable" onClick={() => toggleSort('status')}>
                <span className="hp-th-inner">
                  <span>Patient Status</span>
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
              const metrics = metricsByPatientId[row.id];
              const isNew = isPatientNewThisMonth(row);
              const followUp = isPatientFollowUpRequired(row, appointments);
              const lastVisitVal = metrics?.latestVisitDate || row.lastVisit;

              return (
                <tr key={row.id}>
                  <td>
                    <div className="hp-pat-person-cell">
                      <span className="hp-pat-avatar">
                        {row.personalInfo?.profilePhoto ? (
                          <img src={row.personalInfo.profilePhoto} alt={row.name} />
                        ) : (
                          getInitials(row.name)
                        )}
                      </span>
                      <div className="hp-pat-person-info">
                        <button
                          type="button"
                          className="hp-pat-name-link"
                          onClick={() => onViewProfile(row, 'overview')}
                        >
                          {row.name}
                        </button>
                        <small>Reg. {formatDate(row.registrationDate)}</small>
                      </div>
                    </div>
                  </td>

                  <td>
                    <span className="hp-pat-id-chip">{row.id}</span>
                  </td>

                  <td>
                    <div className="hp-pat-age-col">
                      <strong>{row.age !== '' ? `${row.age} yrs` : '—'}</strong>
                      <small>{row.gender}</small>
                    </div>
                  </td>

                  <td>
                    <div className="hp-pat-contact-col">
                      <strong>{row.phone || '—'}</strong>
                      <small>{row.email || 'No email'}</small>
                    </div>
                  </td>

                  <td>
                    <span className="hp-pat-blood-pill">{row.bloodGroup}</span>
                  </td>

                  <td>{formatDate(lastVisitVal)}</td>

                  <td>
                    <button
                      type="button"
                      className="hp-pat-appt-count-btn"
                      onClick={() => onViewProfile(row, 'appointments')}
                    >
                      <strong>{metrics?.totalCount || 0}</strong>
                      <span>visits</span>
                    </button>
                  </td>

                  <td>
                    <div className="hp-pat-badge-cluster">
                      <PatientStatusBadge status={row.status} />
                      {row.isDraft && <PatientStatusBadge status="Draft" />}
                      {isNew && <PatientStatusBadge status="New" />}
                      {followUp && <PatientStatusBadge status="Follow-up" />}
                    </div>
                  </td>

                  <td>
                    <PatientActionsDropdown
                      patient={row}
                      onViewProfile={onViewProfile}
                      onEdit={onEdit}
                      onToggleStatus={onToggleStatus}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </TableScrollShell>

      {/* Mobile Patient Cards */}
      <div className="hp-pat-mobile-list">
        {paginatedRows.map((row) => (
          <PatientCard
            key={row.id}
            patient={row}
            appointments={appointments}
            metrics={metricsByPatientId[row.id]}
            onViewProfile={onViewProfile}
            onEdit={onEdit}
            onToggleStatus={onToggleStatus}
          />
        ))}
      </div>

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={sortedPatients.length}
        onPageChange={setCurrentPage}
      />
    </GlassCard>
  );
};

export default PatientTable;
