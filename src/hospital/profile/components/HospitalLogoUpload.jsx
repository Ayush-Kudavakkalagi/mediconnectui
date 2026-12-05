/* eslint-disable react/prop-types */
import { useRef } from 'react';
import { getInitials } from '../../../shared/utils/formatters';

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];
const MAX_LOGO_SIZE_BYTES = 2 * 1024 * 1024;

const HospitalLogoUpload = ({
  logo,
  hospitalName,
  onChangeLogo,
  onRemoveLogo,
  onError,
}) => {
  const inputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
      onError?.('Logo must be a JPG, JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size > MAX_LOGO_SIZE_BYTES) {
      onError?.('Logo file size must be under 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      onChangeLogo(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="hp-logo-box-wrap">
      <div className="hp-logo-square">
        {logo ? (
          <img src={logo} alt={`${hospitalName || 'Hospital'} logo`} />
        ) : (
          <span className="hp-logo-initials">
            {getInitials(hospitalName || 'MediConnect')}
          </span>
        )}

        <div className="hp-logo-overlay-actions">
          <button
            type="button"
            className="hp-logo-action-btn"
            title={logo ? 'Change Logo' : 'Upload Logo'}
            onClick={() => inputRef.current?.click()}
          >
            <span className="material-symbols-outlined">photo_camera</span>
          </button>
          {logo && (
            <button
              type="button"
              className="hp-logo-action-btn is-danger"
              title="Remove Logo"
              onClick={onRemoveLogo}
            >
              <span className="material-symbols-outlined">delete</span>
            </button>
          )}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
    </div>
  );
};

export default HospitalLogoUpload;
