/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../../shared/components/ui-elements';
import SettingsSearch from './SettingsSearch';

const SettingsHeader = ({
  isDirty = false,
  changedCount = 0,
  isSaving = false,
  onSaveChanges,
  onResetChanges,
  onDiscardChanges,
  onExportSettingsJson,
  onJumpToCategory,
}) => {
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const btnRef = useRef(null);
  const menuRef = useRef(null);

  const updatePos = () => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const width = 224;
    const estH = 150;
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
    <div className="hp-page-header hp-set-header">
      <div className="hp-set-header-copy">
        <div className="hp-set-title-row">
          <h1 className="hp-page-title">Settings &amp; Configuration</h1>
          <span className={`hp-set-save-status ${isDirty ? 'is-dirty' : 'is-clean'}`}>
            <span className="hp-set-status-dot" aria-hidden="true" />
            {isDirty
              ? `Unsaved changes (${changedCount})`
              : 'All changes saved'}
          </span>
        </div>
        <p className="hp-page-subtitle">
          Manage your hospital preferences, account security, users, and application configuration in one place.
        </p>
      </div>

      <div className="hp-set-header-controls">
        <SettingsSearch onJumpToCategory={onJumpToCategory} />

        <div className="hp-set-header-actions">
          <Button
            type="button"
            variant="glass"
            icon="restart_alt"
            disabled={isSaving}
            onClick={onResetChanges}
          >
            Reset
          </Button>

          <Button
            type="button"
            variant="primary"
            icon="save"
            disabled={!isDirty || isSaving}
            onClick={onSaveChanges}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </Button>

          <button
            ref={btnRef}
            type="button"
            className={`hp-set-more-btn ${moreOpen ? 'is-open' : ''}`}
            aria-label="More settings actions"
            aria-haspopup="menu"
            aria-expanded={moreOpen}
            onClick={() => setMoreOpen((p) => !p)}
          >
            <span className="material-symbols-outlined">more_vert</span>
          </button>

          {moreOpen &&
            menuStyle &&
            createPortal(
              <div ref={menuRef} role="menu" className="hp-set-portal-menu" style={menuStyle}>
                <button
                  type="button"
                  role="menuitem"
                  className="hp-set-portal-item"
                  disabled={!isDirty}
                  onClick={() => {
                    setMoreOpen(false);
                    onDiscardChanges();
                  }}
                >
                  <span className="material-symbols-outlined">undo</span>
                  <span>Discard Unsaved Edits</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="hp-set-portal-item"
                  onClick={() => {
                    setMoreOpen(false);
                    onExportSettingsJson();
                  }}
                >
                  <span className="material-symbols-outlined">download</span>
                  <span>Export Config JSON</span>
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="hp-set-portal-item"
                  onClick={() => {
                    setMoreOpen(false);
                    onJumpToCategory('security');
                  }}
                >
                  <span className="material-symbols-outlined">shield_lock</span>
                  <span>Security &amp; Privacy</span>
                </button>
              </div>,
              document.body
            )}
        </div>
      </div>
    </div>
  );
};

export default SettingsHeader;
