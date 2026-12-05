/* eslint-disable react/prop-types */
import { useState } from 'react';
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormInput,
  FormSelect,
  FormTextarea,
} from '../../../shared/components/formelements';
import { AlertMessage } from '../../../shared/components/feedback';

const formatStamp = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const splitCsvTags = (text = '') =>
  String(text)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

const renderTagList = (items = []) => {
  if (!Array.isArray(items) || items.length === 0) {
    return <span className="hp-pat-not-recorded">Not recorded in system</span>;
  }
  return (
    <div className="hp-pat-tag-list">
      {items.map((tag) => (
        <span key={tag} className="hp-pat-info-tag">
          {tag}
        </span>
      ))}
    </div>
  );
};

const PatientMedicalHistory = ({
  patient,
  doctors = [],
  onUpdateMedicalHistory,
}) => {
  const med = patient.medicalInfo || {};
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    allergiesText: (med.allergies || []).join(', '),
    conditionsText: (med.conditions || []).join(', '),
    medicationsText: (med.medications || []).join(', '),
    surgeriesText: (med.previousSurgeries || []).join(', '),
    medicalHistory: med.medicalHistory || '',
    clinicalNotes: med.clinicalNotes || '',
    primaryDoctorId: med.primaryDoctorId || '',
    followUpRequired: Boolean(patient.followUpRequired),
    followUpDate: patient.followUpDate || '',
    followUpNote: patient.followUpNote || '',
    changeSummary: '',
  });

  const primaryDoc = doctors.find((d) => d.id === med.primaryDoctorId);

  const openEdit = () => {
    setForm({
      allergiesText: (med.allergies || []).join(', '),
      conditionsText: (med.conditions || []).join(', '),
      medicationsText: (med.medications || []).join(', '),
      surgeriesText: (med.previousSurgeries || []).join(', '),
      medicalHistory: med.medicalHistory || '',
      clinicalNotes: med.clinicalNotes || '',
      primaryDoctorId: med.primaryDoctorId || '',
      followUpRequired: Boolean(patient.followUpRequired),
      followUpDate: patient.followUpDate || '',
      followUpNote: patient.followUpNote || '',
      changeSummary: '',
    });
    setEditing(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateMedicalHistory(
      patient.id,
      {
        allergies: splitCsvTags(form.allergiesText),
        conditions: splitCsvTags(form.conditionsText),
        medications: splitCsvTags(form.medicationsText),
        previousSurgeries: splitCsvTags(form.surgeriesText),
        medicalHistory: form.medicalHistory.trim(),
        clinicalNotes: form.clinicalNotes.trim(),
        primaryDoctorId: form.primaryDoctorId || null,
        followUpRequired: form.followUpRequired,
        followUpDate: form.followUpRequired ? form.followUpDate : '',
        followUpNote: form.followUpRequired ? form.followUpNote.trim() : '',
      },
      form.changeSummary.trim() || 'Authorized staff updated patient medical intake records'
    );
    setEditing(false);
  };

  return (
    <div className="hp-pat-medical-stack">
      <AlertMessage type="info">
        Confidential clinical intake records — missing fields explicitly indicate unrecorded information and never imply absence of allergies or conditions.
      </AlertMessage>

      <GlassCard className="hp-pat-section-card">
        <div className="hp-pat-section-card-head">
          <div>
            <h3>Medical Intake &amp; Clinical Notes</h3>
            <small>
              Primary Care Physician:{' '}
              <strong>{primaryDoc ? `${primaryDoc.name} (${primaryDoc.specialization})` : 'Not assigned'}</strong>
            </small>
          </div>
          {!editing && (
            <Button size="sm" variant="primary" icon="edit_note" onClick={openEdit}>
              Add / Update Medical Record
            </Button>
          )}
        </div>

        {!editing ? (
          <div className="hp-pat-med-grid">
            <div className="hp-pat-med-box">
              <span>Known Allergies</span>
              {renderTagList(med.allergies)}
            </div>

            <div className="hp-pat-med-box">
              <span>Existing Conditions</span>
              {renderTagList(med.conditions)}
            </div>

            <div className="hp-pat-med-box">
              <span>Current Medications</span>
              {renderTagList(med.medications)}
            </div>

            <div className="hp-pat-med-box">
              <span>Previous Surgeries</span>
              {renderTagList(med.previousSurgeries)}
            </div>

            <div className="hp-pat-med-box is-wide">
              <span>Recorded Medical History</span>
              <p className="hp-pat-med-prose">
                {med.medicalHistory || 'Not recorded in system'}
              </p>
            </div>

            <div className="hp-pat-med-box is-wide">
              <span>Relevant Clinical Notes</span>
              <p className="hp-pat-med-prose">
                {med.clinicalNotes || 'Not recorded in system'}
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSave} className="hp-pat-reg-form">
            <div className="hp-form-grid-2">
              <FormInput
                id="medAllergies"
                label="Known Allergies (comma-separated)"
                placeholder="Leave blank if unrecorded"
                value={form.allergiesText}
                onChange={(e) => setForm((p) => ({ ...p, allergiesText: e.target.value }))}
              />
              <FormInput
                id="medConditions"
                label="Existing Conditions (comma-separated)"
                value={form.conditionsText}
                onChange={(e) => setForm((p) => ({ ...p, conditionsText: e.target.value }))}
              />
            </div>

            <div className="hp-form-grid-2">
              <FormInput
                id="medMedications"
                label="Current Medications (comma-separated)"
                value={form.medicationsText}
                onChange={(e) => setForm((p) => ({ ...p, medicationsText: e.target.value }))}
              />
              <FormInput
                id="medSurgeries"
                label="Previous Surgeries (comma-separated)"
                value={form.surgeriesText}
                onChange={(e) => setForm((p) => ({ ...p, surgeriesText: e.target.value }))}
              />
            </div>

            <div className="hp-form-grid-2">
              <FormSelect
                id="medPrimaryDoc"
                label="Primary Care Doctor"
                value={form.primaryDoctorId}
                placeholder="Not Assigned"
                options={doctors.map((d) => ({
                  value: d.id,
                  label: `${d.name} (${d.specialization})`,
                }))}
                onChange={(e) => setForm((p) => ({ ...p, primaryDoctorId: e.target.value }))}
              />
              <div className="hp-form-group">
                <label className="hp-form-label">Follow-up Care</label>
                <label className="hp-pat-checkbox-pill">
                  <input
                    type="checkbox"
                    checked={form.followUpRequired}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, followUpRequired: e.target.checked }))
                    }
                  />
                  <span>Follow-up care required</span>
                </label>
              </div>
            </div>

            {form.followUpRequired && (
              <div className="hp-form-grid-2">
                <FormDatePicker
                  id="medFollowUpDate"
                  label="Follow-up Target Date"
                  value={form.followUpDate}
                  onChange={(e) => setForm((p) => ({ ...p, followUpDate: e.target.value }))}
                />
                <FormInput
                  id="medFollowUpNote"
                  label="Follow-up Instructions"
                  value={form.followUpNote}
                  onChange={(e) => setForm((p) => ({ ...p, followUpNote: e.target.value }))}
                />
              </div>
            )}

            <FormTextarea
              id="medHistNotes"
              label="Medical History"
              value={form.medicalHistory}
              onChange={(e) => setForm((p) => ({ ...p, medicalHistory: e.target.value }))}
            />

            <FormTextarea
              id="medClinNotes"
              label="Clinical Notes"
              value={form.clinicalNotes}
              onChange={(e) => setForm((p) => ({ ...p, clinicalNotes: e.target.value }))}
            />

            <FormInput
              id="medAuditSummary"
              label="Update Reason / Audit Note"
              placeholder="e.g. Updated allergy intake during follow-up"
              value={form.changeSummary}
              onChange={(e) => setForm((p) => ({ ...p, changeSummary: e.target.value }))}
            />

            <div className="hp-modal-actions">
              <Button type="button" variant="glass" onClick={() => setEditing(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" icon="save">
                Save Medical Record
              </Button>
            </div>
          </form>
        )}
      </GlassCard>

      <GlassCard className="hp-pat-section-card">
        <div className="hp-pat-section-card-head">
          <div>
            <h3>Medical Record Audit Log</h3>
            <small>Tracks authorized staff modifications with timestamps</small>
          </div>
        </div>

        {!Array.isArray(med.auditTrail) || med.auditTrail.length === 0 ? (
          <p className="hp-pat-not-recorded">No clinical modification logs recorded yet.</p>
        ) : (
          <div className="hp-pat-audit-list">
            {med.auditTrail.map((log) => (
              <div key={log.id} className="hp-pat-audit-row">
                <div>
                  <strong>{log.summary}</strong>
                  <small>
                    {log.section || 'Medical Record'} · Updated by {log.actor}
                  </small>
                </div>
                <span className="hp-pat-audit-time">{formatStamp(log.timestamp)}</span>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
};

export default PatientMedicalHistory;
