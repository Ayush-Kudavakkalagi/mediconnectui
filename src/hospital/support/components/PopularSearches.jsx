/* eslint-disable react/prop-types */
import { POPULAR_SEARCHES } from '../../../shared/services/hospitalSupportContentService';

const PopularSearches = ({ onSelectSuggestion }) => (
  <div className="hp-sup-popular-wrap">
    <span className="hp-sup-popular-lbl">Popular Topics:</span>
    <div className="hp-sup-popular-chips">
      {POPULAR_SEARCHES.map((topic) => (
        <button
          key={topic}
          type="button"
          className="hp-sup-popular-chip"
          onClick={() => onSelectSuggestion(topic)}
        >
          <span className="material-symbols-outlined">trending_up</span>
          <span>{topic}</span>
        </button>
      ))}
    </div>
  </div>
);

export default PopularSearches;
