/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GlassCard } from '../../../shared/components/ui-elements';
import { FormSelect } from '../../../shared/components/formelements';
import { Pagination } from '../../../shared/components/navigation';
import { EmptyState } from '../../../shared/components/feedback';
import { TableScrollShell } from '../../../shared/components/tables';
import { formatCurrency, getInitials } from '../../../shared/utils/formatters';
import {
  computeDoctorLiveAvailability,
  getTodayIsoDate,
} from '../../../shared/services/hospitalDoctorService';
import DoctorAvailabilityBadge from './DoctorAvailabilityBadge';

const ROW_PAGE_OPTIONS = [
  { value: '6', label: '6 / page' },
  { value: '12', label: '12 / page' },
  { value: '18', label: '18 / page' },
];

const DoctorRowDropdown = ({
  doctor,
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
    const menuWidth = 205;
    const estHeight = 230;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estHeight && rect.top > estHeight;
    setMenuStyle({
      position: 'fixed',
      top: openUp ? Math.max(8, rect.top - estHeight - 6) : rect.bottom + 6,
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

  const isInactive =
    doctor.employmentInfo?.status === 'Inactive' || !doctor.active;

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        className={`hp-doc-list-action-btn ${open ? 'is-open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
      >
        <span>Actions</span>
        <span className="material-symbols-outlined">expand_more</span>
      </button>

      {open &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            className="hp-doc-action-menu"
            style={menuStyle}
          >
            <button
              type="button"
              role="menuitem"
              className="hp-doc-action-item"
              onClick={() => {
                setOpen(false);
                onViewProfile(doctor, 'overview');
              }}
            >
              <span className="material-symbols-outlined">visibility</span>
              <span>View Profile</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="hp-doc-action-item"
              onClick={() => {
                setOpen(false);
                onEdit(doctor);
              }}
            >
              <span className="material-symbols-outlined">edit</span>
              <span>Edit Doctor</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="hp-doc-action-item"
              onClick={() => {
                setOpen(false);
                onViewProfile(doctor, 'schedule');
              }}
            >
              <span className="material-symbols-outlined">calendar_month</span>
              <span>Manage Schedule</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="hp-doc-action-item"
              onClick={() => {
                setOpen(false);
                onViewProfile(doctor, 'appointments');
              }}
            >
              <span className="material-symbols-outlined">event_note</span>
              <span>View Appointments</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className={`hp-doc-action-item ${isInactive ? '' : 'is-danger'}`}
              onClick={() => {
                setOpen(false);
                onToggleStatus(doctor);
              }}
            >
              <span className="material-symbols-outlined">
                {isInactive ? 'how_to_reg' : 'person_off'}
              </span>
              <span>{isInactive ? 'Reactivate Doctor' : 'Deactivate Doctor'}</span>
            </button>
          </div>,
          document.body
        )}
    </>
  );
};

const DoctorList = ({
  doctors = [],
  appointments = [],
  onClearFilters,
  onAddNew,
  onViewProfile,
  onEdit,
  onToggleStatus,
}) => {
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [pageSize, setPageSize] = useState(6);
  const [currentPage, setCurrentPage] = useState(1);
  const todayIso = getTodayIsoDate();

  const toggleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
    setCurrentPage(1);
  };

  const sortedDoctors = useMemo(() => {
    const dir = sortConfig.direction === 'asc' ? 1 : -1;
    return [...doctors].sort((a, b) => {
      if (sortConfig.key === 'experienceYears') {
        return ((a.experienceYears || 0) - (b.experienceYears || 0)) * dir;
      }
      if (sortConfig.key === 'fee') {
        const aFee = Number(a.employmentInfo?.consultationFee || 0);
        const bFee = Number(b.employmentInfo?.consultationFee || 0);
        return (aFee - bFee) * dir;
      }
      const aVal = String(a[sortConfig.key] ?? '').toLowerCase();
      const bVal = String(b[sortConfig.key] ?? '').toLowerCase();
      if (aVal < bVal) return -dir;
      if (aVal > bVal) return dir;
      return 0;
    });
  }, [doctors, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedDoctors.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = sortedDoctors.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return 'unfold_more';
    return sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward';
  };

  if (doctors.length === 0) {
    return (
      <GlassCard className="hp-doc-list-card">
        <EmptyState
          icon="stethoscope"
          title="No doctors match your filters"
          description="Clear active search filters or register a new doctor."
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
                Add New Doctor
              </button>
            </div>
          }
        />
      </GlassCard>
    );
  }

  return (
    <GlassCard className="hp-doc-list-card">
      <TableScrollShell
        metaLeft={
          <span>
            Showing <strong>{paginatedRows.length}</strong> of{' '}
            <strong>{sortedDoctors.length}</strong> doctors
          </span>
        }
        metaRight={
          <div className="hp-doc-rows-control">
            <span>Rows per page</span>
            <div style={{ width: '124px' }}>
              <FormSelect
                id="docRowsPerPage"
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
        <table className="hp-table">
          <thead>
            <tr>
              <th className="is-sortable" onClick={() => toggleSort('name')}>
                <span className="hp-th-inner">
                  <span>Doctor</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('name')}
                  </span>
                </span>
              </th>
              <th className="is-sortable" onClick={() => toggleSort('doctorId')}>
                <span className="hp-th-inner">
                  <span>Doctor ID</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('doctorId')}
                  </span>
                </span>
              </th>
              <th className="is-sortable" onClick={() => toggleSort('specialization')}>
                <span className="hp-th-inner">
                  <span>Specialization</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('specialization')}
                  </span>
                </span>
              </th>
              <th className="is-sortable" onClick={() => toggleSort('department')}>
                <span className="hp-th-inner">
                  <span>Department</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('department')}
                  </span>
                </span>
              </th>
              <th
                className="is-sortable"
                onClick={() => toggleSort('experienceYears')}
              >
                <span className="hp-th-inner">
                  <span>Experience</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('experienceYears')}
                  </span>
                </span>
              </th>
              <th className="is-sortable" onClick={() => toggleSort('fee')}>
                <span className="hp-th-inner">
                  <span>Consultation Fee</span>
                  <span className="material-symbols-outlined">
                    {renderSortIcon('fee')}
                  </span>
                </span>
              </th>
              <th>Availability</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedRows.map((doc) => {
              const photo = doc.personalInfo?.profilePhoto || doc.avatar;
              const liveAvail = computeDoctorLiveAvailability(
                doc,
                appointments,
                todayIso
              );
              return (
                <tr key={doc.id}>
                  <td>
                    <div className="hp-doc-list-person">
                      <span className="hp-doc-list-avatar">
                        {photo ? (
                          <img src={photo} alt={doc.name} />
                        ) : (
                          getInitials(doc.name)
                        )}
                      </span>
                      <div>
                        <button
                          type="button"
                          className="hp-doc-name-link"
                          onClick={() => onViewProfile(doc, 'overview')}
                        >
                          {doc.name}
                        </button>
                        <small>{doc.qualification}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="hp-doc-id-chip">{doc.doctorId || doc.id}</span>
                  </td>
                  <td>{doc.specialization}</td>
                  <td>{doc.department}</td>
                  <td>{doc.experience}</td>
                  <td>
                    <strong>
                      {formatCurrency(doc.employmentInfo?.consultationFee ?? 0)}
                    </strong>
                  </td>
                  <td>
                    <DoctorAvailabilityBadge status={liveAvail} />
                  </td>
                  <td>
                    <DoctorRowDropdown
                      doctor={doc}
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

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={sortedDoctors.length}
        onPageChange={setCurrentPage}
      />
    </GlassCard>
  );
};

export default DoctorList;
