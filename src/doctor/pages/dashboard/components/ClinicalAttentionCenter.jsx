/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { InfoCard } from '../../../../shared/components/cards';
import { Badge } from '../../../../shared/components/ui-elements';
import { EmptyState } from '../../../../shared/components/feedback';
import { formatDate } from '../../../../shared/utils/formatters';

const ClinicalAttentionCenter = ({
  labs = [],
  notes = [],
  onReviewLab,
  onSignNote,
  onSelectPatient,
}) => {
  const [activeTab, setActiveTab] = useState('labs');
  const unreviewedLabs = labs.filter((l) => !l.reviewed);
  const unsignedNotes = notes.filter((n) => n.status !== 'Signed');

  return (
    <InfoCard
      title="Clinical Attention Center"
      icon="assignment_late"
      action={
        <Link
          to={activeTab === 'labs' ? '/DoctorDashboard/lab-results' : '/DoctorDashboard/clinical-notes'}
          className="dp-card-link"
        >
          Open Workspace
          <span className="material-symbols-outlined">arrow_forward</span>
        </Link>
      }
    >
      <div className="dp-stack-list">
        <div className="dp-inline-tabs" role="tablist" aria-label="Clinical attention queues">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'labs'}
            className={`dp-inline-tab ${activeTab === 'labs' ? 'is-active' : ''}`.trim()}
            onClick={() => setActiveTab('labs')}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
              biotech
            </span>
            Lab Results ({unreviewedLabs.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'notes'}
            className={`dp-inline-tab ${activeTab === 'notes' ? 'is-active' : ''}`.trim()}
            onClick={() => setActiveTab('notes')}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
              edit_note
            </span>
            Unsigned Notes ({unsignedNotes.length})
          </button>
        </div>

        {activeTab === 'labs' ? (
          labs.length === 0 ? (
            <EmptyState
              icon="biotech"
              title="No diagnostic reports assigned"
              description="Diagnostic blood work and imaging lab panels linked to your patients will appear here."
            />
          ) : (
            labs.map((lab) => {
              const flagTone =
                lab.flag === 'Priority Review' || lab.flag === 'Critical'
                  ? 'red'
                  : lab.flag === 'Borderline High' || lab.flag === 'Mild Elevation'
                    ? 'amber'
                    : 'green';
              return (
                <div className="dp-attention-row" key={lab.id}>
                  <div className="dp-attention-main">
                    <div className="dp-attention-top">
                      <button
                        type="button"
                        className="dp-patient-btn"
                        onClick={() => onSelectPatient(lab.patientId)}
                      >
                        {lab.patientName}
                      </button>
                      <Badge tone={flagTone}>{lab.flag || 'Normal'}</Badge>
                      <Badge tone={lab.reviewed ? 'green' : 'blue'}>
                        {lab.reviewed ? 'Reviewed' : 'Needs Review'}
                      </Badge>
                    </div>
                    <p>
                      <strong>{lab.panelName}:</strong> {lab.summaryValue}
                    </p>
                    <small>
                      Ordered {formatDate(lab.orderedDate)} · {lab.sourceLab || lab.id}
                    </small>
                  </div>
                  <div className="dp-visit-actions">
                    {!lab.reviewed ? (
                      <button
                        type="button"
                        className="dp-mini-btn is-teal"
                        onClick={() => onReviewLab(lab.id)}
                      >
                        Acknowledge
                      </button>
                    ) : (
                      <span className="dp-source-tag">Signed</span>
                    )}
                  </div>
                </div>
              );
            })
          )
        ) : notes.length === 0 ? (
          <EmptyState
            icon="edit_note"
            title="No clinical notes queued"
            description="Draft consultation SOAP notes awaiting co-signature or lock appear here."
          />
        ) : (
          notes.map((note) => {
            const isSigned = note.status === 'Signed';
            return (
              <div className="dp-attention-row" key={note.id}>
                <div className="dp-attention-main">
                  <div className="dp-attention-top">
                    <button
                      type="button"
                      className="dp-patient-btn"
                      onClick={() => onSelectPatient(note.patientId)}
                    >
                      {note.patientName}
                    </button>
                    <Badge tone={isSigned ? 'green' : 'amber'}>{note.status}</Badge>
                  </div>
                  <p>
                    <strong>{note.noteType}:</strong> {note.chiefComplaint || note.draftSummary}
                  </p>
                  <small>
                    Visit {formatDate(note.visitDate)} · {note.id}
                  </small>
                </div>
                <div className="dp-visit-actions">
                  {!isSigned ? (
                    <button
                      type="button"
                      className="dp-mini-btn is-teal"
                      onClick={() => onSignNote(note.id)}
                    >
                      Sign &amp; Lock
                    </button>
                  ) : (
                    <span className="dp-source-tag">Locked</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </InfoCard>
  );
};

export default ClinicalAttentionCenter;
