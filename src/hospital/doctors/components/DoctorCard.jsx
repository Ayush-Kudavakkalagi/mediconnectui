/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GlassCard } from '../../../shared/components/ui-elements';
import { formatCurrency, formatDate, getInitials } from '../../../shared/utils/formatters';
import {
  computeDoctorLiveAvailability,
  getTodayIsoDate,
} from '../../../shared/services/hospitalDoctorService';
import { generateDoctorTimeSlots } from '../../../shared/services/hospitalAppointmentService';
import DoctorAvailabilityBadge from './DoctorAvailabilityBadge';
import DoctorStatusBadge from './DoctorStatusBadge';

const findNextSlotLabel = (doctor, appointments = []) => {
  if (!doctor || !doctor.active || doctor.employmentInfo?.status === 'Inactive') {
    return 'Profile Inactive';
  }

  const base = new Date();
  base.setHours(12, 0, 0, 0);

  for (let offset = 0; offset < 7; offset += 1) {
    const check = new Date(base);
    check.setDate(base.getDate() + offset);
    const y = check.getFullYear();
    const m = String(check.getMonth() + 1).padStart(2, '0');
    const d = String(check.getDate()).padStart(2, '0');
    const iso = `${y}-${m}-${d}`;

    const slots = generateDoctorTimeSlots({
      doctor,
      dateStr: iso,
      appointments,
    });
    const firstFree = slots.find((s) => s.available);
    if (firstFree) {
      if (offset === 0) return `Today · ${firstFree.startTime}`;
      if (offset === 1) return `Tomorrow · ${firstFree.startTime}`;
      return `${formatDate(iso)} · ${firstFree.startTime}`;
    }
  }
  return 'No open slots (next 7d)';
};

const DoctorCard = ({
  doctor,
  appointments = [],
  onViewProfile,
  onEdit,
  onToggleStatus,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const todayIso = getTodayIsoDate();
  const liveAvailability = useMemo(
    () => computeDoctorLiveAvailability(doctor, appointments, todayIso),
    [doctor, appointments, todayIso]
  );

  const nextSlotText = useMemo(
    () => findNextSlotLabel(doctor, appointments),
    [doctor, appointments]
  );

  const updateMenuPos = () => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = 200;
    const estHeight = 190;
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
    if (!moreOpen) return undefined;
    updateMenuPos();
    const handleOutside = (e) => {
      if (btnRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) {
        return;
      }
      setMoreOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    const handleReposition = () => updateMenuPos();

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
  }, [moreOpen]);

  const photo = doctor.personalInfo?.profilePhoto || doctor.avatar;
  const isInactive =
    doctor.employmentInfo?.status === 'Inactive' || !doctor.active;

  return (
    <GlassCard className="hp-doc-profile-card" interactive>
      <div className="hp-doc-card-banner">
        <span className="hp-doc-id-chip">{doctor.doctorId || doctor.id}</span>
        <div className="hp-doc-banner-badges">
          {doctor.isDraft && <DoctorStatusBadge status="Draft" />}
          <DoctorAvailabilityBadge status={liveAvailability} />
        </div>
      </div>

      {/* Identity Block */}
      <div className="hp-doc-card-identity">
        <div className="hp-doc-portrait">
          {photo ? (
            <img src={photo} alt={doctor.name} />
          ) : (
            <span>{getInitials(doctor.name)}</span>
          )}
        </div>

        <div className="hp-doc-identity-text">
          <h3>{doctor.name}</h3>
          <p className="hp-doc-designation">
            {doctor.employmentInfo?.designation || doctor.professionalInfo?.title || 'Consultant Physician'}
          </p>
          <div className="hp-doc-dept-pills">
            <span className="hp-doc-spec-pill">{doctor.specialization}</span>
            <span className="hp-doc-dept-pill">{doctor.department}</span>
          </div>
        </div>
      </div>

      {/* Professional Details Grid */}
      <div className="hp-doc-specs-grid">
        <div className="hp-doc-spec-cell">
          <span>Experience</span>
          <strong>{doctor.experience}</strong>
        </div>
        <div className="hp-doc-spec-cell">
          <span>Consultation Fee</span>
          <strong>
            {formatCurrency(doctor.employmentInfo?.consultationFee ?? 0)}
          </strong>
        </div>
        <div className="hp-doc-spec-cell">
          <span>Consult Mode</span>
          <strong>{doctor.consultationInfo?.consultationType || 'Both'}</strong>
        </div>
        <div className="hp-doc-spec-cell">
          <span>Qualifications</span>
          <strong className="is-truncate" title={doctor.qualification}>
            {doctor.qualification}
          </strong>
        </div>
      </div>

      {/* Schedule Strip */}
      <div className="hp-doc-schedule-strip">
        <div className="hp-doc-sched-line">
          <span className="material-symbols-outlined" aria-hidden="true">
            schedule
          </span>
          <span>{doctor.schedule?.workingDays || 'Schedule configured'}</span>
        </div>
        <div className="hp-doc-sched-line is-highlight">
          <span className="material-symbols-outlined" aria-hidden="true">
            event_available
          </span>
          <span>
            Next Slot: <strong>{nextSlotText}</strong>
          </span>
        </div>
      </div>

      {/* Card Actions */}
      <div className="hp-doc-card-actions">
        <button
          type="button"
          className="hp-btn hp-btn-primary hp-btn-sm"
          onClick={() => onViewProfile(doctor, 'overview')}
        >
          <span className="material-symbols-outlined">visibility</span>
          View Profile
        </button>

        <button
          type="button"
          className="hp-btn hp-btn-glass hp-btn-sm"
          onClick={() => onEdit(doctor)}
        >
          <span className="material-symbols-outlined">edit</span>
          Edit
        </button>

        <button
          type="button"
          className="hp-btn hp-btn-glass hp-btn-sm"
          onClick={() => onViewProfile(doctor, 'schedule')}
        >
          <span className="material-symbols-outlined">calendar_month</span>
          Schedule
        </button>

        <button
          ref={btnRef}
          type="button"
          className={`hp-doc-more-btn ${moreOpen ? 'is-open' : ''}`}
          aria-label="More actions"
          aria-haspopup="menu"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((p) => !p)}
        >
          <span className="material-symbols-outlined">more_horiz</span>
        </button>
      </div>

      {moreOpen &&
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
                setMoreOpen(false);
                onViewProfile(doctor, 'appointments');
              }}
            >
              <span className="material-symbols-outlined">event_note</span>
              <span>View Appointments</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="hp-doc-action-item"
              onClick={() => {
                setMoreOpen(false);
                onViewProfile(doctor, 'schedule');
              }}
            >
              <span className="material-symbols-outlined">event_busy</span>
              <span>Manage Leave</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="hp-doc-action-item"
              onClick={() => {
                setMoreOpen(false);
                onViewProfile(doctor, 'documents');
              }}
            >
              <span className="material-symbols-outlined">upload_file</span>
              <span>Upload Documents</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className={`hp-doc-action-item ${isInactive ? '' : 'is-danger'}`}
              onClick={() => {
                setMoreOpen(false);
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
    </GlassCard>
  );
};

export default DoctorCard;
