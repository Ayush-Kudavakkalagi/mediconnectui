/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import {
  HELP_ARTICLES,
  SUPPORT_CATEGORIES,
} from '../../../shared/services/hospitalSupportContentService';
import HelpArticleCard from './HelpArticleCard';
import HelpEmptyState from './HelpEmptyState';

const KnowledgeBase = ({
  selectedCategory = 'All',
  onSelectCategory,
  onReadArticle,
}) => {
  const articles = useMemo(() => {
    if (selectedCategory === 'All') return HELP_ARTICLES;
    return HELP_ARTICLES.filter((a) => a.category === selectedCategory);
  }, [selectedCategory]);

  return (
    <section id="kb-section" className="hp-sup-section" aria-label="Knowledge base articles">
      <div className="hp-sup-section-head">
        <div>
          <h2>Knowledge Base &amp; Operational Guides</h2>
          <p>Step-by-step documentation authored specifically for MediConnect Hospital workflows.</p>
        </div>

        <div className="hp-sup-pill-tabs" role="tablist" aria-label="Filter articles by category">
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'All'}
            className={`hp-sup-pill-tab ${selectedCategory === 'All' ? 'is-active' : ''}`}
            onClick={() => onSelectCategory('All')}
          >
            All ({HELP_ARTICLES.length})
          </button>
          {SUPPORT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat.id}
              className={`hp-sup-pill-tab ${selectedCategory === cat.id ? 'is-active' : ''}`}
              onClick={() => onSelectCategory(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {articles.length === 0 ? (
        <HelpEmptyState
          variant="no-articles"
          action={{
            label: 'Show All Articles',
            icon: 'apps',
            onClick: () => onSelectCategory('All'),
          }}
        />
      ) : (
        <div className="hp-sup-articles-grid">
          {articles.map((art) => (
            <HelpArticleCard key={art.id} article={art} onReadArticle={onReadArticle} />
          ))}
        </div>
      )}
    </section>
  );
};

export default KnowledgeBase;
