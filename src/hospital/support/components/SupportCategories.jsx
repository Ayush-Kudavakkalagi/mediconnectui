/* eslint-disable react/prop-types */
import {
  HELP_ARTICLES,
  SUPPORT_CATEGORIES,
} from '../../../shared/services/hospitalSupportContentService';
import SupportCategoryCard from './SupportCategoryCard';

const SupportCategories = ({ selectedCategory = 'All', onSelectCategory }) => (
  <section className="hp-sup-section" aria-label="Quick support categories">
    <div className="hp-sup-section-head">
      <div>
        <h2>Explore by Module &amp; Category</h2>
        <p>Select a hospital portal category to filter matching articles and troubleshooting steps.</p>
      </div>
      {selectedCategory !== 'All' && (
        <button
          type="button"
          className="hp-sup-reset-link"
          onClick={() => onSelectCategory('All')}
        >
          Show All Categories
        </button>
      )}
    </div>

    <div className="hp-sup-cat-grid">
      {SUPPORT_CATEGORIES.map((cat) => {
        const count = HELP_ARTICLES.filter((a) => a.category === cat.id).length;
        return (
          <SupportCategoryCard
            key={cat.id}
            category={cat}
            articleCount={count}
            isSelected={selectedCategory === cat.id}
            onViewArticles={(catId) => onSelectCategory(catId)}
          />
        );
      })}
    </div>
  </section>
);

export default SupportCategories;
