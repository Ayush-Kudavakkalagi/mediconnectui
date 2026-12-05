/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../../shared/components/ui-elements';

const VacanciesHeader = ({
  totalVacancies = 0,
  totalApplications = 0,
  onCreateVacancy,
  onExportApplications,
  onExportVacancies,
  onRefreshSync,
  onOpenAllApplicants,
  isLoading = false,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const updateMenuPos = () => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = 228;
    const estHeight = 160;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estHeight && rect.top > estHeight;
    setMenuStyle({
      position: 'fixed',
      top: openUp ? Math.max(8, rect.top - estHeight - 6) : rect.bottom + 6,
      left: Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)),
      width: menuWidth,
    });
  };

  useEffect(() => {
    if (!moreOpen) return undefined;
    updateMenuPos();
    const handleOutside = (e) => {
      if (btnRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) {
        return;
      }
      setMoreOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    const handleReposition = () => updateMenuPos();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [moreOpen]);

  return (
    <div className="hp-page-header hp-vac-header">
      <div>
        <div className="hp-vac-title-row">
          <h1 className="hp-page-title">Vacancies &amp; Recruitment</h1>
          <span className="hp-vac-header-chip">
            <span className="material-symbols-outlined" aria-hidden="true">
              work_history
            </span>
            {totalVacancies} Roles · {totalApplications} Applicants
          </span>
        </div>
        <p className="hp-page-subtitle">
          Manage hospital job openings, discover qualified candidates, and streamline your recruitment process.
        </p>
      </div>

      <div className="hp-vac-header-actions">
        <Button
          type="button"
          variant="glass"
          icon="download"
          onClick={onExportApplications}
        >
          Export Applications
        </Button>

        <Button
          type="button"
          variant="primary"
          icon="add_circle"
          onClick={onCreateVacancy}
        >
          Create Vacancy
        </Button>

        <button
          ref={btnRef}
          type="button"
          className={`hp-vac-more-trigger ${moreOpen ? 'is-open' : ''}`}
          aria-haspopup="menu"
          aria-expanded={moreOpen}
          aria-label="More recruitment actions"
          onClick={() => setMoreOpen((prev) => !prev)}
        >
          <span className="material-symbols-outlined">more_vert</span>
        </button>

        {moreOpen &&
          menuStyle &&
          createPortal(
            <div
              ref={menuRef}
              role="menu"
              className="hp-vac-portal-menu"
              style={menuStyle}
            >
              <button
                type="button"
                role="menuitem"
                className="hp-vac-portal-item"
                onClick={() => {
                  setMoreOpen(false);
                  onOpenAllApplicants();
                }}
              >
                <span className="material-symbols-outlined">group</span>
                <span>Browse All Candidates</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="hp-vac-portal-item"
                onClick={() => {
                  setMoreOpen(false);
                  onExportVacancies();
                }}
              >
                <span className="material-symbols-outlined">table_view</span>
                <span>Export Vacancies CSV</span>
              </button>
              <button
                type="button"
                role="menuitem"
                className="hp-vac-portal-item"
                disabled={isLoading}
                onClick={() => {
                  setMoreOpen(false);
                  onRefreshSync();
                }}
              >
                <span className="material-symbols-outlined">sync</span>
                <span>{isLoading ? 'Refreshing...' : 'Sync Server Vacancies'}</span>
              </button>
            </div>,
            document.body
          )}
      </div>
    </div>
  );
};

export default VacanciesHeader;
