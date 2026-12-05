/* eslint-disable react/prop-types */
import { useRef, useState } from 'react';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { Modal } from '../../../shared/components/modals';
import { deriveVerificationStatus } from '../../../shared/services/hospitalProfileService';
import HospitalLogoUpload from './HospitalLogoUpload';
import ProfileCompletion from './ProfileCompletion';

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
];
const MAX_COVER_SIZE_BYTES = 5 * 1024 * 1024;

const HospitalCoverImage = ({
  profile,
  onUpdateBranding,
  onNotify,
}) => {
  const fileInputRef = useRef(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [cropOpen, setCropOpen] = useState(false);
  const [draftPosition, setDraftPosition] = useState(
    profile.coverPosition || { x: 50, y: 50, zoom: 1 }
  );

  const verification = deriveVerificationStatus(profile);
  const pos = profile.coverPosition || { x: 50, y: 50, zoom: 1 };

  const handleCoverSelect = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())) {
      onNotify?.('Cover image must be JPG, JPEG, PNG, or WebP.', 'error');
      return;
    }
    if (file.size > MAX_COVER_SIZE_BYTES) {
      onNotify?.('Cover image must be smaller than 5 MB.', 'error');
      return;
    }

    setIsUploading(true);
    setUploadProgress(25);

    const reader = new FileReader();
    reader.onload = () => {
      setUploadProgress(75);
      setTimeout(() => {
        onUpdateBranding({
          coverImage: String(reader.result || ''),
          coverPosition: { x: 50, y: 50, zoom: 1 },
        });
        setUploadProgress(100);
        setTimeout(() => {
          setIsUploading(false);
          setUploadProgress(0);
        }, 280);
        onNotify?.('Cover image updated. Remember to save your changes.', 'info');
      }, 220);
    };
    reader.readAsDataURL(file);
  };

  const openCropModal = () => {
    setDraftPosition(profile.coverPosition || { x: 50, y: 50, zoom: 1 });
    setCropOpen(true);
  };

  const handleSaveCrop = () => {
    onUpdateBranding({ coverPosition: draftPosition });
    setCropOpen(false);
    onNotify?.('Cover framing updated.', 'info');
  };

  return (
    <section className="hp-branding-grid">
      {/* Left Large Cover Card */}
      <div className="hp-cover-card">
        {profile.coverImage ? (
          <img
            src={profile.coverImage}
            alt={`${profile.name} cover`}
            className="hp-cover-img"
            style={{
              objectPosition: `${pos.x}% ${pos.y}%`,
              transform: `scale(${pos.zoom})`,
            }}
          />
        ) : (
          <div className="hp-cover-placeholder" />
        )}
        <div className="hp-cover-scrim" aria-hidden="true" />

        {/* Top-right Cover Controls */}
        <div className="hp-cover-actions">
          <button
            type="button"
            className="hp-cover-pill-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <span className="material-symbols-outlined">photo_camera</span>
            <span>{profile.coverImage ? 'Change Cover' : 'Upload Cover Image'}</span>
          </button>

          {profile.coverImage && (
            <>
              <button
                type="button"
                className="hp-cover-pill-btn"
                title="Crop & Reposition Cover"
                onClick={openCropModal}
              >
                <span className="material-symbols-outlined">crop</span>
                <span>Reposition</span>
              </button>
              <button
                type="button"
                className="hp-cover-pill-btn is-danger"
                title="Remove Cover Image"
                onClick={() => {
                  onUpdateBranding({ coverImage: '' });
                  onNotify?.('Cover image removed.', 'info');
                }}
              >
                <span className="material-symbols-outlined">delete</span>
              </button>
            </>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept=".jpg,.jpeg,.png,.webp"
          style={{ display: 'none' }}
          onChange={handleCoverSelect}
        />

        {isUploading && (
          <div className="hp-cover-upload-bar">
            <div style={{ width: `${uploadProgress}%` }} />
          </div>
        )}

        {/* Bottom Identity + Overlapping Square Logo */}
        <div className="hp-cover-bottom">
          <HospitalLogoUpload
            logo={profile.logo}
            hospitalName={profile.name}
            onChangeLogo={(logoData) => {
              onUpdateBranding({ logo: logoData });
              onNotify?.('Hospital logo updated.', 'info');
            }}
            onRemoveLogo={() => {
              onUpdateBranding({ logo: '' });
              onNotify?.('Hospital logo removed.', 'info');
            }}
            onError={(msg) => onNotify?.(msg, 'error')}
          />

          <div className="hp-cover-identity">
            <div className="hp-cover-title-row">
              <h2>{profile.name || 'MediConnect Hospital'}</h2>
              <Badge tone={verification.tone} icon={verification.icon}>
                {verification.label}
              </Badge>
            </div>

            <div className="hp-cover-chips">
              <span>{profile.registrationId || 'ID Pending'}</span>
              <span>{profile.hospitalType || 'Multi-Specialty'}</span>
              <span>{profile.ownershipType || 'Private'}</span>
            </div>

            <div className="hp-cover-meta">
              <span>
                <span className="material-symbols-outlined">location_on</span>
                {[profile.city, profile.state, profile.country]
                  .filter(Boolean)
                  .join(', ')}
              </span>
              {profile.website && (
                <span>
                  <span className="material-symbols-outlined">language</span>
                  {profile.website.replace(/^https?:\/\//, '')}
                </span>
              )}
              {profile.yearEstablished && (
                <span>
                  <span className="material-symbols-outlined">calendar_month</span>
                  Est. {profile.yearEstablished}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Quick Info & Highlights Glass Cards */}
      <div className="hp-branding-side">
        <GlassCard className="hp-quick-info-card">
          <h3>Quick Info</h3>
          <div className="hp-quick-info-list">
            <div>
              <span>
                <span className="material-symbols-outlined">apartment</span>
                Hospital Type
              </span>
              <strong>{profile.hospitalType || '—'}</strong>
            </div>
            <div>
              <span>
                <span className="material-symbols-outlined">calendar_today</span>
                Established
              </span>
              <strong>{profile.yearEstablished || '—'}</strong>
            </div>
            <div>
              <span>
                <span className="material-symbols-outlined">bed</span>
                Total Beds
              </span>
              <strong>{profile.totalBeds || '—'}</strong>
            </div>
            <div>
              <span>
                <span className="material-symbols-outlined">stethoscope</span>
                Doctors
              </span>
              <strong>{profile.totalDoctors || '—'}</strong>
            </div>
            <div>
              <span>
                <span className="material-symbols-outlined">domain</span>
                Ownership
              </span>
              <strong>{profile.ownershipType || '—'}</strong>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="hp-quick-info-card hp-prof-ring-card">
          <ProfileCompletion profile={profile} />
        </GlassCard>
      </div>

      {/* Cover Crop / Reposition Modal */}
      <Modal
        isOpen={cropOpen}
        onClose={() => setCropOpen(false)}
        title="Reposition & Crop Cover Image"
        icon="crop"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="hp-crop-preview-box">
            {profile.coverImage && (
              <img
                src={profile.coverImage}
                alt="Cover preview"
                style={{
                  objectPosition: `${draftPosition.x}% ${draftPosition.y}%`,
                  transform: `scale(${draftPosition.zoom})`,
                }}
              />
            )}
          </div>

          <label className="hp-crop-slider-label">
            <span>Horizontal Position ({draftPosition.x}%)</span>
            <input
              type="range"
              min="0"
              max="100"
              value={draftPosition.x}
              onChange={(e) =>
                setDraftPosition((p) => ({ ...p, x: Number(e.target.value) }))
              }
            />
          </label>

          <label className="hp-crop-slider-label">
            <span>Vertical Position ({draftPosition.y}%)</span>
            <input
              type="range"
              min="0"
              max="100"
              value={draftPosition.y}
              onChange={(e) =>
                setDraftPosition((p) => ({ ...p, y: Number(e.target.value) }))
              }
            />
          </label>

          <label className="hp-crop-slider-label">
            <span>Zoom ({draftPosition.zoom.toFixed(2)}x)</span>
            <input
              type="range"
              min="1"
              max="1.6"
              step="0.05"
              value={draftPosition.zoom}
              onChange={(e) =>
                setDraftPosition((p) => ({ ...p, zoom: Number(e.target.value) }))
              }
            />
          </label>

          <div className="hp-modal-actions">
            <Button
              type="button"
              variant="glass"
              onClick={() => setDraftPosition({ x: 50, y: 50, zoom: 1 })}
            >
              Reset Framing
            </Button>
            <Button type="button" icon="check" onClick={handleSaveCrop}>
              Apply Framing
            </Button>
          </div>
        </div>
      </Modal>
    </section>
  );
};

export default HospitalCoverImage;
