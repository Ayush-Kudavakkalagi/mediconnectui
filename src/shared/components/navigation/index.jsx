/* eslint-disable react/prop-types */
import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import './navigation.css';

export const Breadcrumbs = ({ items = [] }) => (
  <nav className="hp-breadcrumbs" aria-label="Breadcrumb">
    {items.map((item, idx) => (
      <Fragment key={item.label}>
        {idx > 0 && (
          <span className="material-symbols-outlined" aria-hidden="true">
            chevron_right
          </span>
        )}
        {item.to ? (
          <Link to={item.to}>{item.label}</Link>
        ) : (
          <span>{item.label}</span>
        )}
      </Fragment>
    ))}
  </nav>
);

export const Tabs = ({ tabs = [], activeTab, onChange }) => (
  <div className="hp-tabs" role="tablist">
    {tabs.map((tab) => (
      <button
        key={tab.id}
        type="button"
        role="tab"
        aria-selected={activeTab === tab.id}
        className={`hp-tab-btn ${activeTab === tab.id ? 'is-active' : ''}`}
        onClick={() => onChange(tab.id)}
      >
        {tab.icon && <span className="material-symbols-outlined">{tab.icon}</span>}
        <span>{tab.label}</span>
      </button>
    ))}
  </div>
);

export const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="hp-pagination">
      <span>
        Page {currentPage} of {totalPages} ({totalItems} records)
      </span>
      <div className="hp-page-controls">
        <button
          type="button"
          className="hp-page-btn"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Prev
        </button>
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            className={`hp-page-btn ${currentPage === page ? 'is-active' : ''}`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        ))}
        <button
          type="button"
          className="hp-page-btn"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
};
