/* eslint-disable react/prop-types */
import HelpEmptyState from './HelpEmptyState';

const formatTs = (iso) => {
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

const TicketConversation = ({ conversations = [] }) => {
  if (conversations.length === 0) {
    return <HelpEmptyState variant="no-conversations" compact />;
  }

  return (
    <div className="hp-sup-conv-list">
      {conversations.map((msg) => (
        <div key={msg.id} className="hp-sup-conv-item">
          <div className="hp-sup-conv-head">
            <div className="hp-sup-conv-sender">
              <span className="material-symbols-outlined">person</span>
              <strong>{msg.senderName}</strong>
              <span className="hp-sup-sender-role">{msg.senderRole || 'Administrator'}</span>
            </div>
            <span className="hp-sup-conv-time">{formatTs(msg.timestamp)}</span>
          </div>

          <p className="hp-sup-conv-body">{msg.body}</p>

          {msg.attachments?.length > 0 && (
            <div className="hp-sup-attach-chips">
              {msg.attachments.map((att) => (
                <span key={att.id} className="hp-sup-attach-chip">
                  <span className="material-symbols-outlined">attach_file</span>
                  <span>
                    {att.name} ({att.sizeLabel})
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default TicketConversation;
