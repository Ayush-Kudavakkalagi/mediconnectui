import { useEffect, useMemo, useRef, useState } from 'react';
import { useHospital } from '../../shared/hooks/useHospital';
import { downloadTextFile } from '../../shared/utils/formatters';
import {
  createDefaultSettings,
  normalizeSettingsState,
  validateSettingsBundle,
} from '../../shared/services/hospitalSettingsService';
import SettingsHeader from './components/SettingsHeader';
import SettingsNavigation from './components/SettingsNavigation';
import SettingsSaveBar from './components/SettingsSaveBar';
import SettingsConfirmationModal from './components/SettingsConfirmationModal';
import GeneralSettings from './components/GeneralSettings';
import HospitalInformationSettings from './components/HospitalInformationSettings';
import AccountProfileSettings from './components/AccountProfileSettings';
import UserManagementSettings from './components/UserManagementSettings';
import RolesPermissionsSettings from './components/RolesPermissionsSettings';
import NotificationSettings from './components/NotificationSettings';
import SecurityPrivacySettings from './components/SecurityPrivacySettings';
import AppointmentSettings from './components/AppointmentSettings';
import PatientSettings from './components/PatientSettings';
import DoctorSettings from './components/DoctorSettings';
import VacancySettings from './components/VacancySettings';
import ReportsDataSettings from './components/ReportsDataSettings';
import AppearanceSettings from './components/AppearanceSettings';
import IntegrationsSettings from './components/IntegrationsSettings';
import BackupMaintenanceSettings from './components/BackupMaintenanceSettings';
import './settings.css';

const CATEGORY_TO_SETTINGS_KEY = {
  general: 'general',
  account: 'account',
  notifications: 'notifications',
  security: 'security',
  appointments: 'appointments',
  patients: 'patients',
  doctors: 'doctors',
  vacancies: 'vacancies',
  reports: 'reportsData',
  appearance: 'appearance',
};

const Settings = () => {
  const {
    hospitalProfile,
    settings,
    saveSettingsBundle,
    portalUsers,
    roles,
    integrations,
    securityEvents,
    logSecurityEvent,
    createPortalUser,
    updatePortalUser,
    togglePortalUserStatus,
    removePortalUser,
    saveRole,
    duplicateRole,
    deleteRole,
    configureIntegration,
    disconnectIntegration,
    showToast,
  } = useHospital();

  const [activeCategory, setActiveCategory] = useState('general');
  const [draftSettings, setDraftSettings] = useState(() =>
    normalizeSettingsState(settings, hospitalProfile)
  );
  const [draftProfile, setDraftProfile] = useState(() => ({ ...hospitalProfile }));
  const [errors, setErrors] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const contentPaneRef = useRef(null);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, action: '' });

  useEffect(() => {
    contentPaneRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeCategory]);

  // Sync baseline when hospitalProfile or saved settings update externally
  useEffect(() => {
    setDraftSettings(normalizeSettingsState(settings, hospitalProfile));
    setDraftProfile({ ...hospitalProfile });
  }, [settings, hospitalProfile]);

  const { dirtyCategories, changedCount } = useMemo(() => {
    const dirty = new Set();
    let count = 0;

    Object.entries(CATEGORY_TO_SETTINGS_KEY).forEach(([catId, sKey]) => {
      if (JSON.stringify(draftSettings[sKey]) !== JSON.stringify(settings[sKey])) {
        dirty.add(catId);
        count += 1;
      }
    });

    if (JSON.stringify(draftProfile) !== JSON.stringify(hospitalProfile)) {
      dirty.add('hospital');
      count += 1;
    }

    return { dirtyCategories: dirty, changedCount: count };
  }, [draftSettings, settings, draftProfile, hospitalProfile]);

  const isDirty = dirtyCategories.size > 0;

  useEffect(() => {
    if (!isDirty) return undefined;
    const handleUnload = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [isDirty]);

  const departments = useMemo(
    () =>
      (hospitalProfile?.departments || [])
        .map((d) => d?.name)
        .filter(Boolean),
    [hospitalProfile?.departments]
  );

  const handleSaveAll = async () => {
    const validationErrors = validateSettingsBundle(draftSettings, draftProfile);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstKey = Object.keys(validationErrors)[0] || '';
      const prefix = firstKey.split('.')[0];
      if ((prefix && CATEGORY_TO_SETTINGS_KEY[prefix]) || prefix === 'hospital') {
        setActiveCategory(prefix);
      }
      showToast('Please fix the highlighted validation errors before saving.', 'error');
      return;
    }

    setErrors({});
    setIsSaving(true);
    try {
      const profileChanged =
        JSON.stringify(draftProfile) !== JSON.stringify(hospitalProfile);
      await saveSettingsBundle(draftSettings, profileChanged ? draftProfile : null);
    } catch (err) {
      showToast(err.message || 'Unable to save settings.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscardEdits = () => {
    setDraftSettings(normalizeSettingsState(settings, hospitalProfile));
    setDraftProfile({ ...hospitalProfile });
    setErrors({});
    showToast('Unsaved modifications discarded.', 'info');
  };

  const handleResetToDefaults = () => {
    const defaults = createDefaultSettings(hospitalProfile);
    setDraftSettings(defaults);
    setErrors({});
    showToast('Draft reset to hospital defaults — click Save Changes to persist.', 'info');
  };

  const handleExportSettingsJson = () => {
    const safeBundle = {
      exportedAt: new Date().toISOString(),
      hospitalName: draftProfile.name,
      settings: draftSettings,
    };
    downloadTextFile(
      'mediconnect-hospital-settings.json',
      JSON.stringify(safeBundle, null, 2),
      'application/json;charset=utf-8;'
    );
    showToast('Settings configuration JSON exported.');
  };

  const renderCategoryContent = () => {
    switch (activeCategory) {
      case 'general':
        return (
          <GeneralSettings
            general={draftSettings.general}
            errors={errors}
            onChange={(next) => setDraftSettings((p) => ({ ...p, general: next }))}
          />
        );
      case 'hospital':
        return (
          <HospitalInformationSettings
            profileDraft={draftProfile}
            errors={errors}
            onChange={setDraftProfile}
            onShowToast={showToast}
          />
        );
      case 'account':
        return (
          <AccountProfileSettings
            account={draftSettings.account}
            errors={errors}
            onChange={(next) => setDraftSettings((p) => ({ ...p, account: next }))}
            onPasswordUpdated={() => {
              logSecurityEvent('Password Change', 'Password updated after strength validation.');
              showToast('Password updated securely!');
            }}
            onShowToast={showToast}
          />
        );
      case 'users':
        return (
          <UserManagementSettings
            users={portalUsers}
            roles={roles}
            departments={departments}
            onCreateUser={createPortalUser}
            onUpdateUser={updatePortalUser}
            onToggleUserStatus={togglePortalUserStatus}
            onRemoveUser={removePortalUser}
            onShowToast={showToast}
          />
        );
      case 'roles':
        return (
          <RolesPermissionsSettings
            roles={roles}
            users={portalUsers}
            onSaveRole={saveRole}
            onDuplicateRole={duplicateRole}
            onDeleteRole={deleteRole}
            onAssignRoleToUser={updatePortalUser}
          />
        );
      case 'notifications':
        return (
          <NotificationSettings
            notifications={draftSettings.notifications}
            integrations={integrations}
            onChange={(next) => setDraftSettings((p) => ({ ...p, notifications: next }))}
          />
        );
      case 'security':
        return (
          <SecurityPrivacySettings
            security={draftSettings.security}
            securityEvents={securityEvents}
            onChange={(next) => setDraftSettings((p) => ({ ...p, security: next }))}
            onJumpToPassword={() => setActiveCategory('account')}
            onShowToast={showToast}
          />
        );
      case 'appointments':
        return (
          <AppointmentSettings
            appointments={draftSettings.appointments}
            onChange={(next) => setDraftSettings((p) => ({ ...p, appointments: next }))}
          />
        );
      case 'patients':
        return (
          <PatientSettings
            patients={draftSettings.patients}
            errors={errors}
            onChange={(next) => setDraftSettings((p) => ({ ...p, patients: next }))}
          />
        );
      case 'doctors':
        return (
          <DoctorSettings
            doctors={draftSettings.doctors}
            onChange={(next) => setDraftSettings((p) => ({ ...p, doctors: next }))}
          />
        );
      case 'vacancies':
        return (
          <VacancySettings
            vacancies={draftSettings.vacancies}
            errors={errors}
            onChange={(next) => setDraftSettings((p) => ({ ...p, vacancies: next }))}
          />
        );
      case 'reports':
        return (
          <ReportsDataSettings
            reportsData={draftSettings.reportsData}
            onChange={(next) => setDraftSettings((p) => ({ ...p, reportsData: next }))}
          />
        );
      case 'appearance':
        return (
          <AppearanceSettings
            appearance={draftSettings.appearance}
            onChange={(next) => setDraftSettings((p) => ({ ...p, appearance: next }))}
          />
        );
      case 'integrations':
        return (
          <IntegrationsSettings
            integrations={integrations}
            onConfigureIntegration={configureIntegration}
            onDisconnectIntegration={disconnectIntegration}
          />
        );
      case 'backup':
        return <BackupMaintenanceSettings onShowToast={showToast} />;
      default:
        return null;
    }
  };

  return (
    <div className="hp-settings-page">
      <SettingsHeader
        isDirty={isDirty}
        changedCount={changedCount}
        isSaving={isSaving}
        onSaveChanges={handleSaveAll}
        onResetChanges={() => setConfirmDialog({ open: true, action: 'reset' })}
        onDiscardChanges={() => setConfirmDialog({ open: true, action: 'discard' })}
        onExportSettingsJson={handleExportSettingsJson}
        onJumpToCategory={setActiveCategory}
      />

      <div className="hp-set-workspace">
        <SettingsNavigation
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          dirtyCategories={dirtyCategories}
        />

        <div ref={contentPaneRef} className="hp-set-content-pane">
          {renderCategoryContent()}
        </div>
      </div>

      <SettingsSaveBar
        isDirty={isDirty}
        changedCount={changedCount}
        isSaving={isSaving}
        onSave={handleSaveAll}
        onDiscard={() => setConfirmDialog({ open: true, action: 'discard' })}
        onReset={() => setConfirmDialog({ open: true, action: 'reset' })}
      />

      <SettingsConfirmationModal
        isOpen={confirmDialog.open}
        onClose={() => setConfirmDialog({ open: false, action: '' })}
        title={
          confirmDialog.action === 'discard'
            ? 'Discard Unsaved Changes'
            : 'Reset Settings to Defaults'
        }
        icon="restart_alt"
        confirmVariant={confirmDialog.action === 'discard' ? 'danger' : 'primary'}
        confirmLabel={confirmDialog.action === 'discard' ? 'Discard Edits' : 'Reset to Defaults'}
        message={
          confirmDialog.action === 'discard'
            ? `Discard all ${changedCount} unsaved setting modifications and restore your last saved configuration?`
            : 'Reset application settings draft back to MediConnect hospital defaults? You can still review before clicking Save Changes.'
        }
        onConfirm={() => {
          if (confirmDialog.action === 'discard') handleDiscardEdits();
          else handleResetToDefaults();
        }}
      />
    </div>
  );
};

export default Settings;
