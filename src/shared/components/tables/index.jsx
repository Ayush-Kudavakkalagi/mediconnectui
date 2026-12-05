/* eslint-disable react/prop-types */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pagination } from '../navigation';
import { EmptyState } from '../feedback';
import './tables.css';

export const TableScrollShell = ({
  children,
  className = '',
  scrollStep = 280,
  metaLeft = null,
  metaRight = null,
}) => {
  const scrollRef = useRef(null);
  const [scrollState, setScrollState] = useState({
    hasOverflow: false,
    canLeft: false,
    canRight: false,
  });

  const syncScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const hasOverflow = maxScroll > 4;
    const canLeft = el.scrollLeft > 4;
    const canRight = el.scrollLeft < maxScroll - 4;
    setScrollState((prev) =>
      prev.hasOverflow === hasOverflow &&
      prev.canLeft === canLeft &&
      prev.canRight === canRight
        ? prev
        : { hasOverflow, canLeft, canRight }
    );
  }, []);

  useEffect(() => {
    syncScrollState();
    const el = scrollRef.current;
    if (!el) return undefined;

    const handleResize = () => syncScrollState();
    window.addEventListener('resize', handleResize);

    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => syncScrollState());
      observer.observe(el);
      if (el.firstElementChild) {
        observer.observe(el.firstElementChild);
      }
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      if (observer) observer.disconnect();
    };
  }, [syncScrollState, children]);

  const handleSlide = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * scrollStep, behavior: 'smooth' });
  };

  const showMetaBar = Boolean(metaLeft || metaRight || scrollState.hasOverflow);

  return (
    <div className={`hp-table-scroll-wrap ${className}`.trim()}>
      {showMetaBar && (
        <div className="hp-table-meta-bar">
          <div className="hp-table-meta-left">{metaLeft}</div>
          <div className="hp-table-meta-right">
            {scrollState.hasOverflow && (
              <div
                className="hp-table-slide-group"
                role="group"
                aria-label="Slide table columns horizontally"
              >
                <button
                  type="button"
                  className="hp-table-slide-arrow"
                  aria-label="Slide table left"
                  disabled={!scrollState.canLeft}
                  onClick={() => handleSlide(-1)}
                >
                  <span className="material-symbols-outlined">chevron_left</span>
                </button>
                <button
                  type="button"
                  className="hp-table-slide-arrow"
                  aria-label="Slide table right"
                  disabled={!scrollState.canRight}
                  onClick={() => handleSlide(1)}
                >
                  <span className="material-symbols-outlined">chevron_right</span>
                </button>
              </div>
            )}
            {metaRight}
          </div>
        </div>
      )}

      <div
        ref={scrollRef}
        className="hp-table-scroll"
        onScroll={syncScrollState}
      >
        {children}
      </div>
    </div>
  );
};

export const DataTable = ({
  columns = [],
  data = [],
  pageSize = 6,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your filters or adding a new entry.',
  emptyIcon = 'inbox',
}) => {
  const [sortConfig, setSortConfig] = useState({ key: '', direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;
    return [...data].sort((a, b) => {
      const aVal = String(a[sortConfig.key] ?? '').toLowerCase();
      const bVal = String(b[sortConfig.key] ?? '').toLowerCase();
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [data, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = sortedData.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const toggleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
  };

  if (data.length === 0) {
    return (
      <EmptyState
        icon={emptyIcon}
        title={emptyTitle}
        description={emptyDescription}
      />
    );
  }

  return (
    <div>
      <TableScrollShell
        metaLeft={
          <span>
            Showing <strong>{paginatedRows.length}</strong> of{' '}
            <strong>{sortedData.length}</strong> records
          </span>
        }
      >
        <table className="hp-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={col.sortable ? 'is-sortable' : ''}
                  onClick={col.sortable ? () => toggleSort(col.key) : undefined}
                >
                  <span className="hp-th-inner">
                    <span>{col.label}</span>
                    {col.sortable && (
                      <span className="material-symbols-outlined">
                        {sortConfig.key === col.key
                          ? sortConfig.direction === 'asc'
                            ? 'arrow_upward'
                            : 'arrow_downward'
                          : 'unfold_more'}
                      </span>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedRows.map((row, rowIndex) => (
              <tr key={row.id || row._id || rowIndex}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </TableScrollShell>

      <Pagination
        currentPage={safePage}
        totalPages={totalPages}
        totalItems={sortedData.length}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};
