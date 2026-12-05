/* eslint-disable react/prop-types */
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import { formatDate } from '../../../shared/utils/formatters';

const HelpArticleCard = ({ article, onReadArticle }) => (
  <GlassCard
    className="hp-sup-article-card"
    interactive
    onClick={() => onReadArticle(article)}
  >
    <div className="hp-sup-art-top">
      <Badge tone="blue">{article.category}</Badge>
      <span className="hp-sup-art-read">{article.readingTime}</span>
    </div>

    <div className="hp-sup-art-body">
      <h3>{article.title}</h3>
      <p>{article.summary}</p>
    </div>

    <div className="hp-sup-art-footer">
      <span className="hp-sup-art-updated">Updated {formatDate(article.updatedDate)}</span>
      <span className="hp-sup-art-cta">
        Read Article <span className="material-symbols-outlined">arrow_forward</span>
      </span>
    </div>
  </GlassCard>
);

export default HelpArticleCard;
