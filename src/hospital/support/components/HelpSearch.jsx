/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from 'react';
import { GlassCard } from '../../../shared/components/ui-elements';
import { searchHelpKnowledge } from '../../../shared/services/hospitalSupportContentService';
import PopularSearches from './PopularSearches';

const HelpSearch = ({
  onSelectArticle,
  onSelectFaq,
  onSelectGuide,
  onSelectPopularTopic,
}) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const results = useMemo(() => searchHelpKnowledge(query), [query]);
  const totalHits = results.articles.length + results.faqs.length + results.guides.length;

  return (
    <GlassCard className="hp-sup-hero-card">
      <div className="hp-sup-hero-glow" aria-hidden="true" />
      <div className="hp-sup-hero-content">
        <h2>How can we help you today?</h2>
        <p>Find answers, explore helpful guides, or connect with our support team.</p>

        <div ref={wrapRef} className="hp-sup-search-wrap">
          <div className="hp-sup-search-box">
            <span className="material-symbols-outlined" aria-hidden="true">
              search
            </span>
            <input
              type="search"
              value={query}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
              placeholder="Search for help, guides, features, or common issues..."
              aria-label="Search MediConnect help articles, FAQs, and guides"
            />
            {query && (
              <button
                type="button"
                className="hp-sup-search-clear"
                aria-label="Clear help search"
                onClick={() => setQuery('')}
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            )}
          </div>

          {open && query.trim() && (
            <div className="hp-sup-search-results" role="listbox">
              {totalHits === 0 ? (
                <div className="hp-sup-search-empty">
                  <span className="material-symbols-outlined">search_off</span>
                  <div>
                    <strong>No guides or FAQs matched &ldquo;{query.trim()}&rdquo;</strong>
                    <small>Try Appointments, Patients, Doctors, Vacancies, Reports, or Settings.</small>
                  </div>
                </div>
              ) : (
                <>
                  {results.articles.slice(0, 4).map((art) => (
                    <button
                      key={art.id}
                      type="button"
                      className="hp-sup-hit-row"
                      onClick={() => {
                        onSelectArticle(art);
                        setOpen(false);
                      }}
                    >
                      <span className="material-symbols-outlined">menu_book</span>
                      <div>
                        <strong>{art.title}</strong>
                        <small>Article · {art.category}</small>
                      </div>
                      <span className="hp-sup-hit-tag">Read</span>
                    </button>
                  ))}

                  {results.faqs.slice(0, 4).map((faq) => (
                    <button
                      key={faq.id}
                      type="button"
                      className="hp-sup-hit-row"
                      onClick={() => {
                        onSelectFaq(faq);
                        setOpen(false);
                      }}
                    >
                      <span className="material-symbols-outlined">quiz</span>
                      <div>
                        <strong>{faq.question}</strong>
                        <small>FAQ · {faq.category}</small>
                      </div>
                      <span className="hp-sup-hit-tag">Answer</span>
                    </button>
                  ))}

                  {results.guides.slice(0, 3).map((guide) => (
                    <button
                      key={guide.id}
                      type="button"
                      className="hp-sup-hit-row"
                      onClick={() => {
                        onSelectGuide(guide);
                        setOpen(false);
                      }}
                    >
                      <span className="material-symbols-outlined">{guide.icon}</span>
                      <div>
                        <strong>{guide.title}</strong>
                        <small>Guided Walkthrough · {guide.steps.length} steps</small>
                      </div>
                      <span className="hp-sup-hit-tag">Guide</span>
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        <PopularSearches
          onSelectSuggestion={(topic) => {
            setQuery(topic);
            onSelectPopularTopic(topic);
          }}
        />
      </div>
    </GlassCard>
  );
};

export default HelpSearch;
