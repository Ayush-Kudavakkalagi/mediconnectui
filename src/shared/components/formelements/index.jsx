/* eslint-disable react/prop-types */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './formelements.css';

export const FormInput = ({
  label,
  id,
  icon,
  error,
  className = '',
  ...rest
}) => (
  <div className={`hp-form-group ${className}`.trim()}>
    {label && (
      <label className="hp-form-label" htmlFor={id}>
        {label}
      </label>
    )}
    <div className="hp-input-shell">
      {icon && (
        <span className="material-symbols-outlined hp-input-leading" aria-hidden="true">
          {icon}
        </span>
      )}
      <input
        id={id}
        className={`hp-control ${icon ? 'has-icon' : ''}`.trim()}
        {...rest}
      />
    </div>
    {error && <p className="hp-form-error">{error}</p>}
  </div>
);

export const FormTextarea = ({
  label,
  id,
  error,
  className = '',
  ...rest
}) => (
  <div className={`hp-form-group ${className}`.trim()}>
    {label && (
      <label className="hp-form-label" htmlFor={id}>
        {label}
      </label>
    )}
    <textarea id={id} className="hp-control hp-textarea" {...rest} />
    {error && <p className="hp-form-error">{error}</p>}
  </div>
);

export const FormSelect = ({
  label,
  id,
  name,
  icon,
  options = [],
  value = '',
  onChange,
  placeholder,
  disabled = false,
  className = '',
  error,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  const normalizedOptions = useMemo(() => {
    const list = options.map((opt) =>
      typeof opt === 'string'
        ? { value: opt, label: opt }
        : { value: opt.value, label: opt.label }
    );
    if (placeholder !== undefined) {
      return [{ value: '', label: placeholder }, ...list];
    }
    return list;
  }, [options, placeholder]);

  const selectedOption = normalizedOptions.find(
    (opt) => String(opt.value) === String(value ?? '')
  );
  const displayLabel =
    selectedOption?.label || placeholder || normalizedOptions[0]?.label || 'Select';

  const updateMenuPosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const estimatedHeight = Math.min(340, normalizedOptions.length * 44 + 16);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < estimatedHeight && rect.top > estimatedHeight;

    setMenuStyle({
      position: 'fixed',
      left: rect.left,
      width: Math.max(rect.width, 190),
      top: openUpward ? Math.max(8, rect.top - estimatedHeight - 6) : rect.bottom + 6,
      maxHeight: Math.min(340, openUpward ? rect.top - 14 : spaceBelow - 14),
    });
  }, [normalizedOptions.length]);

  useEffect(() => {
    if (!isOpen) return undefined;
    updateMenuPosition();

    const handleClickOutside = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleScrollOrResize = () => updateMenuPosition();

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen, updateMenuPosition]);

  const handleSelectOption = (nextVal) => {
    setIsOpen(false);
    if (onChange) {
      onChange({
        target: {
          name: name || id || '',
          id: id || '',
          value: nextVal,
        },
      });
    }
  };

  return (
    <div className={`hp-form-group ${className}`.trim()}>
      {label && (
        <label className="hp-form-label" htmlFor={id}>
          {label}
        </label>
      )}

      <div className="hp-input-shell">
        {icon && (
          <span className="material-symbols-outlined hp-input-leading" aria-hidden="true">
            {icon}
          </span>
        )}

        <button
          ref={triggerRef}
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`hp-control hp-select-trigger ${icon ? 'has-icon' : ''} ${
            isOpen ? 'is-open' : ''
          }`.trim()}
          onClick={() => !disabled && setIsOpen((prev) => !prev)}
        >
          <span
            className={`hp-select-value ${
              !value && placeholder ? 'is-placeholder' : ''
            }`.trim()}
          >
            {displayLabel}
          </span>
          <span
            className={`material-symbols-outlined hp-select-chevron ${
              isOpen ? 'is-rotated' : ''
            }`.trim()}
            aria-hidden="true"
          >
            expand_more
          </span>
        </button>
      </div>

      {isOpen &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            className="hp-glass-select-menu"
            style={menuStyle}
          >
            {normalizedOptions.map((opt) => {
              const isSelected = String(opt.value) === String(value ?? '');
              return (
                <button
                  key={`${opt.value}-${opt.label}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`hp-glass-select-option ${
                    isSelected ? 'is-selected' : ''
                  }`.trim()}
                  onClick={() => handleSelectOption(opt.value)}
                >
                  <span>{opt.label}</span>
                  {isSelected && (
                    <span className="material-symbols-outlined hp-select-check">
                      check
                    </span>
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}

      {error && <p className="hp-form-error">{error}</p>}
    </div>
  );
};

export const FormDatePicker = (props) => <FormInput type="date" {...props} />;

export const FileUpload = ({
  label,
  id,
  accept,
  fileName,
  hint = 'PNG, JPG or PDF',
  onFileSelect,
}) => (
  <div className="hp-form-group">
    {label && <span className="hp-form-label">{label}</span>}
    <label className="hp-file-drop" htmlFor={id}>
      <span className="hp-file-drop-info">
        <span className="material-symbols-outlined">cloud_upload</span>
        <span>
          <span className="hp-file-drop-name">
            {fileName || 'Choose a file to upload'}
          </span>
          <span className="hp-file-drop-hint"> · {hint}</span>
        </span>
      </span>
      <span className="hp-badge hp-badge-blue">Browse</span>
      <input
        id={id}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file && onFileSelect) {
            onFileSelect(file);
          }
        }}
      />
    </label>
  </div>
);

export const SearchInput = ({
  value,
  onChange,
  placeholder = 'Search...',
  className = '',
}) => (
  <div className={`hp-search-box ${className}`.trim()}>
    <span className="material-symbols-outlined" aria-hidden="true">
      search
    </span>
    <input
      type="search"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      aria-label={placeholder}
    />
  </div>
);
