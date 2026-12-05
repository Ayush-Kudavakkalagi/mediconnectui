/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { Button } from '../../../shared/components/ui-elements';
import {
  FormDatePicker,
  FormInput,
  FormSelect,
  FormTextarea,
} from '../../../shared/components/formelements';
import { Modal } from '../../../shared/components/modals';
import { getTodayIso } from '../../../shared/services/hospitalVacancyService';
import {
  INTERVIEW_TYPES,
  validateInterviewInput,
} from '../../../shared/services/hospitalInterviewService';

const buildInitialInterviewForm = (editingInterview, hospitalProfile) => {
  if (editingInterview) {
    return {
      interviewType: editingInterview.interviewType || 'Online',
      date: editingInterview.date || getTodayIso(),
      startTime: editingInterview.startTime || '10:00',
      endTime: editingInterview.endTime || '10:45',
      locationOrLink: editingInterview.locationOrLink || '',
      interviewerName: editingInterview.interviewerName || '',
      interviewerEmail: editingInterview.interviewerEmail || '',
      instructions: editingInterview.instructions || '',
    };
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = `${tomorrow.getFullYear()}-${String(
    tomorrow.getMonth() + 1
  ).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

  return {
    interviewType: 'Online',
    date: tomorrowIso,
    startTime: '11:00',
    endTime: '11:45',
    locationOrLink: `https://meet.mediconnect.health/panel-${Math.floor(100 + Math.random() * 899)}`,
    interviewerName: hospitalProfile?.adminName || 'Medical Recruitment Panel',
    interviewerEmail: hospitalProfile?.email || 'panel@mediconnect.health',
    instructions: '',
  };
};

const ScheduleInterviewModal = ({
  isOpen,
  onClose,
  applicant,
  vacancy,
  editingInterview = null,
  hospitalProfile = {},
  onConfirmSchedule,
}) => {
  const [form, setForm] = useState(() =>
    buildInitialInterviewForm(editingInterview, hospitalProfile)
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialInterviewForm(editingInterview, hospitalProfile));
      setErrors({});
    }
  }, [isOpen, editingInterview, hospitalProfile]);

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validateInterviewInput(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    onConfirmSchedule(form, editingInterview);
    onClose();
  };

  if (!applicant && !editingInterview) return null;

  const applicantName = applicant?.applicantName || editingInterview?.applicantName;
  const vacancyTitle = vacancy?.title || applicant?.vacancyTitle || editingInterview?.vacancyTitle;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingInterview ? 'Reschedule Candidate Interview' : 'Schedule Candidate Interview'}
      icon="event_available"
      size="lg"
    >
      <form className="hp-int-form" onSubmit={handleSubmit}>
        <div className="hp-int-context-banner">
          <div>
            <span>Candidate</span>
            <strong>{applicantName}</strong>
          </div>
          <div>
            <span>Applied Vacancy</span>
            <strong>{vacancyTitle}</strong>
          </div>
        </div>

        <div className="hp-vac-form-grid">
          <FormSelect
            id="intTypeSelect"
            label="Interview Type *"
            icon="video_camera_front"
            value={form.interviewType}
            options={INTERVIEW_TYPES}
            onChange={(e) => setField('interviewType', e.target.value)}
            error={errors.interviewType}
          />
          <FormDatePicker
            id="intDateInput"
            label="Interview Date *"
            value={form.date}
            onChange={(e) => setField('date', e.target.value)}
            error={errors.date}
          />
          <FormInput
            id="intStartTime"
            type="time"
            label="Start Time *"
            icon="schedule"
            value={form.startTime}
            onChange={(e) => setField('startTime', e.target.value)}
            error={errors.startTime}
          />
          <FormInput
            id="intEndTime"
            type="time"
            label="End Time *"
            icon="schedule"
            value={form.endTime}
            onChange={(e) => setField('endTime', e.target.value)}
            error={errors.endTime}
          />
          <FormInput
            id="intInterviewerName"
            label="Interviewer Name *"
            icon="person"
            value={form.interviewerName}
            onChange={(e) => setField('interviewerName', e.target.value)}
            placeholder="e.g. Dr. Kavita Kulkarni"
            error={errors.interviewerName}
          />
          <FormInput
            id="intInterviewerEmail"
            type="email"
            label="Interviewer Email *"
            icon="mail"
            value={form.interviewerEmail}
            onChange={(e) => setField('interviewerEmail', e.target.value)}
            placeholder="panel@hospital.org"
            error={errors.interviewerEmail}
          />
        </div>

        <FormInput
          id="intLocationOrLink"
          label={
            form.interviewType === 'Online'
              ? 'Video Meeting Link *'
              : 'Interview Room / Location *'
          }
          icon={form.interviewType === 'Online' ? 'videocam' : 'meeting_room'}
          value={form.locationOrLink}
          onChange={(e) => setField('locationOrLink', e.target.value)}
          placeholder={
            form.interviewType === 'Online'
              ? 'https://meet.mediconnect.health/...'
              : 'Medical Board Conference Room B, Floor 2'
          }
          error={errors.locationOrLink}
        />

        <FormTextarea
          id="intInstructions"
          label="Additional Instructions"
          rows={3}
          value={form.instructions}
          onChange={(e) => setField('instructions', e.target.value)}
          placeholder="Specify panel focus areas, case review instructions, or original certificates to bring..."
        />

        <div className="hp-int-notify-note">
          <span className="material-symbols-outlined">info</span>
          <span>
            Saving records a frontend confirmation in the candidate&apos;s recruitment timeline.
            Email/SMS invites will dispatch automatically when notification APIs are connected.
          </span>
        </div>

        <div className="hp-modal-actions">
          <Button type="button" variant="glass" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" icon="event_available">
            {editingInterview ? 'Save Rescheduled Slot' : 'Schedule Interview'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ScheduleInterviewModal;
