/* eslint-disable react/prop-types */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  SETTINGS_CATEGORIES,
  SETTINGS_SEARCH_INDEX,
} from '../../../shared/services/hospitalSettingsService';

const SettingsSearch = ({ onJumpToCategory }) => {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const catMap = Object.fromEntries(SETTINGS_CATEGORIES.map((c) => [c.id, c]));
    return SETTINGS_SEARCH_INDEX.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q) ||
        (catMap[item.category]?.label || '').toLowerCase().includes(q)
    ).map((item) => ({
      ...item,
      categoryLabel: catMap[item.category]?.label || item.category,
      categoryIcon: catMap[item.category]?.icon || 'tune',
    }));
  }, [query]);

  return (
    <div ref={wrapRef} className="hp-set-search-wrap">
      <div className="hp-search-box hp-set-search-box">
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
          placeholder="Search settings (e.g. Time Zone, Password, Patient ID)..."
          aria-label="Search hospital settings"
        />
        {query && (
          <button
            type="button"
            className="hp-set-search-clear"
            aria-label="Clear search"
            onClick={() => setQuery('')}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        )}
      </div>

      {open && query.trim() && (
        <div className="hp-set-search-popover" role="listbox">
          {matches.length === 0 ? (
            <div className="hp-set-search-empty">
              <span className="material-symbols-outlined">search_off</span>
              <div>
                <strong>No settings matched &ldquo;{query.trim()}&rdquo;</strong>
                <small>Try Time Zone, Notifications, Doctor ID, Permissions, or Backup.</small>
              </div>
            </div>
          ) : (
            matches.map((item) => (
              <button
                key={item.id}
                type="button"
                className="hp-set-search-hit"
                onClick={() => {
                  onJumpToCategory(item.category);
                  setOpen(false);
                  setQuery('');
                }}
              >
                <span className="material-symbols-outlined">{item.categoryIcon}</span>
                <div>
                  <strong>{item.label}</strong>
                  <small>In {item.categoryLabel}</small>
                </div>
                <span className="material-symbols-outlined hp-set-hit-arrow">arrow_forward</span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default SettingsSearch;
