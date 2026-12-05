/* eslint-disable react/prop-types */
import { Badge } from '../../../shared/components/ui-elements';

const FAQAccordion = ({
  faq,
  isOpen = false,
  feedbackVote = null,
  onToggle,
  onVoteHelpful,
  onOpenRelatedArticle,
}) => (
  <div className={`hp-sup-faq-item ${isOpen ? 'is-open' : ''}`}>
    <button
      type="button"
      className="hp-sup-faq-trigger"
      aria-expanded={isOpen}
      onClick={onToggle}
    >
      <div className="hp-sup-faq-q-wrap">
        <Badge tone="blue">{faq.category}</Badge>
        <span>{faq.question}</span>
      </div>
      <span className="material-symbols-outlined hp-sup-faq-chevron">
        {isOpen ? 'expand_less' : 'expand_more'}
      </span>
    </button>

    {isOpen && (
      <div className="hp-sup-faq-body">
        <p>{faq.answer}</p>

        <div className="hp-sup-faq-footer">
          <div className="hp-sup-helpful-row">
            <span>Was this answer helpful?</span>
            <button
              type="button"
              className={`hp-sup-vote-btn ${feedbackVote === 'yes' ? 'is-active' : ''}`}
              onClick={() => onVoteHelpful(faq.id, 'yes')}
            >
              <span className="material-symbols-outlined">thumb_up</span>
              <span>Yes</span>
            </button>
            <button
              type="button"
              className={`hp-sup-vote-btn ${feedbackVote === 'no' ? 'is-active is-no' : ''}`}
              onClick={() => onVoteHelpful(faq.id, 'no')}
            >
              <span className="material-symbols-outlined">thumb_down</span>
              <span>No</span>
            </button>
          </div>

          {faq.relatedArticleId && (
            <button
              type="button"
              className="hp-sup-rel-link"
              onClick={() => onOpenRelatedArticle(faq.relatedArticleId)}
            >
              <span>Read Related Guide</span>
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          )}
        </div>
      </div>
    )}
  </div>
);

export default FAQAccordion;
