/* eslint-disable react/prop-types */
import { useRef, useState } from 'react';
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import { FileUpload, FormSelect } from '../../../shared/components/formelements';
import { TableScrollShell } from '../../../shared/components/tables';
import { ConfirmDialog, Modal } from '../../../shared/components/modals';
import { AlertMessage, EmptyState } from '../../../shared/components/feedback';
import { formatDate } from '../../../shared/utils/formatters';
import {
  DOCUMENT_CATEGORIES,
  formatFileSizeLabel,
  validatePatientDocumentFile,
} from '../../../shared/services/hospitalPatientService';

const PatientDocuments = ({
  patient,
  onAddDocument,
  onReplaceDocument,
  onRemoveDocument,
}) => {
  const [category, setCategory] = useState(DOCUMENT_CATEGORIES[0]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadError, setUploadError] = useState('');
  const [previewDoc, setPreviewDoc] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [replaceTargetId, setReplaceTargetId] = useState(null);
  const replaceInputRef = useRef(null);

  const documents = patient.documents || [];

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

  const handleUploadSubmit = () => {
    if (!selectedFile) {
      setUploadError('Please select a valid PDF or image document first.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onAddDocument(patient.id, {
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

  const handleReplaceFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !replaceTargetId) return;

    const err = validatePatientDocumentFile(file);
    if (err) {
      setUploadError(err);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onReplaceDocument(patient.id, replaceTargetId, {
        name: file.name,
        fileType: file.type,
        fileSize: formatFileSizeLabel(file.size),
        dataUrl: String(reader.result || ''),
      });
      setReplaceTargetId(null);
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
    <div className="hp-pat-docs-stack">
      <AlertMessage type="info">
        Private hospital document storage — patient uploads stay scoped to this authenticated portal session and are never exposed via public links.
      </AlertMessage>

      <GlassCard className="hp-pat-section-card">
        <div className="hp-pat-section-card-head">
          <div>
            <h3>Upload Patient Document</h3>
            <small>Accepted formats: PDF, PNG, JPG, WEBP up to 5 MB</small>
          </div>
        </div>

        <div className="hp-pat-doc-upload-grid">
          <FormSelect
            id="patDocCategory"
            label="Document Category"
            icon="folder"
            value={category}
            options={DOCUMENT_CATEGORIES}
            onChange={(e) => setCategory(e.target.value)}
          />
          <FileUpload
            id="patDocFile"
            label="Choose File"
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            fileName={selectedFile?.name || ''}
            hint="PDF or Image · Max 5 MB"
            onFileSelect={handleFilePick}
          />
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <Button
              type="button"
              variant="primary"
              icon="upload_file"
              onClick={handleUploadSubmit}
            >
              Upload Document
            </Button>
          </div>
        </div>
        {uploadError && <p className="hp-form-error">{uploadError}</p>}
      </GlassCard>

      <GlassCard className="hp-pat-section-card">
        <div className="hp-pat-section-card-head">
          <div>
            <h3>Patient Document Repository</h3>
            <small>{documents.length} uploaded records</small>
          </div>
        </div>

        <input
          ref={replaceInputRef}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.webp"
          hidden
          onChange={handleReplaceFileChange}
        />

        {documents.length === 0 ? (
          <EmptyState
            icon="folder_open"
            title="No documents uploaded yet"
            description="Upload ID proofs, lab results, prescriptions, insurance cards, or discharge summaries above."
          />
        ) : (
          <TableScrollShell
            metaLeft={
              <span>
                <strong>{documents.length}</strong> secured documents
              </span>
            }
          >
            <table className="hp-table">
              <thead>
                <tr>
                  <th>Document Name</th>
                  <th>Category</th>
                  <th>Upload Date</th>
                  <th>Uploaded By</th>
                  <th>File Type</th>
                  <th>Size</th>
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
                    <td>{doc.uploadedBy}</td>
                    <td>{doc.fileType?.split('/').pop()?.toUpperCase() || 'FILE'}</td>
                    <td>{doc.fileSize}</td>
                    <td>
                      <div className="hp-pat-inline-actions">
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
                        <Button
                          size="sm"
                          variant="glass"
                          icon="swap_horiz"
                          onClick={() => {
                            setReplaceTargetId(doc.id);
                            replaceInputRef.current?.click();
                          }}
                        >
                          Replace
                        </Button>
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

      {/* Secure Preview Modal */}
      <Modal
        isOpen={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.name || 'Document Preview'}
        icon="description"
        size="lg"
      >
        {previewDoc && (
          <div className="hp-pat-doc-preview">
            {previewDoc.fileType?.startsWith('image/') && previewDoc.dataUrl ? (
              <img src={previewDoc.dataUrl} alt={previewDoc.name} />
            ) : previewDoc.fileType === 'application/pdf' && previewDoc.dataUrl ? (
              <iframe
                title={previewDoc.name}
                src={previewDoc.dataUrl}
                className="hp-pat-pdf-frame"
              />
            ) : (
              <p>Preview unavailable for this file format. Use Download to inspect locally.</p>
            )}
            <div className="hp-modal-actions">
              <Button variant="glass" icon="download" onClick={() => handleDownload(previewDoc)}>
                Download
              </Button>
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
        onConfirm={() =>
          onRemoveDocument(patient.id, deleteTarget.id, deleteTarget.name)
        }
        title="Delete Patient Document"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.name}" (${deleteTarget.category}) from ${patient.name}'s repository?`
            : ''
        }
        confirmLabel="Delete Document"
      />
    </div>
  );
};

export default PatientDocuments;
