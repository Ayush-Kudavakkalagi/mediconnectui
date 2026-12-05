/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormInput,
  FormSelect,
} from '../../../shared/components/formelements';
import { AlertMessage, EmptyState } from '../../../shared/components/feedback';
import {
  findConflictingAppointments,
  getTodayIsoDate,
  LEAVE_APPROVAL_STATUSES,
  LEAVE_TYPES,
} from '../../../shared/services/hospitalDoctorService';
import { formatDate } from '../../../shared/utils/formatters';
import DoctorStatusBadge from './DoctorStatusBadge';

const DoctorLeaveManagement = ({
  doctor,
  appointments = [],
  onAddLeave,
  onUpdateLeaveStatus,
  onRemoveLeave,
  onOpenAppointmentInModule,
}) => {
  const todayIso = getTodayIsoDate();
  const [formOpen, setFormOpen] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    type: LEAVE_TYPES[0],
    startDate: todayIso,
    endDate: todayIso,
    reason: '',
    status: 'Approved',
  });
  const [errorMsg, setErrorMsg] = useState('');

  const leaves = useMemo(
    () =>
      [...(doctor.schedule?.leavePeriods || [])].sort((a, b) =>
        String(b.startDate).localeCompare(String(a.startDate))
      ),
    [doctor.schedule?.leavePeriods]
  );

  const upcomingAndCurrent = useMemo(
    () => leaves.filter((lv) => lv.endDate >= todayIso),
    [leaves, todayIso]
  );

  const historyLeaves = useMemo(
    () => leaves.filter((lv) => lv.endDate < todayIso),
    [leaves, todayIso]
  );

  const conflicts = useMemo(() => {
    const approvedActive = upcomingAndCurrent.filter(
      (lv) => lv.status === 'Approved'
    );
    const list = [];
    approvedActive.forEach((lv) => {
      findConflictingAppointments(
        doctor,
        lv.startDate,
        lv.endDate,
        appointments
      ).forEach((appt) => {
        if (!list.some((x) => x.id === appt.id)) {
          list.push(appt);
        }
      });
    });
    return list;
  }, [upcomingAndCurrent, doctor, appointments]);

  const draftConflicts = useMemo(() => {
    if (!formOpen || leaveForm.status !== 'Approved') return [];
    return findConflictingAppointments(
      doctor,
      leaveForm.startDate,
      leaveForm.endDate,
      appointments
    );
  }, [formOpen, leaveForm, doctor, appointments]);

  const handleSaveLeave = (e) => {
    e.preventDefault();
    if (!leaveForm.startDate || !leaveForm.endDate) {
      setErrorMsg('Start and end dates are required.');
      return;
    }
    if (leaveForm.endDate < leaveForm.startDate) {
      setErrorMsg('Leave end date cannot be before start date.');
      return;
    }
    if (!leaveForm.reason.trim()) {
      setErrorMsg('Please provide a reason for leave.');
      return;
    }
    setErrorMsg('');
    onAddLeave(doctor.id, {
      ...leaveForm,
      reason: leaveForm.reason.trim(),
    });
    setFormOpen(false);
    setLeaveForm({
      type: LEAVE_TYPES[0],
      startDate: todayIso,
      endDate: todayIso,
      reason: '',
      status: 'Approved',
    });
  };

  const renderLeaveRow = (lv) => (
    <div key={lv.id} className="hp-doc-leave-row">
      <div className="hp-doc-leave-info">
        <div className="hp-doc-leave-title-row">
          <strong>{lv.type}</strong>
          <DoctorStatusBadge status={lv.status} />
        </div>
        <div className="hp-doc-leave-dates">
          {formatDate(lv.startDate)} → {formatDate(lv.endDate)}
        </div>
        <p className="hp-doc-leave-reason">{lv.reason}</p>
      </div>

      <div className="hp-doc-leave-actions">
        {lv.status !== 'Approved' && (
          <Button
            size="sm"
            variant="primary"
            onClick={() => onUpdateLeaveStatus(doctor.id, lv.id, 'Approved')}
          >
            Approve
          </Button>
        )}
        {lv.status === 'Pending' && (
          <Button
            size="sm"
            variant="danger"
            onClick={() => onUpdateLeaveStatus(doctor.id, lv.id, 'Rejected')}
          >
            Reject
          </Button>
        )}
        <Button
          size="sm"
          variant="glass"
          icon="delete"
          onClick={() => onRemoveLeave(doctor.id, lv.id)}
        >
          Remove
        </Button>
      </div>
    </div>
  );

  return (
    <GlassCard className="hp-doc-section-card">
      <div className="hp-doc-section-card-head">
        <div>
          <h3>Leave Management</h3>
          <small>
            Approved leave prevents new appointment bookings while flagging any conflicting visits for review
          </small>
        </div>

        <Button
          size="sm"
          variant="primary"
          icon={formOpen ? 'close' : 'event_busy'}
          onClick={() => setFormOpen((p) => !p)}
        >
          {formOpen ? 'Cancel' : 'Add Leave'}
        </Button>
      </div>

      {conflicts.length > 0 && (
        <AlertMessage type="error">
          <div>
            <strong>
              {conflicts.length} existing appointment(s) overlap approved leave!
            </strong>{' '}
            Appointments are preserved and NOT cancelled silently — review or reschedule:
            <div className="hp-doc-conflict-links">
              {conflicts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="hp-doc-conflict-pill"
                  onClick={() => onOpenAppointmentInModule(c)}
                >
                  {c.appointmentNumber || c.id} · {c.patientName} (
                  {formatDate(c.appointmentDate || c.date)} {c.startTime || c.time})
                </button>
              ))}
            </div>
          </div>
        </AlertMessage>
      )}

      {formOpen && (
        <form onSubmit={handleSaveLeave} className="hp-doc-leave-form">
          <div className="hp-form-grid-4">
            <FormSelect
              id="leaveType"
              label="Leave Type"
              value={leaveForm.type}
              options={LEAVE_TYPES}
              onChange={(e) => setLeaveForm((p) => ({ ...p, type: e.target.value }))}
            />
            <FormDatePicker
              id="leaveStart"
              label="Start Date"
              value={leaveForm.startDate}
              onChange={(e) =>
                setLeaveForm((p) => ({ ...p, startDate: e.target.value }))
              }
            />
            <FormDatePicker
              id="leaveEnd"
              label="End Date"
              value={leaveForm.endDate}
              onChange={(e) =>
                setLeaveForm((p) => ({ ...p, endDate: e.target.value }))
              }
            />
            <FormSelect
              id="leaveApproval"
              label="Approval Status"
              value={leaveForm.status}
              options={LEAVE_APPROVAL_STATUSES}
              onChange={(e) =>
                setLeaveForm((p) => ({ ...p, status: e.target.value }))
              }
            />
          </div>

          <FormInput
            id="leaveReason"
            label="Reason *"
            placeholder="Conference attendance, medical leave, personal travel..."
            value={leaveForm.reason}
            onChange={(e) => setLeaveForm((p) => ({ ...p, reason: e.target.value }))}
          />

          {draftConflicts.length > 0 && (
            <AlertMessage type="info">
              Note: {draftConflicts.length} active booking(s) currently fall inside these dates and will be flagged for reassignment review upon approval.
            </AlertMessage>
          )}

          {errorMsg && <p className="hp-form-error">{errorMsg}</p>}

          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon="save">
              Save Leave Record
            </Button>
          </div>
        </form>
      )}

      <div className="hp-doc-leave-groups">
        <div>
          <h4 className="hp-doc-subhead">Current &amp; Upcoming Leave</h4>
          {upcomingAndCurrent.length === 0 ? (
            <EmptyState
              icon="event_available"
              title="No upcoming leaves scheduled"
              description="This physician has no active or upcoming approved leaves."
            />
          ) : (
            <div className="hp-doc-leave-list">
              {upcomingAndCurrent.map(renderLeaveRow)}
            </div>
          )}
        </div>

        {historyLeaves.length > 0 && (
          <div>
            <h4 className="hp-doc-subhead">Previous Leave History</h4>
            <div className="hp-doc-leave-list">
              {historyLeaves.map(renderLeaveRow)}
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  );
};

export default DoctorLeaveManagement;
