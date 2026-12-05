/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard } from '../../../shared/components/ui-elements';
import { TableScrollShell } from '../../../shared/components/tables';
import { Pagination } from '../../../shared/components/navigation';
import { FormSelect, SearchInput } from '../../../shared/components/formelements';
import ReportEmptyState from './ReportEmptyState';

const PAGE_SIZE_OPTIONS = [
  { value: '6', label: '6 / page' },
  { value: '10', label: '10 / page' },
  { value: '20', label: '20 / page' },
];

const ReportTable = ({
  columns = [],
  rows = [],
  defaultSortKey = '',
  defaultSortDir = 'desc',
  searchPlaceholder = 'Filter table records...',
  emptyVariant = 'no-results',
  searchable = true,
  pageSizeDefault = 6,
  onRowClick,
}) => {
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState({
    key: defaultSortKey || columns[0]?.key || '',
    direction: defaultSortDir,
  });
  const [pageSize, setPageSize] = useState(pageSizeDefault);
  const [currentPage, setCurrentPage] = useState(1);

  const toggleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
    setCurrentPage(1);
  };

  const processed = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = !q
      ? rows
      : rows.filter((row) =>
          columns.some((col) =>
            String(row[col.key] ?? '')
              .toLowerCase()
              .includes(q)
          )
        );

    const copy = [...filtered];
    if (sortConfig.key) {
      copy.sort((a, b) => {
        const rawA = a[sortConfig.key];
        const rawB = b[sortConfig.key];
        const numA = typeof rawA === 'number' ? rawA : Number.NaN;
        const numB = typeof rawB === 'number' ? rawB : Number.NaN;
        let cmp = 0;
        if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
          cmp = numA - numB;
        } else {
          cmp = String(rawA ?? '').localeCompare(String(rawB ?? ''));
        }
        return sortConfig.direction === 'asc' ? cmp : -cmp;
      });
    }
    return copy;
  }, [rows, columns, search, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(processed.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pageItems = processed.slice(startIndex, startIndex + pageSize);

  const sortArrow = (key) => {
    if (sortConfig.key !== key) return 'unfold_more';
    return sortConfig.direction === 'asc' ? 'arrow_upward' : 'arrow_downward';
  };

  return (
    <div className="hp-rep-table-wrap">
      {searchable && (
        <div className="hp-rep-table-toolbar">
          <div className="hp-rep-table-search">
            <SearchInput
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={searchPlaceholder}
            />
          </div>
          <span className="hp-rep-table-count">
            {processed.length} {processed.length === 1 ? 'record' : 'records'}
          </span>
        </div>
      )}

      {processed.length === 0 ? (
        <ReportEmptyState variant={emptyVariant} compact />
      ) : (
        <>
          <div className="hp-rep-desktop-table">
            <TableScrollShell
              metaLeft={
                <span>
                  Showing <strong>{pageItems.length}</strong> of{' '}
                  <strong>{processed.length}</strong> rows
                </span>
              }
              metaRight={
                <div className="hp-rep-page-size">
                  <span>Rows per page</span>
                  <FormSelect
                    value={String(pageSize)}
                    options={PAGE_SIZE_OPTIONS}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                  />
                </div>
              }
            >
              <table className="hp-table hp-rep-table">
                <thead>
                  <tr>
                    {columns.map((col) => (
                      <th key={col.key}>
                        {col.sortable !== false ? (
                          <button
                            type="button"
                            className="hp-sort-btn"
                            onClick={() => toggleSort(col.key)}
                          >
                            {col.label}
                            <span className="material-symbols-outlined">
                              {sortArrow(col.key)}
                            </span>
                          </button>
                        ) : (
                          col.label
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {pageItems.map((row, idx) => (
                    <tr
                      key={row.id || row.doctorId || row.vacancyId || idx}
                      className={onRowClick ? 'is-clickable-row' : ''}
                      onClick={() => onRowClick && onRowClick(row)}
                    >
                      {columns.map((col) => (
                        <td key={col.key}>
                          {col.render ? col.render(row) : row[col.key] ?? '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableScrollShell>
          </div>

          {/* Mobile Responsive Card View */}
          <div className="hp-rep-mobile-cards">
            {pageItems.map((row, idx) => (
              <GlassCard
                key={row.id || row.doctorId || row.vacancyId || idx}
                className="hp-rep-mobile-card"
              >
                {columns.map((col) => (
                  <div key={col.key} className="hp-rep-mobile-kv">
                    <span>{col.label}</span>
                    <strong>{col.render ? col.render(row) : row[col.key] ?? '—'}</strong>
                  </div>
                ))}
              </GlassCard>
            ))}
          </div>

          {totalPages > 1 && (
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={processed.length}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}
    </div>
  );
};

export default ReportTable;
