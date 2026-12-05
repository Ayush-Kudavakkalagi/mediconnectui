/* eslint-disable react/prop-types */
import { useState } from 'react';
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormInput,
  FormSelect,
} from '../../../shared/components/formelements';
import { formatCurrency, formatDate } from '../../../shared/utils/formatters';
import {
  CONSULTATION_TYPES,
  EMPLOYMENT_STATUSES,
  EMPLOYMENT_TYPES,
} from '../../../shared/services/hospitalDoctorService';
import DoctorStatusBadge from './DoctorStatusBadge';

const DoctorEmployment = ({ doctor, departments = [], onUpdateDoctor }) => {
  const emp = doctor.employmentInfo || {};
  const cons = doctor.consultationInfo || {};
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    joiningDate: emp.joiningDate || '',
    employmentType: emp.employmentType || 'Full-Time',
    designation: emp.designation || '',
    departmentAssignment: emp.departmentAssignment || doctor.department || '',
    status: emp.status || 'Active',
    consultationFee: String(emp.consultationFee ?? 0),
    followUpFee: String(cons.followUpFee ?? 0),
    consultationType: cons.consultationType || 'Both',
    reportingManager: emp.reportingManager || '',
  });

  const openEdit = () => {
    setForm({
      joiningDate: emp.joiningDate || '',
      employmentType: emp.employmentType || 'Full-Time',
      designation: emp.designation || '',
      departmentAssignment: emp.departmentAssignment || doctor.department || '',
      status: emp.status || 'Active',
      consultationFee: String(emp.consultationFee ?? 0),
      followUpFee: String(cons.followUpFee ?? 0),
      consultationType: cons.consultationType || 'Both',
      reportingManager: emp.reportingManager || '',
    });
    setEditing(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const fee = Number(form.consultationFee) || 0;
    const followFee = Number(form.followUpFee) || 0;
    const nextDept = form.departmentAssignment || doctor.department;

    onUpdateDoctor(
      doctor.id,
      {
        department: nextDept,
        active: form.status !== 'Inactive',
        availability:
          form.status === 'Inactive'
            ? 'Inactive'
            : form.status === 'On Leave'
            ? 'On Leave'
            : 'Available',
        employmentInfo: {
          ...emp,
          joiningDate: form.joiningDate,
          employmentType: form.employmentType,
          designation: form.designation.trim(),
          departmentAssignment: nextDept,
          status: form.status,
          consultationFee: fee,
          reportingManager: form.reportingManager.trim(),
        },
        consultationInfo: {
          ...cons,
          consultationType: form.consultationType,
          consultationFee: fee,
          followUpFee: followFee,
        },
      },
      'Employment and fee settings updated.'
    );
    setEditing(false);
  };

  return (
    <GlassCard className="hp-doc-section-card">
      <div className="hp-doc-section-card-head">
        <div>
          <h3>Hospital Employment &amp; Fee Structure</h3>
          <small>Assignment, contract terms, consultation fees, and reporting lines</small>
        </div>
        {!editing && (
          <Button size="sm" variant="primary" icon="edit" onClick={openEdit}>
            Update Employment Details
          </Button>
        )}
      </div>

      {!editing ? (
        <div className="hp-doc-detail-grid">
          <div>
            <span>Joining Date</span>
            <strong>{formatDate(emp.joiningDate)}</strong>
          </div>
          <div>
            <span>Employment Type</span>
            <strong>{emp.employmentType || 'Full-Time'}</strong>
          </div>
          <div>
            <span>Designation</span>
            <strong>{emp.designation || 'Consultant Physician'}</strong>
          </div>
          <div>
            <span>Assigned Department</span>
            <strong>{emp.departmentAssignment || doctor.department}</strong>
          </div>
          <div>
            <span>Employment Status</span>
            <div>
              <DoctorStatusBadge status={emp.status || 'Active'} />
            </div>
          </div>
          <div>
            <span>Consultation Fee</span>
            <strong>{formatCurrency(emp.consultationFee ?? 0)}</strong>
          </div>
          <div>
            <span>Follow-up Fee</span>
            <strong>{formatCurrency(cons.followUpFee ?? 0)}</strong>
          </div>
          <div>
            <span>Consultation Mode</span>
            <strong>{cons.consultationType || 'Both'}</strong>
          </div>
          <div>
            <span>Reporting Manager</span>
            <strong>{emp.reportingManager || 'Not assigned'}</strong>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="hp-doc-reg-form">
          <div className="hp-form-grid-3">
            <FormDatePicker
              id="empJoin"
              label="Joining Date"
              value={form.joiningDate}
              onChange={(e) =>
                setForm((p) => ({ ...p, joiningDate: e.target.value }))
              }
            />
            <FormSelect
              id="empType"
              label="Employment Type"
              value={form.employmentType}
              options={EMPLOYMENT_TYPES}
              onChange={(e) =>
                setForm((p) => ({ ...p, employmentType: e.target.value }))
              }
            />
            <FormSelect
              id="empStatus"
              label="Employment Status"
              value={form.status}
              options={EMPLOYMENT_STATUSES}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            />
          </div>

          <div className="hp-form-grid-3">
            <FormInput
              id="empDesig"
              label="Designation"
              value={form.designation}
              onChange={(e) =>
                setForm((p) => ({ ...p, designation: e.target.value }))
              }
            />
            <FormSelect
              id="empDept"
              label="Assigned Department"
              value={form.departmentAssignment}
              options={departments}
              onChange={(e) =>
                setForm((p) => ({ ...p, departmentAssignment: e.target.value }))
              }
            />
            <FormInput
              id="empMgr"
              label="Reporting Manager"
              value={form.reportingManager}
              onChange={(e) =>
                setForm((p) => ({ ...p, reportingManager: e.target.value }))
              }
            />
          </div>

          <div className="hp-form-grid-3">
            <FormInput
              id="empFee"
              label="Consultation Fee (₹)"
              type="number"
              min="0"
              value={form.consultationFee}
              onChange={(e) =>
                setForm((p) => ({ ...p, consultationFee: e.target.value }))
              }
            />
            <FormInput
              id="empFollowFee"
              label="Follow-up Fee (₹)"
              type="number"
              min="0"
              value={form.followUpFee}
              onChange={(e) =>
                setForm((p) => ({ ...p, followUpFee: e.target.value }))
              }
            />
            <FormSelect
              id="empConsultMode"
              label="Consultation Type"
              value={form.consultationType}
              options={CONSULTATION_TYPES}
              onChange={(e) =>
                setForm((p) => ({ ...p, consultationType: e.target.value }))
              }
            />
          </div>

          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon="save">
              Save Employment Changes
            </Button>
          </div>
        </form>
      )}
    </GlassCard>
  );
};

export default DoctorEmployment;
