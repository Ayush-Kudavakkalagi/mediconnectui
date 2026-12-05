/* eslint-disable react/prop-types */
import { Badge, Button } from '../../../shared/components/ui-elements';
import { Modal } from '../../../shared/components/modals';
import { formatDate } from '../../../shared/utils/formatters';
import TicketConversation from './TicketConversation';
import TicketReplyForm from './TicketReplyForm';
import HelpEmptyState from './HelpEmptyState';

const TicketDetails = ({
  ticket,
  isOpen,
  onClose,
  onSendReply,
  onCloseTicket,
}) => {
  if (!ticket) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${ticket.ticketId} · ${ticket.subject}`}
      icon="confirmation_number"
      size="lg"
    >
      <div className="hp-sup-tkt-detail-wrap">
        <div className="hp-sup-alert is-info">
          <span className="material-symbols-outlined">info</span>
          <span>
            <strong>Support Queue Mode:</strong> Replies and attachments are logged cleanly in your
            portal history. Automated support-agent responses require a connected helpdesk backend.
          </span>
        </div>

        <div className="hp-sup-tkt-meta-grid">
          <div>
            <span>Ticket ID</span>
            <strong>{ticket.ticketId}</strong>
          </div>
          <div>
            <span>Category / Issue</span>
            <strong>
              {ticket.category} · {ticket.issueType}
            </strong>
          </div>
          <div>
            <span>Priority</span>
            <Badge tone={ticket.priority === 'Urgent' ? 'red' : ticket.priority === 'High' ? 'amber' : 'blue'}>
              {ticket.priority}
            </Badge>
          </div>
          <div>
            <span>Status</span>
            <Badge tone={ticket.status === 'Resolved' ? 'green' : ticket.status === 'Closed' ? 'gray' : 'blue'}>
              {ticket.status}
            </Badge>
          </div>
          <div>
            <span>Created Date</span>
            <strong>{formatDate(ticket.createdDate)}</strong>
          </div>
          <div>
            <span>Last Updated</span>
            <strong>{formatDate(ticket.lastUpdated)}</strong>
          </div>
        </div>

        {(ticket.stepsToReproduce || ticket.expectedResult || ticket.actualResult) && (
          <div className="hp-sup-repro-box">
            {ticket.stepsToReproduce && (
              <div>
                <strong>Steps to Reproduce:</strong>
                <p>{ticket.stepsToReproduce}</p>
              </div>
            )}
            <div className="hp-sup-repro-2col">
              {ticket.expectedResult && (
                <div>
                  <strong>Expected:</strong>
                  <p>{ticket.expectedResult}</p>
                </div>
              )}
              {ticket.actualResult && (
                <div>
                  <strong>Actual:</strong>
                  <p>{ticket.actualResult}</p>
                </div>
              )}
            </div>
          </div>
        )}

        <div>
          <h4 className="hp-sup-subhead">Attachments</h4>
          {ticket.attachments?.length > 0 ? (
            <div className="hp-sup-attach-chips">
              {ticket.attachments.map((att) => (
                <a
                  key={att.id}
                  href={att.dataUrl || '#'}
                  download={att.name}
                  className="hp-sup-attach-chip is-link"
                >
                  <span className="material-symbols-outlined">download</span>
                  <span>
                    {att.name} ({att.sizeLabel})
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <HelpEmptyState variant="no-attachments" compact />
          )}
        </div>

        <div>
          <h4 className="hp-sup-subhead">Conversation Timeline</h4>
          <TicketConversation conversations={ticket.conversations || []} />
        </div>

        <TicketReplyForm
          disabled={ticket.status === 'Closed'}
          onSendReply={(body, attachments) =>
            onSendReply(ticket.ticketId, body, attachments)
          }
        />

        {ticket.status !== 'Closed' && (
          <div className="hp-sup-detail-bottom">
            <Button
              type="button"
              size="sm"
              variant="glass"
              icon="task_alt"
              onClick={() => onCloseTicket(ticket.ticketId)}
            >
              Mark Ticket Closed
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default TicketDetails;
