import { useEffect, useMemo, useState } from 'react';
import { useHospital } from '../../shared/hooks/useHospital';
import { AlertMessage } from '../../shared/components/feedback';
import { ConfirmDialog } from '../../shared/components/modals';
import { Badge, Button, GlassCard } from '../../shared/components/ui-elements';
import { createInitialHospitalProfile } from '../../shared/services/hospitalProfileService';
import { isValidEmail, isValidPhone } from '../../shared/utils/validators';
import HospitalProfileHeader from './components/HospitalProfileHeader';
import HospitalCoverImage from './components/HospitalCoverImage';
import ProfileNavigation from './components/ProfileNavigation';
import HospitalProfileOverview from './components/HospitalProfileOverview';
import BasicInformation from './components/BasicInformation';
import ContactInformation from './components/ContactInformation';
import LocationInformation from './components/LocationInformation';
import HospitalDepartments from './components/HospitalDepartments';
import HospitalFacilities from './components/HospitalFacilities';
import HospitalAdministration from './components/HospitalAdministration';
import HospitalDocuments from './components/HospitalDocuments';
import './profile.css';

const HospitalProfile = () => {
  const { hospitalProfile, updateProfile, showToast } = useHospital();

  const [activeSection, setActiveSection] = useState('overview');
  const [draftProfile, setDraftProfile] = useState(hospitalProfile);
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    setDraftProfile(hospitalProfile);
  }, [hospitalProfile]);

  const isDirty = useMemo(
    () => JSON.stringify(draftProfile) !== JSON.stringify(hospitalProfile),
    [draftProfile, hospitalProfile]
  );

  useEffect(() => {
    if (!isDirty) return undefined;
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  const handlePartialUpdate = (updates) => {
    setDraftProfile((prev) => ({ ...prev, ...updates }));
    const updatedKeys = Object.keys(updates);
    setErrors((prev) => {
      const next = { ...prev };
      updatedKeys.forEach((k) => {
        if (next[k]) delete next[k];
      });
      return next;
    });
  };

  const validateProfile = () => {
    const nextErrors = {};
    let firstErrorSection = null;

    if (!draftProfile.name?.trim()) {
      nextErrors.name = 'Hospital name is required';
      firstErrorSection = firstErrorSection || 'basic';
    }
    if (!draftProfile.registrationId?.trim()) {
      nextErrors.registrationId = 'Registration number is required';
      firstErrorSection = firstErrorSection || 'basic';
    }
    if (!draftProfile.hospitalType?.trim()) {
      nextErrors.hospitalType = 'Hospital type is required';
      firstErrorSection = firstErrorSection || 'basic';
    }
    if (!draftProfile.ownershipType?.trim()) {
      nextErrors.ownershipType = 'Ownership type is required';
      firstErrorSection = firstErrorSection || 'basic';
    }
    if (!draftProfile.about?.trim()) {
      nextErrors.about = 'About Hospital description is required';
      firstErrorSection = firstErrorSection || 'basic';
    }
    if (!isValidEmail(draftProfile.email)) {
      nextErrors.email = 'Valid official email is required';
      firstErrorSection = firstErrorSection || 'contact';
    }
    if (!isValidPhone(draftProfile.number)) {
      nextErrors.number = 'Valid primary contact number is required';
      firstErrorSection = firstErrorSection || 'contact';
    }
    if (!isValidPhone(draftProfile.emergencyNumber)) {
      nextErrors.emergencyNumber = 'Valid emergency contact number is required';
      firstErrorSection = firstErrorSection || 'contact';
    }
    if (!draftProfile.state?.trim()) {
      nextErrors.state = 'State is required';
      firstErrorSection = firstErrorSection || 'location';
    }
    if (!draftProfile.city?.trim()) {
      nextErrors.city = 'City is required';
      firstErrorSection = firstErrorSection || 'location';
    }
    if (!draftProfile.pinCode?.trim()) {
      nextErrors.pinCode = 'PIN Code is required';
      firstErrorSection = firstErrorSection || 'location';
    }
    if (!draftProfile.address?.trim()) {
      nextErrors.address = 'Complete address is required';
      firstErrorSection = firstErrorSection || 'location';
    }
    if (!draftProfile.adminName?.trim()) {
      nextErrors.adminName = 'Administrator name is required';
      firstErrorSection = firstErrorSection || 'administration';
    }
    if (!isValidEmail(draftProfile.adminEmail)) {
      nextErrors.adminEmail = 'Valid administrator email is required';
      firstErrorSection = firstErrorSection || 'administration';
    }

    return { nextErrors, firstErrorSection };
  };

  const handleSave = async () => {
    const { nextErrors, firstErrorSection } = validateProfile();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (firstErrorSection) {
        setActiveSection(firstErrorSection);
      }
      showToast('Please review and complete the highlighted required fields.', 'error');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfile(draftProfile);
      setErrors({});
    } catch {
      showToast('Unable to save profile changes. Please try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelChanges = () => {
    setDraftProfile(hospitalProfile);
    setErrors({});
    showToast('Unsaved changes discarded.', 'info');
  };

  const handleResetConfirm = () => {
    const resetBase = createInitialHospitalProfile({
      id: hospitalProfile.id,
      email: hospitalProfile.email,
      isDemoSession: hospitalProfile.isDemoSession,
    });
    setDraftProfile(resetBase);
    setErrors({});
    showToast('Form reset to default template. Save changes to apply.', 'info');
  };

  return (
    <div className="hp-profile-page">
      <HospitalProfileHeader profile={draftProfile} />

      {isDirty && (
        <AlertMessage type="info">
          You have unsaved edits in your Hospital Profile. Save below to update your Overview and public presence.
        </AlertMessage>
      )}

      {/* Cover Image + Square Logo + Right Quick Info */}
      <HospitalCoverImage
        profile={draftProfile}
        onUpdateBranding={handlePartialUpdate}
        onNotify={showToast}
      />

      {/* Horizontal Glass Navigation Tabs */}
      <ProfileNavigation
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />

      {/* Active Section Panel */}
      <div className="hp-prof-section-stage" key={activeSection}>
        {activeSection === 'overview' && (
          <HospitalProfileOverview
            profile={draftProfile}
            onNavigateSection={setActiveSection}
          />
        )}
        {activeSection === 'basic' && (
          <BasicInformation
            data={draftProfile}
            errors={errors}
            onChange={handlePartialUpdate}
          />
        )}
        {activeSection === 'contact' && (
          <ContactInformation
            data={draftProfile}
            errors={errors}
            onChange={handlePartialUpdate}
          />
        )}
        {activeSection === 'location' && (
          <LocationInformation
            data={draftProfile}
            errors={errors}
            onChange={handlePartialUpdate}
            onNotify={showToast}
          />
        )}
        {activeSection === 'departments' && (
          <HospitalDepartments
            data={draftProfile}
            onChange={handlePartialUpdate}
            onNotify={showToast}
          />
        )}
        {activeSection === 'facilities' && (
          <HospitalFacilities
            data={draftProfile}
            onChange={handlePartialUpdate}
          />
        )}
        {activeSection === 'administration' && (
          <HospitalAdministration
            data={draftProfile}
            errors={errors}
            onChange={handlePartialUpdate}
          />
        )}
        {activeSection === 'documents' && (
          <HospitalDocuments
            data={draftProfile}
            onChange={handlePartialUpdate}
            onNotify={showToast}
          />
        )}
      </div>

      {/* Section Save / Cancel / Reset Bar (shown when editing or dirty) */}
      {(isDirty || activeSection !== 'overview') && (
        <GlassCard className="hp-prof-save-bar">
          <div className="hp-prof-save-status">
            {isDirty ? (
              <Badge tone="amber" icon="edit_note">
                Unsaved Changes
              </Badge>
            ) : (
              <span className="hp-prof-save-hint">
                Edit fields above and save to update your profile.
              </span>
            )}
          </div>
          <div className="hp-prof-save-actions">
            {isDirty && (
              <>
                <Button
                  type="button"
                  variant="glass"
                  icon="undo"
                  onClick={handleCancelChanges}
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="glass"
                  icon="restart_alt"
                  onClick={() => setResetConfirmOpen(true)}
                >
                  Reset
                </Button>
              </>
            )}
            <Button
              type="button"
              variant="primary"
              icon="save"
              disabled={isSaving}
              onClick={handleSave}
            >
              {isSaving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </GlassCard>
      )}

      <ConfirmDialog
        isOpen={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleResetConfirm}
        title="Reset Profile Form"
        message="Reset all edited fields back to the default MediConnect hospital template?"
        confirmLabel="Reset Form"
      />
    </div>
  );
};

export default HospitalProfile;
