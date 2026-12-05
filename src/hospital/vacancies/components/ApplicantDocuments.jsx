/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Button } from '../../../shared/components/ui-elements';
import { Modal } from '../../../shared/components/modals';
import { formatDate } from '../../../shared/utils/formatters';
import {
  APPLICANT_DOCUMENT_CATEGORIES,
  buildDocumentPreviewSummary,
  downloadProtectedApplicantDocument,
} from '../../../shared/services/hospitalApplicationService';

const ApplicantDocuments = ({ applicant, initialPreviewDoc = null, onClearInitialPreview }) => {
  const [previewDoc, setPreviewDoc] = useState(initialPreviewDoc);

  const activeDoc = previewDoc || initialPreviewDoc;
  const docs = applicant?.documents || [];

  const handleClosePreview = () => {
    setPreviewDoc(null);
    if (onClearInitialPreview) onClearInitialPreview();
  };

  return (
    <div className="hp-app-docs-wrap">
      <div className="hp-app-docs-security-banner">
        <span className="material-symbols-outlined">shield_lock</span>
        <div>
          <strong>Restricted HR &amp; Recruitment Access</strong>
          <p>
            Candidate CVs and professional certificates are stored securely for authorized MediConnect
            hospital administrators only and are never exposed publicly.
          </p>
        </div>
      </div>

      {docs.length === 0 ? (
        <div className="hp-app-docs-empty">
          <span className="material-symbols-outlined">folder_off</span>
          <p>No supporting documents uploaded for this candidate yet.</p>
        </div>
      ) : (
        <div className="hp-app-docs-grid">
          {docs.map((doc) => (
            <div key={doc.id} className="hp-app-doc-card">
              <div className="hp-app-doc-top">
                <span className="hp-app-doc-icon" aria-hidden="true">
                  <span className="material-symbols-outlined">description</span>
                </span>
                <div className="hp-app-doc-info">
                  <span className="hp-app-doc-cat">
                    {APPLICANT_DOCUMENT_CATEGORIES.includes(doc.category)
                      ? doc.category
                      : doc.category || 'Supporting Document'}
                  </span>
                  <h5>{doc.name}</h5>
                  <p>
                    {doc.sizeLabel || 'PDF'} · Uploaded {formatDate(doc.uploadedAt)}
                  </p>
                </div>
                <span className={`hp-app-doc-verif ${doc.verified ? 'is-ok' : 'is-pending'}`}>
                  {doc.verified ? 'Verified' : 'Pending Review'}
                </span>
              </div>

              <div className="hp-app-doc-actions">
                <Button
                  type="button"
                  size="sm"
                  variant="glass"
                  icon="visibility"
                  onClick={() => setPreviewDoc(doc)}
                >
                  Preview
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  icon="download"
                  onClick={() => downloadProtectedApplicantDocument(doc, applicant)}
                >
                  Download
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(activeDoc)}
        onClose={handleClosePreview}
        title={`Protected Document Preview · ${activeDoc?.name || ''}`}
        icon="verified_user"
        size="lg"
      >
        {activeDoc && (
          <div className="hp-app-doc-preview-modal">
            <div className="hp-app-doc-preview-meta">
              <span>
                <strong>Category:</strong> {activeDoc.category}
              </span>
              <span>
                <strong>Candidate:</strong> {applicant?.applicantName} ({applicant?.applicationId})
              </span>
              <span>
                <strong>Access:</strong> Admin Authenticated Session
              </span>
            </div>

            {activeDoc.dataUrl && String(activeDoc.type || '').startsWith('image/') ? (
              <div className="hp-app-doc-img-box">
                <img src={activeDoc.dataUrl} alt={activeDoc.name} />
              </div>
            ) : (
              <pre className="hp-app-doc-text-preview">
                {buildDocumentPreviewSummary(activeDoc, applicant)}
              </pre>
            )}

            <div className="hp-modal-actions">
              <Button type="button" variant="glass" onClick={handleClosePreview}>
                Close Preview
              </Button>
              <Button
                type="button"
                variant="primary"
                icon="download"
                onClick={() => downloadProtectedApplicantDocument(activeDoc, applicant)}
              >
                Download Protected File
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ApplicantDocuments;
