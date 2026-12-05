/* eslint-disable react/prop-types */
import { useState } from 'react';
import { GlassCard, Badge, Button } from '../../../shared/components/ui-elements';
import {
  FileUpload,
  FormDatePicker,
  FormInput,
} from '../../../shared/components/formelements';
import { EmptyState } from '../../../shared/components/feedback';
import { formatDate } from '../../../shared/utils/formatters';
import {
  formatFileSizeLabel,
  getTodayIso,
  validatePatientDocumentFile,
} from '../../../shared/services/hospitalPatientService';

const getExpiryStatus = (expiryDate = '') => {
  if (!expiryDate) return { label: 'No Expiry Set', tone: 'gray' };
  const today = new Date(`${getTodayIso()}T00:00:00`);
  const exp = new Date(`${expiryDate}T00:00:00`);
  const diffDays = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: 'Expired', tone: 'red' };
  if (diffDays <= 30) return { label: `Expiring in ${diffDays}d`, tone: 'amber' };
  return { label: 'Policy Active', tone: 'green' };
};

const PatientInsurance = ({ patient, onSaveInsurance }) => {
  const ins = patient.insuranceInfo || {};
  const [editing, setEditing] = useState(false);
  const [docError, setDocError] = useState('');
  const [form, setForm] = useState({
    provider: ins.provider || '',
    policyNumber: ins.policyNumber || '',
    policyHolder: ins.policyHolder || patient.name,
    expiryDate: ins.expiryDate || '',
    cardDoc: ins.documents?.[0] || null,
  });

  const hasPolicy = Boolean(ins.provider || ins.policyNumber);
  const expiryMeta = getExpiryStatus(ins.expiryDate);

  const openEdit = () => {
    setForm({
      provider: ins.provider || '',
      policyNumber: ins.policyNumber || '',
      policyHolder: ins.policyHolder || patient.name,
      expiryDate: ins.expiryDate || '',
      cardDoc: ins.documents?.[0] || null,
    });
    setDocError('');
    setEditing(true);
  };

  const handleCardSelect = (file) => {
    const err = validatePatientDocumentFile(file);
    if (err) {
      setDocError(err);
      return;
    }
    setDocError('');
    const reader = new FileReader();
    reader.onload = () => {
      setForm((p) => ({
        ...p,
        cardDoc: {
          id: `INS-${Date.now()}`,
          name: file.name,
          category: 'Insurance Documents',
          fileType: file.type,
          fileSize: formatFileSizeLabel(file.size),
          uploadDate: getTodayIso(),
          dataUrl: String(reader.result || ''),
        },
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveInsurance(
      patient.id,
      {
        insuranceInfo: {
          provider: form.provider.trim(),
          policyNumber: form.policyNumber.trim(),
          policyHolder: form.policyHolder.trim(),
          expiryDate: form.expiryDate,
          documents: form.cardDoc ? [form.cardDoc] : [],
        },
      },
      'Insurance Updated',
      form.provider.trim()
        ? `Updated insurance policy ${form.policyNumber || ''} (${form.provider.trim()})`
        : 'Cleared insurance policy details'
    );
    setEditing(false);
  };

  const existingCard = ins.documents?.[0];

  return (
    <GlassCard className="hp-pat-section-card">
      <div className="hp-pat-section-card-head">
        <div>
          <h3>Insurance Policy &amp; Coverage</h3>
          <small>Manage policy information, card scan, and expiration tracking</small>
        </div>
        {!editing && (
          <Button size="sm" variant="primary" icon="edit" onClick={openEdit}>
            {hasPolicy ? 'Edit Insurance' : 'Add Insurance'}
          </Button>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSubmit} className="hp-pat-reg-form">
          <div className="hp-form-grid-2">
            <FormInput
              id="insProvider"
              label="Insurance Provider"
              icon="shield"
              value={form.provider}
              onChange={(e) => setForm((p) => ({ ...p, provider: e.target.value }))}
            />
            <FormInput
              id="insPolicyNum"
              label="Policy Number"
              value={form.policyNumber}
              onChange={(e) =>
                setForm((p) => ({ ...p, policyNumber: e.target.value }))
              }
            />
          </div>

          <div className="hp-form-grid-2">
            <FormInput
              id="insHolder"
              label="Policy Holder Name"
              value={form.policyHolder}
              onChange={(e) =>
                setForm((p) => ({ ...p, policyHolder: e.target.value }))
              }
            />
            <FormDatePicker
              id="insExpiry"
              label="Expiry Date"
              value={form.expiryDate}
              onChange={(e) =>
                setForm((p) => ({ ...p, expiryDate: e.target.value }))
              }
            />
          </div>

          <FileUpload
            id="insCardFile"
            label="Upload Insurance Card"
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            fileName={form.cardDoc?.name || ''}
            hint="PDF or Image · Max 5 MB"
            onFileSelect={handleCardSelect}
          />
          {docError && <p className="hp-form-error">{docError}</p>}

          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon="save">
              Save Insurance Details
            </Button>
          </div>
        </form>
      ) : !hasPolicy ? (
        <EmptyState
          icon="health_and_safety"
          title="No insurance policy on file"
          description="Insurance is optional. Add a provider and policy number to track validity."
          action={
            <Button size="sm" icon="add" onClick={openEdit}>
              Add Insurance Policy
            </Button>
          }
        />
      ) : (
        <div className="hp-pat-ins-body">
          <div className="hp-pat-detail-grid">
            <div>
              <span>Insurance Provider</span>
              <strong>{ins.provider || '—'}</strong>
            </div>
            <div>
              <span>Policy Number</span>
              <strong>{ins.policyNumber || '—'}</strong>
            </div>
            <div>
              <span>Policy Holder</span>
              <strong>{ins.policyHolder || patient.name}</strong>
            </div>
            <div>
              <span>Expiry Date</span>
              <strong>{ins.expiryDate ? formatDate(ins.expiryDate) : 'Not set'}</strong>
            </div>
            <div>
              <span>Coverage Status</span>
              <div>
                <Badge tone={expiryMeta.tone}>{expiryMeta.label}</Badge>
              </div>
            </div>
          </div>

          {existingCard && (
            <div className="hp-pat-ins-card-row">
              <div>
                <strong>{existingCard.name}</strong>
                <small>
                  Uploaded {formatDate(existingCard.uploadDate)} · {existingCard.fileSize}
                </small>
              </div>
              {existingCard.dataUrl && (
                <a
                  className="hp-btn hp-btn-glass hp-btn-sm"
                  href={existingCard.dataUrl}
                  download={existingCard.name}
                >
                  <span className="material-symbols-outlined">download</span>
                  Download Card
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </GlassCard>
  );
};

export default PatientInsurance;
