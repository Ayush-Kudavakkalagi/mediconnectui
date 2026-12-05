/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard } from '../../../shared/components/ui-elements';
import { SearchInput } from '../../../shared/components/formelements';
import { FAQ_ITEMS } from '../../../shared/services/hospitalSupportContentService';
import FAQAccordion from './FAQAccordion';
import HelpEmptyState from './HelpEmptyState';

const FAQ_CATS = [
  'All',
  'Getting Started',
  'Appointments',
  'Patients',
  'Doctors',
  'Vacancies',
  'Reports',
  'Settings & Security',
];

const FAQSection = ({
  focusedFaqId = null,
  onClearFocusedFaq,
  onOpenArticleById,
  onShowToast,
}) => {
  const [activeCat, setActiveCat] = useState('All');
  const [search, setSearch] = useState('');
  const [openFaqId, setOpenFaqId] = useState(FAQ_ITEMS[0]?.id || '');
  const [votes, setVotes] = useState({});

  const effectiveOpenId = focusedFaqId || openFaqId;

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (activeCat !== 'All' && item.category !== activeCat) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [activeCat, search]);

  const handleVote = (faqId, choice) => {
    setVotes((prev) => ({ ...prev, [faqId]: choice }));
    if (onShowToast) {
      onShowToast(
        choice === 'yes'
          ? 'Thanks for confirming this answer helped!'
          : 'Feedback noted — consider submitting a support ticket if you need deeper assistance.',
        'info'
      );
    }
  };

  return (
    <section id="faq-section" className="hp-sup-section" aria-label="Frequently asked questions">
      <div className="hp-sup-section-head">
        <div>
          <h2>Frequently Asked Questions</h2>
          <p>Practical answers aligned directly with MediConnect Hospital Portal workflows.</p>
        </div>
      </div>

      <GlassCard className="hp-sup-faq-panel">
        <div className="hp-sup-faq-toolbar">
          <div className="hp-sup-faq-search">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search FAQs by keyword or workflow..."
            />
          </div>

          <div className="hp-sup-pill-tabs" role="tablist">
            {FAQ_CATS.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCat === cat}
                className={`hp-sup-pill-tab ${activeCat === cat ? 'is-active' : ''}`}
                onClick={() => {
                  setActiveCat(cat);
                  if (onClearFocusedFaq) onClearFocusedFaq();
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredFaqs.length === 0 ? (
          <HelpEmptyState
            variant="no-faq"
            compact
            action={{
              label: 'Reset FAQ Filters',
              icon: 'restart_alt',
              onClick: () => {
                setActiveCat('All');
                setSearch('');
              },
            }}
          />
        ) : (
          <div className="hp-sup-faq-list">
            {filteredFaqs.map((faq) => (
              <FAQAccordion
                key={faq.id}
                faq={faq}
                isOpen={effectiveOpenId === faq.id}
                feedbackVote={votes[faq.id] || null}
                onToggle={() => {
                  if (onClearFocusedFaq) onClearFocusedFaq();
                  setOpenFaqId((prev) => (prev === faq.id ? '' : faq.id));
                }}
                onVoteHelpful={handleVote}
                onOpenRelatedArticle={onOpenArticleById}
              />
            ))}
          </div>
        )}
      </GlassCard>
    </section>
  );
};

export default FAQSection;
