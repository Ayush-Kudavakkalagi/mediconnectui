/* eslint-disable react/prop-types */
import { GlassCard } from '../../../shared/components/ui-elements';

const SupportCategoryCard = ({
  category,
  articleCount = 0,
  isSelected = false,
  onViewArticles,
}) => (
  <GlassCard
    className={`hp-sup-cat-card ${isSelected ? 'is-selected' : ''}`}
    interactive
    onClick={() => onViewArticles(category.id)}
  >
    <div className="hp-sup-cat-top">
      <span className="hp-sup-cat-icon" aria-hidden="true">
        <span className="material-symbols-outlined">{category.icon}</span>
      </span>
      <span className="hp-sup-cat-count">
        {articleCount} {articleCount === 1 ? 'Article' : 'Articles'}
      </span>
    </div>

    <div className="hp-sup-cat-body">
      <h3>{category.label}</h3>
      <p>{category.description}</p>
    </div>

    <div className="hp-sup-cat-footer">
      <span>View Articles</span>
      <span className="material-symbols-outlined">arrow_forward</span>
    </div>
  </GlassCard>
);

export default SupportCategoryCard;
