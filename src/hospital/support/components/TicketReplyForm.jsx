/* eslint-disable react/prop-types */
import { useRef, useState } from 'react';
import { Button } from '../../../shared/components/ui-elements';
import { FormTextarea } from '../../../shared/components/formelements';
import { validateTicketAttachment } from '../../../shared/services/hospitalSupportTicketService';

const TicketReplyForm = ({ disabled = false, onSendReply }) => {
  const [body, setBody] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateTicketAttachment(file);
    if (!check.valid) {
      setError(check.error);
      e.target.value = '';
      return;
    }
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      setAttachments((p) => [
        ...p,
        {
          id: `ATT-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          kind: file.type.startsWith('image/') ? 'Screenshot' : 'Document',
          name: file.name,
          type: file.type,
          sizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
          dataUrl: String(reader.result || ''),
        },
      ]);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!body.trim()) {
      setError('Please enter a message before sending a reply.');
      return;
    }
    setError('');
    setSending(true);
    try {
      await onSendReply(body, attachments);
      setBody('');
      setAttachments([]);
    } catch (err) {
      setError(err.message || 'Unable to post reply.');
    } finally {
      setSending(false);
    }
  };

  return (
    <form className="hp-sup-reply-form" onSubmit={handleSubmit}>
      {error && (
        <div className="hp-sup-alert is-error" role="alert">
          <span className="material-symbols-outlined">error</span>
          <span>{error}</span>
        </div>
      )}

      <FormTextarea
        id="tktReplyBody"
        label={disabled ? 'Ticket Closed — Replies Disabled' : 'Add Follow-up Reply'}
        rows={3}
        value={body}
        disabled={disabled || sending}
        placeholder={
          disabled
            ? 'This ticket is closed.'
            : 'Write additional context, troubleshooting updates, or reply notes...'
        }
        onChange={(e) => {
          setBody(e.target.value);
          if (error) setError('');
        }}
      />

      {attachments.length > 0 && (
        <div className="hp-sup-attach-chips">
          {attachments.map((att) => (
            <span key={att.id} className="hp-sup-attach-chip">
              <span className="material-symbols-outlined">attach_file</span>
              <span>
                {att.name} ({att.sizeLabel})
              </span>
              <button
                type="button"
                aria-label="Remove attachment"
                onClick={() =>
                  setAttachments((p) => p.filter((item) => item.id !== att.id))
                }
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="hp-sup-reply-actions">
        <Button
          type="button"
          size="sm"
          variant="glass"
          icon="attach_file"
          disabled={disabled || sending}
          onClick={() => fileRef.current?.click()}
        >
          Attach File
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".pdf,image/png,image/jpeg,image/webp"
          style={{ display: 'none' }}
          onChange={handleFile}
        />

        <Button
          type="submit"
          size="sm"
          variant="primary"
          icon="send"
          disabled={disabled || sending}
        >
          {sending ? 'Sending...' : 'Send Message'}
        </Button>
      </div>
    </form>
  );
};

export default TicketReplyForm;
