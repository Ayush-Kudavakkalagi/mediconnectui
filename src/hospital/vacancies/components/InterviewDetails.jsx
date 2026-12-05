/* eslint-disable react/prop-types */
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import { formatDate } from '../../../shared/utils/formatters';
import { format24ToDisplay } from '../../../shared/services/hospitalInterviewService';
import VacancyStatusBadge from './VacancyStatusBadge';
import VacancyEmptyState from './VacancyEmptyState';

const InterviewDetails = ({
  interviews = [],
  onReschedule,
  onCancelInterview,
  onScheduleNew,
  emptyLabel,
}) => {
  if (interviews.length === 0) {
    return (
      <VacancyEmptyState
        variant="no-interviews"
        description={emptyLabel}
        primaryAction={
          onScheduleNew
            ? { label: 'Schedule Interview', icon: 'event_available', onClick: onScheduleNew }
            : undefined
        }
      />
    );
  }

  return (
    <div className="hp-int-cards-list">
      {interviews.map((iv) => {
        const isCancelled = iv.status === 'Cancelled';
        return (
          <GlassCard key={iv.interviewId || iv.id} className="hp-int-detail-card">
            <div className="hp-int-card-head">
              <div>
                <div className="hp-vac-id-row">
                  <span className="hp-vac-id-pill">{iv.interviewId}</span>
                  <span className="hp-vac-dept-chip">{iv.interviewType}</span>
                  <VacancyStatusBadge status={iv.status} variant="interview" />
                </div>
                <h4>
                  {iv.applicantName} · <span>{iv.vacancyTitle}</span>
                </h4>
              </div>

              {!isCancelled && (
                <div className="hp-int-card-actions">
                  {onReschedule && (
                    <Button
                      type="button"
                      size="sm"
                      variant="glass"
                      icon="edit_calendar"
                      onClick={() => onReschedule(iv)}
                    >
                      Reschedule
                    </Button>
                  )}
                  {onCancelInterview && (
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      icon="event_busy"
                      onClick={() => onCancelInterview(iv)}
                    >
                      Cancel Interview
                    </Button>
                  )}
                </div>
              )}
            </div>

            <div className="hp-int-meta-grid">
              <div>
                <span>Date &amp; Slot</span>
                <strong>
                  {formatDate(iv.date)} · {format24ToDisplay(iv.startTime)} –{' '}
                  {format24ToDisplay(iv.endTime)}
                </strong>
              </div>
              <div>
                <span>Panel / Interviewer</span>
                <strong>
                  {iv.interviewerName} ({iv.interviewerEmail})
                </strong>
              </div>
              <div className="is-wide">
                <span>
                  {iv.interviewType === 'Online'
                    ? 'Meeting Link'
                    : 'Interview Location / Room'}
                </span>
                <strong className="hp-vac-truncate">{iv.locationOrLink}</strong>
              </div>
            </div>

            {iv.instructions && (
              <p className="hp-int-instructions">
                <strong>Panel Notes:</strong> {iv.instructions}
              </p>
            )}

            {isCancelled && iv.cancelReason && (
              <p className="hp-int-cancel-reason">
                <strong>Cancellation Reason:</strong> {iv.cancelReason}
              </p>
            )}

            {!isCancelled && (
              <div className="hp-int-notify-note">
                <span className="material-symbols-outlined">notifications_active</span>
                <span>{iv.notificationNote}</span>
              </div>
            )}
          </GlassCard>
        );
      })}
    </div>
  );
};

export default InterviewDetails;
