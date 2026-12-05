/* eslint-disable react/prop-types */
import { useRef, useState } from 'react';
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import { FileUpload, FormSelect } from '../../../shared/components/formelements';
import { TableScrollShell } from '../../../shared/components/tables';
import { ConfirmDialog, Modal } from '../../../shared/components/modals';
import { EmptyState } from '../../../shared/components/feedback';
import { formatDate } from '../../../shared/utils/formatters';
import { DOCTOR_DOCUMENT_CATEGORIES } from '../../../shared/services/hospitalDoctorService';
import {
  formatFileSizeLabel,
  validatePatientDocumentFile,
} from '../../../shared/services/hospitalPatientService';
import DoctorStatusBadge from './DoctorStatusBadge';

const DoctorDocuments = ({
  doctor,
  onAddDocument,
  onReplaceDocument,
  onVerifyDocument,
  onRemoveDocument,
}) => {
  const [category, setCategory] = useState(DOCTOR_DOCUMENT_CATEGORIES[0]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [replaceId, setReplaceId] = useState(null);
  const replaceRef = useRef(null);

  const documents = doctor.documents || [];

  const handleFilePick = (file) => {
    const err = validatePatientDocumentFile(file);
    if (err) {
      setUploadError(err);
      setSelectedFile(null);
      return;
    }
    setUploadError('');
    setSelectedFile(file);
  };

  const handleUpload = () => {
    if (!selectedFile) {
      setUploadError('Select a PDF or image file first.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onAddDocument(doctor.id, {
        name: selectedFile.name,
        category,
        fileType: selectedFile.type,
        fileSize: formatFileSizeLabel(selectedFile.size),
        dataUrl: String(reader.result || ''),
      });
      setSelectedFile(null);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleReplace = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !replaceId) return;
    const err = validatePatientDocumentFile(file);
    if (err) {
      setUploadError(err);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onReplaceDocument(doctor.id, replaceId, {
        name: file.name,
        fileType: file.type,
        fileSize: formatFileSizeLabel(file.size),
        dataUrl: String(reader.result || ''),
      });
      setReplaceId(null);
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = (doc) => {
    if (!doc?.dataUrl) return;
    const link = document.createElement('a');
    link.href = doc.dataUrl;
    link.setAttribute('download', doc.name);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="hp-doc-docs-stack">
      <GlassCard className="hp-doc-section-card">
        <div className="hp-doc-section-card-head">
          <div>
            <h3>Upload Credential / Verification Document</h3>
            <small>Medical degrees, council registrations, and identity files (PDF/PNG/JPG ≤ 5 MB)</small>
          </div>
        </div>

        <div className="hp-doc-upload-grid">
          <FormSelect
            id="docProfCat"
            label="Document Category"
            value={category}
            options={DOCTOR_DOCUMENT_CATEGORIES}
            onChange={(e) => setCategory(e.target.value)}
          />
          <FileUpload
            id="docProfFile"
            label="Select Document"
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            fileName={selectedFile?.name || ''}
            hint="PDF or Image · Max 5 MB"
            onFileSelect={handleFilePick}
          />
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <Button variant="primary" icon="upload_file" onClick={handleUpload}>
              Upload Document
            </Button>
          </div>
        </div>
        {uploadError && <p className="hp-form-error">{uploadError}</p>}
      </GlassCard>

      <GlassCard className="hp-doc-section-card">
        <div className="hp-doc-section-card-head">
          <div>
            <h3>Submitted Credentials &amp; Verification</h3>
            <small>{documents.length} credential files on record</small>
          </div>
        </div>

        <input
          ref={replaceRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.webp"
          hidden
          onChange={handleReplace}
        />

        {documents.length === 0 ? (
          <EmptyState
            icon="verified_user"
            title="No credential documents uploaded"
            description="Upload medical registration or degree certificates above for hospital compliance."
          />
        ) : (
          <TableScrollShell
            metaLeft={
              <span>
                <strong>{documents.length}</strong> doctor documents
              </span>
            }
          >
            <table className="hp-table">
              <thead>
                <tr>
                  <th>Document Name</th>
                  <th>Document Type</th>
                  <th>Uploaded Date</th>
                  <th>Verification Status</th>
                  <th>Uploaded By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id}>
                    <td>
                      <strong>{doc.name}</strong>
                    </td>
                    <td>{doc.category}</td>
                    <td>{formatDate(doc.uploadDate)}</td>
                    <td>
                      <DoctorStatusBadge status={doc.verificationStatus || 'Pending'} />
                    </td>
                    <td>{doc.uploadedBy || 'Hospital Admin'}</td>
                    <td>
                      <div className="hp-doc-inline-actions">
                        {doc.dataUrl && (
                          <>
                            <Button
                              size="sm"
                              variant="glass"
                              icon="visibility"
                              onClick={() => setPreviewDoc(doc)}
                            >
                              Preview
                            </Button>
                            <Button
                              size="sm"
                              variant="glass"
                              icon="download"
                              onClick={() => handleDownload(doc)}
                            >
                              Download
                            </Button>
                          </>
                        )}
                        <Button
                          size="sm"
                          variant="glass"
                          icon="swap_horiz"
                          onClick={() => {
                            setReplaceId(doc.id);
                            replaceRef.current?.click();
                          }}
                        >
                          Replace
                        </Button>
                        {doc.verificationStatus !== 'Verified' && (
                          <Button
                            size="sm"
                            variant="primary"
                            icon="verified"
                            onClick={() =>
                              onVerifyDocument(doctor.id, doc.id, 'Verified')
                            }
                          >
                            Verify
                          </Button>
                        )}
                        {doc.verificationStatus !== 'Rejected' && (
                          <Button
                            size="sm"
                            variant="glass"
                            onClick={() =>
                              onVerifyDocument(doctor.id, doc.id, 'Rejected')
                            }
                          >
                            Reject
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="danger"
                          icon="delete"
                          onClick={() => setDeleteTarget(doc)}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableScrollShell>
        )}
      </GlassCard>

      <Modal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.name || 'Document Preview'}
        icon="description"
        size="lg"
      >
        {previewDoc && (
          <div className="hp-doc-preview-box">
            {previewDoc.fileType?.startsWith('image/') && previewDoc.dataUrl ? (
              <img src={previewDoc.dataUrl} alt={previewDoc.name} />
            ) : previewDoc.fileType === 'application/pdf' && previewDoc.dataUrl ? (
              <iframe
                title={previewDoc.name}
                src={previewDoc.dataUrl}
                className="hp-doc-pdf-frame"
              />
            ) : (
              <p>Preview unavailable. Use Download to inspect this file locally.</p>
            )}
            <div className="hp-modal-actions">
              <Button variant="primary" onClick={() => setPreviewDoc(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => onRemoveDocument(doctor.id, deleteTarget.id)}
        title="Delete Credential Document"
        message={
          deleteTarget
            ? `Delete "${deleteTarget.name}" (${deleteTarget.category}) from ${doctor.name}'s profile?`
            : ''
        }
        confirmLabel="Delete Document"
      />
    </div>
  );
};

export default DoctorDocuments;
