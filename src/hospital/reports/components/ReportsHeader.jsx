/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../../shared/components/ui-elements';
import ReportExportMenu from './ReportExportMenu';

const ReportsHeader = ({
  dateRangeLabel = 'Last 30 Days',
  onOpenGenerateModal,
  onExportFormat,
  onJumpToLibrary,
  onResetFilters,
  onOpenGeneratedHistory,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const updatePos = () => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const width = 225;
    const estH = 152;
    const openUp = window.innerHeight - rect.bottom < estH && rect.top > estH;
    setMenuStyle({
      position: 'fixed',
      top: openUp ? Math.max(8, rect.top - estH - 6) : rect.bottom + 6,
      left: Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8)),
      width,
    });
  };

  useEffect(() => {
    if (!moreOpen) return undefined;
    updatePos();
    const outside = (e) => {
      if (btnRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      setMoreOpen(false);
    };
    const esc = (e) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    document.addEventListener('mousedown', outside);
    document.addEventListener('keydown', esc);
    window.addEventListener('scroll', updatePos, true);
    window.addEventListener('resize', updatePos);
    return () => {
      document.removeEventListener('mousedown', outside);
      document.removeEventListener('keydown', esc);
      window.removeEventListener('scroll', updatePos, true);
      window.removeEventListener('resize', updatePos);
    };
  }, [moreOpen]);

  return (
    <div className="hp-page-header hp-rep-header">
      <div>
        <div className="hp-rep-title-row">
          <h1 className="hp-page-title">Reports &amp; Analytics</h1>
          <span className="hp-rep-period-chip">
            <span className="material-symbols-outlined" aria-hidden="true">
              date_range
            </span>
            Period: {dateRangeLabel}
          </span>
        </div>
        <p className="hp-page-subtitle">
          Explore hospital performance, monitor operational activities, and make informed decisions using real-time insights.
        </p>
      </div>

      <div className="hp-rep-header-actions">
        <ReportExportMenu
          label="Export Data"
          variant="glass"
          onExportFormat={onExportFormat}
        />

        <Button
          type="button"
          variant="primary"
          icon="note_add"
          onClick={onOpenGenerateModal}
        >
          Generate Report
        </Button>

        <button
          ref={btnRef}
          type="button"
          className={`hp-rep-more-btn ${moreOpen ? 'is-open' : ''}`}
          aria-label="More report actions"
          aria-haspopup="menu"
          aria-expanded={moreOpen}
          onClick={() => setMoreOpen((p) => !p)}
        >
          <span className="material-symbols-outlined">more_vert</span>
        </button>

        {moreOpen &&
          menuStyle &&
          createPortal(
            <div ref={menuRef} role="menu" className="hp-rep-portal-menu" style={menuStyle}>
              <button
                type="button"
                role="menuitem"
                className="hp-rep-portal-item"
                onClick={() => {
                  setMoreOpen(false);
                  onJumpToLibrary();
                }}
              >
                <span className="material-symbols-outlined">library_books</span>
                <span>Browse Report Library</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="hp-rep-portal-item"
                onClick={() => {
                  setMoreOpen(false);
                  onOpenGeneratedHistory();
                }}
              >
                <span className="material-symbols-outlined">history</span>
                <span>Generated Reports Log</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="hp-rep-portal-item"
                onClick={() => {
                  setMoreOpen(false);
                  onResetFilters();
                }}
              >
                <span className="material-symbols-outlined">restart_alt</span>
                <span>Reset Active Filters</span>
              </button>
            </div>,
            document.body
          )}
      </div>
    </div>
  );
};

export default ReportsHeader;
