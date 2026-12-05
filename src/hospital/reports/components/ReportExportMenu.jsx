/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../../shared/components/ui-elements';

const ReportExportMenu = ({
  label = 'Export Data',
  size = 'md',
  variant = 'glass',
  disabled = false,
  onExportFormat,
}) => {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const wrapRef = useRef(null);
  const menuRef = useRef(null);

  const updatePos = () => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = 216;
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
    if (!open) return undefined;
    updatePos();
    const outside = (e) => {
      if (wrapRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const esc = (e) => {
      if (e.key === 'Escape') setOpen(false);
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
  }, [open]);

  return (
    <span ref={wrapRef} className="hp-rep-export-trigger">
      <Button
        type="button"
        variant={variant}
        size={size}
        icon="download"
        trailingIcon="expand_more"
        disabled={disabled}
        onClick={() => !disabled && setOpen((p) => !p)}
      >
        {label}
      </Button>

      {open &&
        menuStyle &&
        createPortal(
          <div ref={menuRef} role="menu" className="hp-rep-portal-menu" style={menuStyle}>
            <button
              type="button"
              role="menuitem"
              className="hp-rep-portal-item"
              onClick={() => {
                setOpen(false);
                onExportFormat('pdf');
              }}
            >
              <span className="material-symbols-outlined">picture_as_pdf</span>
              <span>Export PDF (.pdf)</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="hp-rep-portal-item"
              onClick={() => {
                setOpen(false);
                onExportFormat('csv');
              }}
            >
              <span className="material-symbols-outlined">csv</span>
              <span>Export CSV (.csv)</span>
            </button>

            <button
              type="button"
              role="menuitem"
              className="hp-rep-portal-item"
              onClick={() => {
                setOpen(false);
                onExportFormat('excel');
              }}
            >
              <span className="material-symbols-outlined">table_view</span>
              <span>Export Excel (.xls)</span>
            </button>
          </div>,
          document.body
        )}
    </span>
  );
};

export default ReportExportMenu;
