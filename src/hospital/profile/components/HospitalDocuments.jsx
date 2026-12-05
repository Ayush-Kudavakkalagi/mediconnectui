/* eslint-disable react/prop-types */
import { useState } from 'react';
import { InfoCard } from '../../../shared/components/cards';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import {
  FileUpload,
  FormDatePicker,
  FormInput,
  FormSelect,
} from '../../../shared/components/formelements';
import { EmptyState } from '../../../shared/components/feedback';
import { ConfirmDialog, Modal } from '../../../shared/components/modals';
import { DOCUMENT_TYPES } from '../../../shared/services/hospitalProfileService';
import { downloadTextFile, formatDate } from '../../../shared/utils/formatters';

const ALLOWED_DOC_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];
const MAX_DOC_BYTES = 5 * 1024 * 1024;

const emptyDocForm = {
  type: DOCUMENT_TYPES[0],
  title: '',
  expiryDate: '',
  fileName: '',
  fileType: '',
  fileSize: '',
  fileDataUrl: '',
};

const HospitalDocuments = ({ data, onChange, onNotify }) => {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [replacingId, setReplacingId] = useState(null);
  const [docForm, setDocForm] = useState(emptyDocForm);
  const [docError, setDocError] = useState('');
  const [viewDoc, setViewDoc] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const documents = data.documents || [];

  const openUpload = () => {
    setReplacingId(null);
    setDocForm(emptyDocForm);
    setDocError('');
    setUploadOpen(true);
  };

  const openReplace = (doc) => {
    setReplacingId(doc.id);
    setDocForm({
      type: doc.type,
      title: doc.title,
      expiryDate: doc.expiryDate || '',
      fileName: '',
      fileType: '',
      fileSize: '',
      fileDataUrl: '',
    });
    setDocError('');
    setUploadOpen(true);
  };

  const handleFileSelect = (file) => {
    if (!ALLOWED_DOC_TYPES.includes(file.type.toLowerCase())) {
      setDocError('Only PDF, JPG, JPEG, PNG, or WebP files are allowed.');
      return;
    }
    if (file.size > MAX_DOC_BYTES) {
      setDocError('Document file size must be under 5 MB.');
      return;
    }

    setDocError('');
    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(2)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    const reader = new FileReader();
    reader.onload = () => {
      setDocForm((prev) => ({
        ...prev,
        title: prev.title || prev.type,
        fileName: file.name,
        fileType: file.type,
        fileSize: sizeLabel,
        fileDataUrl: String(reader.result || ''),
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDoc = (e) => {
    e.preventDefault();
    if (!docForm.fileName) {
      setDocError('Please select a document file to upload.');
      return;
    }

    const titleText = docForm.title.trim() || docForm.type;
    const today = new Date().toISOString().slice(0, 10);

    if (replacingId) {
      onChange({
        documents: documents.map((d) =>
          d.id === replacingId
            ? {
                ...d,
                ...docForm,
                title: titleText,
                status: 'Pending Verification',
                uploadedAt: today,
              }
            : d
        ),
      });
      onNotify?.('Document replaced and queued for verification.', 'info');
    } else {
      onChange({
        documents: [
          {
            id: `doc-${Date.now()}`,
            ...docForm,
            title: titleText,
            status: 'Pending Verification',
            uploadedAt: today,
          },
          ...documents,
        ],
      });
      onNotify?.('Document uploaded. Click Save Changes to persist.', 'info');
    }
    setUploadOpen(false);
  };

  const handleDownload = (doc) => {
    if (doc.fileDataUrl) {
      const link = document.createElement('a');
      link.href = doc.fileDataUrl;
      link.download = doc.fileName || 'hospital-document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    const summaryText = [
      `Document Title: ${doc.title}`,
      `Type: ${doc.type}`,
      `File Name: ${doc.fileName}`,
      `Verification Status: ${doc.status}`,
      `Expiry Date: ${doc.expiryDate || 'N/A'}`,
      `Uploaded On: ${doc.uploadedAt || 'N/A'}`,
    ].join('\n');
    downloadTextFile(`${doc.fileName || 'certificate'}.txt`, summaryText, 'text/plain;charset=utf-8;');
  };

  const handleDeleteDoc = (id) => {
    onChange({
      documents: documents.filter((d) => d.id !== id),
    });
    onNotify?.('Document removed.', 'info');
  };

  return (
    <InfoCard
      title={`Documents & Certifications (${documents.length})`}
      icon="verified_user"
      action={
        <Button type="button" size="sm" icon="upload_file" onClick={openUpload}>
          Upload Document
        </Button>
      }
    >
      {documents.length > 0 ? (
        <div className="hp-prof-docs-grid">
          {documents.map((doc) => (
            <GlassCard key={doc.id} className="hp-prof-doc-card" interactive>
              <div className="hp-prof-doc-top">
                <span className="hp-prof-doc-icon" aria-hidden="true">
                  <span className="material-symbols-outlined">description</span>
                </span>
                <div className="hp-prof-doc-info">
                  <strong>{doc.title}</strong>
                  <small>{doc.type}</small>
                </div>
                <Badge
                  tone={
                    doc.status === 'Verified'
                      ? 'green'
                      : doc.status === 'Pending Verification'
                      ? 'amber'
                      : 'gray'
                  }
                >
                  {doc.status}
                </Badge>
              </div>

              <div className="hp-prof-doc-meta">
                <span>File: {doc.fileName}</span>
                <span>Size: {doc.fileSize || '—'}</span>
                <span>
                  Expiry: {doc.expiryDate ? formatDate(doc.expiryDate) : 'No Expiry'}
                </span>
              </div>

              <div className="hp-prof-dept-actions">
                <Button
                  type="button"
                  size="sm"
                  variant="glass"
                  icon="visibility"
                  onClick={() => setViewDoc(doc)}
                >
                  View
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="glass"
                  icon="download"
                  onClick={() => handleDownload(doc)}
                >
                  Download
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="glass"
                  icon="swap_horiz"
                  onClick={() => openReplace(doc)}
                >
                  Replace
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  icon="delete"
                  onClick={() => setDeleteTarget(doc)}
                >
                  Delete
                </Button>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="folder_open"
          title="No documents uploaded"
          description="Upload hospital registration, NABH/NABL, or fire safety certificates to initiate verification."
          action={
            <Button type="button" icon="upload_file" onClick={openUpload}>
              Upload First Document
            </Button>
          }
        />
      )}

      {/* Upload / Replace Modal */}
      <Modal
        isOpen={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title={replacingId ? 'Replace Document' : 'Upload Certification / License'}
        icon="upload_file"
      >
        <form onSubmit={handleSaveDoc} className="hp-prof-section-form">
          <FormSelect
            id="docTypeSelect"
            label="Document Type *"
            options={DOCUMENT_TYPES}
            value={docForm.type}
            onChange={(e) =>
              setDocForm((p) => ({ ...p, type: e.target.value }))
            }
          />
          <FormInput
            id="docTitleInput"
            label="Document Title"
            icon="description"
            placeholder="e.g. NABH Accreditation Certificate 2026"
            value={docForm.title}
            onChange={(e) =>
              setDocForm((p) => ({ ...p, title: e.target.value }))
            }
          />
          <FormDatePicker
            id="docExpiryInput"
            label="Expiry Date (Optional)"
            value={docForm.expiryDate}
            onChange={(e) =>
              setDocForm((p) => ({ ...p, expiryDate: e.target.value }))
            }
          />
          <FileUpload
            id="docFileUploadInput"
            label="Select File (PDF, JPG, PNG, WebP · Max 5MB) *"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            hint="Max 5 MB"
            fileName={docForm.fileName}
            onFileSelect={handleFileSelect}
          />
          {docError && <p className="hp-form-error">{docError}</p>}

          <div className="hp-modal-actions">
            <Button
              type="button"
              variant="glass"
              onClick={() => setUploadOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" icon="cloud_upload">
              {replacingId ? 'Replace Document' : 'Upload Document'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Document Preview Modal */}
      <Modal
        isOpen={Boolean(viewDoc)}
        onClose={() => setViewDoc(null)}
        title={viewDoc ? viewDoc.title : 'Document Preview'}
        icon="description"
        size="lg"
      >
        {viewDoc && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="hp-detail-list">
              <div className="hp-detail-item">
                <small>Document Type</small>
                <strong>{viewDoc.type}</strong>
              </div>
              <div className="hp-detail-item">
                <small>Status</small>
                <Badge
                  tone={
                    viewDoc.status === 'Verified'
                      ? 'green'
                      : viewDoc.status === 'Pending Verification'
                      ? 'amber'
                      : 'gray'
                  }
                >
                  {viewDoc.status}
                </Badge>
              </div>
              <div className="hp-detail-item">
                <small>File Name</small>
                <strong>{viewDoc.fileName}</strong>
              </div>
              <div className="hp-detail-item">
                <small>Expiry Date</small>
                <strong>
                  {viewDoc.expiryDate ? formatDate(viewDoc.expiryDate) : 'Not specified'}
                </strong>
              </div>
            </div>

            {viewDoc.fileDataUrl && viewDoc.fileType?.startsWith('image/') && (
              <div className="hp-doc-preview-frame">
                <img src={viewDoc.fileDataUrl} alt={viewDoc.title} />
              </div>
            )}

            {viewDoc.fileDataUrl && viewDoc.fileType === 'application/pdf' && (
              <iframe
                title={viewDoc.title}
                src={viewDoc.fileDataUrl}
                style={{ width: '100%', height: 340, border: 'none', borderRadius: 12 }}
              />
            )}

            <div className="hp-modal-actions">
              <Button icon="download" onClick={() => handleDownload(viewDoc)}>
                Download File
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDeleteDoc(deleteTarget.id)}
        title="Delete Document"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.title}" from your hospital documents?`
            : ''
        }
        confirmLabel="Delete Document"
      />
    </InfoCard>
  );
};

export default HospitalDocuments;
