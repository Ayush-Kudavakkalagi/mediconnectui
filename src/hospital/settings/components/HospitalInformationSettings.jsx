/* eslint-disable react/prop-types */
import { useRef } from 'react';
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormInput, FormSelect, FormTextarea } from '../../../shared/components/formelements';
import { HOSPITAL_TYPES } from '../../../shared/services/hospitalProfileService';

const HospitalInformationSettings = ({
  profileDraft = {},
  errors = {},
  onChange,
  onShowToast,
}) => {
  const fileRef = useRef(null);
  const setVal = (key, val) => onChange({ ...profileDraft, [key]: val });

  const handleLogoFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onShowToast('Please select a valid PNG, JPG, or SVG image for the hospital logo.', 'error');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      onShowToast('Hospital logo file must be under 2 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setVal('logo', String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  return (
    <div className="hp-set-section-stack">
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Hospital Identity &amp; Branding</h3>
            <p>
              Synced directly with your Hospital Profile module — edits apply to the Profile page only after saving changes.
            </p>
          </div>
        </div>

        <div className="hp-set-logo-row">
          <div className="hp-set-logo-preview">
            {profileDraft.logo ? (
              <img src={profileDraft.logo} alt={profileDraft.name || 'Hospital Logo'} />
            ) : (
              <span className="material-symbols-outlined">local_hospital</span>
            )}
          </div>

          <div className="hp-set-logo-controls">
            <h4>Official Hospital Logo</h4>
            <p>Recommended square PNG or SVG (max 2 MB). Appears on Profile and official PDF exports.</p>
            <div className="hp-set-logo-btns">
              <Button
                type="button"
                size="sm"
                variant="glass"
                icon="upload"
                onClick={() => fileRef.current?.click()}
              >
                {profileDraft.logo ? 'Replace Logo' : 'Upload Logo'}
              </Button>
              {profileDraft.logo && (
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  icon="delete"
                  onClick={() => setVal('logo', '')}
                >
                  Remove Logo
                </Button>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleLogoFile}
              />
            </div>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormInput
            id="setHospName"
            label="Hospital Name *"
            icon="apartment"
            value={profileDraft.name || ''}
            onChange={(e) => setVal('name', e.target.value)}
            error={errors['hospital.name']}
          />
          <FormInput
            id="setHospRegId"
            label="Hospital Registration Number"
            icon="badge"
            value={profileDraft.registrationId || ''}
            onChange={(e) => setVal('registrationId', e.target.value)}
          />
          <FormSelect
            id="setHospType"
            label="Hospital Type"
            icon="local_hospital"
            value={profileDraft.hospitalType || 'Multi-Specialty Hospital'}
            options={HOSPITAL_TYPES}
            onChange={(e) => setVal('hospitalType', e.target.value)}
          />
          <FormInput
            id="setHospEmail"
            type="email"
            label="Official Email *"
            icon="mail"
            value={profileDraft.email || ''}
            onChange={(e) => setVal('email', e.target.value)}
            error={errors['hospital.email']}
          />
          <FormInput
            id="setHospPhone"
            label="Phone Number *"
            icon="call"
            value={profileDraft.number || ''}
            onChange={(e) => setVal('number', e.target.value)}
            error={errors['hospital.number']}
          />
          <FormInput
            id="setHospWeb"
            label="Website"
            icon="language"
            value={profileDraft.website || ''}
            onChange={(e) => setVal('website', e.target.value)}
            placeholder="https://hospital.com"
          />
        </div>

        <FormTextarea
          id="setHospDesc"
          label="Hospital Description"
          rows={3}
          value={profileDraft.description || ''}
          onChange={(e) => setVal('description', e.target.value)}
        />
      </GlassCard>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Campus Address &amp; Coordinates</h3>
            <p>Primary registered institution location used across appointments and recruitment listings.</p>
          </div>
        </div>

        <FormInput
          id="setHospAddr"
          label="Street Address"
          icon="location_on"
          value={profileDraft.address || ''}
          onChange={(e) => setVal('address', e.target.value)}
        />

        <div className="hp-set-form-grid">
          <FormInput
            id="setHospCity"
            label="City"
            icon="location_city"
            value={profileDraft.city || ''}
            onChange={(e) => setVal('city', e.target.value)}
          />
          <FormInput
            id="setHospState"
            label="State"
            icon="map"
            value={profileDraft.state || ''}
            onChange={(e) => setVal('state', e.target.value)}
          />
          <FormInput
            id="setHospCountry"
            label="Country"
            icon="public"
            value={profileDraft.country || ''}
            onChange={(e) => setVal('country', e.target.value)}
          />
          <FormInput
            id="setHospPin"
            label="Postal / PIN Code"
            icon="markunread_mailbox"
            value={profileDraft.pinCode || ''}
            onChange={(e) => setVal('pinCode', e.target.value)}
          />
        </div>
      </GlassCard>
    </div>
  );
};

export default HospitalInformationSettings;
