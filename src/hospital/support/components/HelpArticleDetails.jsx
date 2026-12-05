/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Badge, Button } from '../../../shared/components/ui-elements';
import { Modal } from '../../../shared/components/modals';
import { formatDate } from '../../../shared/utils/formatters';
import { HELP_ARTICLES } from '../../../shared/services/hospitalSupportContentService';

const HelpArticleDetails = ({
  article,
  isOpen,
  onClose,
  onSelectRelated,
  onShowToast,
}) => {
  const [votes, setVotes] = useState({});
  if (!article) return null;

  const related = HELP_ARTICLES.filter(
    (a) => a.category === article.category && a.id !== article.id
  ).slice(0, 3);

  const vote = votes[article.id] || null;

  const handleVote = (choice) => {
    setVotes((p) => ({ ...p, [article.id]: choice }));
    if (onShowToast) {
      onShowToast(
        choice === 'yes' ? 'Glad this guide was helpful!' : 'Thanks for your feedback!',
        'info'
      );
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={article.title}
      icon="menu_book"
      size="lg"
    >
      <div className="hp-sup-art-modal">
        <div className="hp-sup-art-modal-meta">
          <Badge tone="blue">{article.category}</Badge>
          <span>{article.readingTime}</span>
          <span>Updated {formatDate(article.updatedDate)}</span>
        </div>

        <p className="hp-sup-art-modal-lead">{article.summary}</p>

        <div className="hp-sup-art-steps-box">
          <h4>Step-by-Step Instructions</h4>
          <ol className="hp-sup-art-steps-list">
            {article.steps.map((stepText, idx) => (
              <li key={idx}>
                <span className="hp-sup-step-num">{idx + 1}</span>
                <span>{stepText}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="hp-sup-helpful-bar">
          <span>Was this article helpful?</span>
          <div className="hp-sup-helpful-btns">
            <Button
              type="button"
              size="sm"
              variant={vote === 'yes' ? 'primary' : 'glass'}
              icon="thumb_up"
              onClick={() => handleVote('yes')}
            >
              Yes
            </Button>
            <Button
              type="button"
              size="sm"
              variant={vote === 'no' ? 'danger' : 'glass'}
              icon="thumb_down"
              onClick={() => handleVote('no')}
            >
              No
            </Button>
          </div>
        </div>

        {related.length > 0 && (
          <div className="hp-sup-related-box">
            <h4>Related Guides in {article.category}</h4>
            <div className="hp-sup-related-grid">
              {related.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  className="hp-sup-related-chip"
                  onClick={() => onSelectRelated(rel)}
                >
                  <span className="material-symbols-outlined">menu_book</span>
                  <span>{rel.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default HelpArticleDetails;
