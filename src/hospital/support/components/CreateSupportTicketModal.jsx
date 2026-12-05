/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../../shared/components/ui-elements';
import {
  FormInput,
  FormSelect,
  FormTextarea,
} from '../../../shared/components/formelements';
import { Modal } from '../../../shared/components/modals';
import { isValidEmail, isValidPhone } from '../../../shared/utils/validators';
import {
  generateNextTicketId,
  ISSUE_TYPES,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  validateTicketAttachment,
} from '../../../shared/services/hospitalSupportTicketService';

const buildInitialForm = (existingTickets, hospitalProfile) => ({
  ticketId: generateNextTicketId(existingTickets),
  subject: '',
  category: 'Technical Issues',
  issueType: 'Bug / Unexpected Error',
  priority: 'Medium',
  description: '',
  stepsToReproduce: '',
  expectedResult: '',
  actualResult: '',
  contactName: hospitalProfile?.adminName || hospitalProfile?.name || '',
  contactEmail: hospitalProfile?.adminEmail || hospitalProfile?.email || '',
  contactPhone: hospitalProfile?.adminNumber || hospitalProfile?.number || '',
  attachments: [],
});

const CreateSupportTicketModal = ({
  isOpen,
  onClose,
  existingTickets = [],
  hospitalProfile = {},
  onSubmitTicket,
}) => {
  const [form, setForm] = useState(() => buildInitialForm(existingTickets, hospitalProfile));
  const [errors, setErrors] = useState({});
  const [attachmentError, setAttachmentError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const screenshotInputRef = useRef(null);
  const docInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialForm(existingTickets, hospitalProfile));
      setErrors({});
      setAttachmentError('');
      setSubmitting(false);
    }
  }, [isOpen, existingTickets, hospitalProfile]);

  const setField = (key, val) => {
    setForm((p) => ({ ...p, [key]: val }));
    if (errors[key]) setErrors((p) => ({ ...p, [key]: '' }));
  };

  const handleAttachFile = (e, kind) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateTicketAttachment(file);
    if (!check.valid) {
      setAttachmentError(check.error);
      e.target.value = '';
      return;
    }
    setAttachmentError('');
    const reader = new FileReader();
    reader.onload = () => {
      const entry = {
        id: `ATT-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        kind,
        name: file.name,
        type: file.type,
        sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        dataUrl: String(reader.result || ''),
        uploadedAt: new Date().toISOString().slice(0, 10),
      };
      setForm((p) => ({ ...p, attachments: [...p.attachments, entry] }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.subject.trim()) errs.subject = 'Request subject is required.';
    if (!form.description.trim() || form.description.trim().length < 10) {
      errs.description = 'Enter a detailed description (min 10 characters).';
    }
    if (!form.contactName.trim()) errs.contactName = 'Contact name is required.';
    if (!isValidEmail(form.contactEmail)) errs.contactEmail = 'Valid email is required.';
    if (form.contactPhone.trim() && !isValidPhone(form.contactPhone)) {
      errs.contactPhone = 'Enter a valid phone number.';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitTicket(form);
      onClose();
    } catch (err) {
      setErrors({ submit: err.message || 'Unable to submit support ticket.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Submit Hospital Support Request"
      icon="support_agent"
      size="lg"
    >
      <form className="hp-sup-ticket-form" onSubmit={handleSubmit}>
        <div className="hp-sup-id-banner">
          <span>Auto-Generated Ticket ID:</span>
          <strong className="hp-sup-id-pill">{form.ticketId}</strong>
          <small>* Required fields</small>
        </div>

        {errors.submit && (
          <div className="hp-sup-alert is-error" role="alert">
            <span className="material-symbols-outlined">error</span>
            <span>{errors.submit}</span>
          </div>
        )}

        {/* Section A — Request Information */}
        <section className="hp-sup-form-section">
          <h4>Section A — Request Information</h4>
          <div className="hp-sup-form-grid">
            <FormInput
              id="tktSubject"
              label="Subject *"
              icon="title"
              value={form.subject}
              onChange={(e) => setField('subject', e.target.value)}
              placeholder="Summarize your request or issue clearly"
              error={errors.subject}
            />
            <FormSelect
              id="tktCategory"
              label="Support Category"
              icon="category"
              value={form.category}
              options={TICKET_CATEGORIES}
              onChange={(e) => setField('category', e.target.value)}
            />
            <FormSelect
              id="tktIssueType"
              label="Issue Type"
              icon="bug_report"
              value={form.issueType}
              options={ISSUE_TYPES}
              onChange={(e) => setField('issueType', e.target.value)}
            />
            <FormSelect
              id="tktPriority"
              label="Priority"
              icon="flag"
              value={form.priority}
              options={TICKET_PRIORITIES}
              onChange={(e) => setField('priority', e.target.value)}
            />
          </div>
        </section>

        {/* Section B — Issue Description */}
        <section className="hp-sup-form-section">
          <h4>Section B — Issue Description</h4>
          <FormTextarea
            id="tktDesc"
            label="Detailed Description *"
            rows={3}
            value={form.description}
            onChange={(e) => setField('description', e.target.value)}
            placeholder="Describe what happened, which module was active, and any visible error message..."
            error={errors.description}
          />
          <FormTextarea
            id="tktSteps"
            label="Steps to Reproduce (Optional)"
            rows={2}
            value={form.stepsToReproduce}
            onChange={(e) => setField('stepsToReproduce', e.target.value)}
            placeholder="1. Open Appointments -> 2. Click Book Appointment..."
          />
          <div className="hp-sup-form-grid">
            <FormInput
              id="tktExpected"
              label="Expected Result"
              icon="check_circle"
              value={form.expectedResult}
              onChange={(e) => setField('expectedResult', e.target.value)}
              placeholder="What should have happened"
            />
            <FormInput
              id="tktActual"
              label="Actual Result"
              icon="error"
              value={form.actualResult}
              onChange={(e) => setField('actualResult', e.target.value)}
              placeholder="What actually occurred"
            />
          </div>
        </section>

        {/* Section C — Attachments */}
        <section className="hp-sup-form-section">
          <h4>Section C — Attachments (PNG, JPG, WEBP, PDF · Max 5 MB)</h4>

          {attachmentError && (
            <div className="hp-sup-alert is-error" role="alert">
              <span className="material-symbols-outlined">warning</span>
              <span>{attachmentError}</span>
            </div>
          )}

          <div className="hp-sup-attach-btns">
            <Button
              type="button"
              size="sm"
              variant="glass"
              icon="screenshot_monitor"
              onClick={() => screenshotInputRef.current?.click()}
            >
              Upload Screenshot
            </Button>
            <Button
              type="button"
              size="sm"
              variant="glass"
              icon="attach_file"
              onClick={() => docInputRef.current?.click()}
            >
              Upload Supporting Document
            </Button>
            <input
              ref={screenshotInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              style={{ display: 'none' }}
              onChange={(e) => handleAttachFile(e, 'Screenshot')}
            />
            <input
              ref={docInputRef}
              type="file"
              accept=".pdf,image/png,image/jpeg,image/webp"
              style={{ display: 'none' }}
              onChange={(e) => handleAttachFile(e, 'Document')}
            />
          </div>

          {form.attachments.length > 0 && (
            <div className="hp-sup-attach-chips">
              {form.attachments.map((att) => (
                <span key={att.id} className="hp-sup-attach-chip">
                  <span className="material-symbols-outlined">
                    {att.kind === 'Screenshot' ? 'image' : 'description'}
                  </span>
                  <span>
                    {att.name} ({att.sizeLabel})
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${att.name}`}
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        attachments: p.attachments.filter((a) => a.id !== att.id),
                      }))
                    }
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Section D — Contact Information */}
        <section className="hp-sup-form-section">
          <h4>Section D — Contact Information (Pre-filled from Authenticated Account)</h4>
          <div className="hp-sup-form-grid">
            <FormInput
              id="tktName"
              label="Full Name *"
              icon="person"
              value={form.contactName}
              onChange={(e) => setField('contactName', e.target.value)}
              error={errors.contactName}
            />
            <FormInput
              id="tktEmail"
              type="email"
              label="Email Address *"
              icon="mail"
              value={form.contactEmail}
              onChange={(e) => setField('contactEmail', e.target.value)}
              error={errors.contactEmail}
            />
          </div>
          <FormInput
            id="tktPhone"
            label="Phone Number"
            icon="call"
            value={form.contactPhone}
            onChange={(e) => setField('contactPhone', e.target.value)}
            error={errors.contactPhone}
          />
        </section>

        <div className="hp-modal-actions">
          <Button type="button" variant="glass" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" icon="send" disabled={submitting}>
            {submitting ? 'Submitting Ticket...' : 'Submit Ticket'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateSupportTicketModal;
