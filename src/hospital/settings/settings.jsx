import { useState } from 'react';
import { useHospital } from '../../shared/hooks/useHospital';
import { Tabs } from '../../shared/components/navigation';
import { Button, GlassCard } from '../../shared/components/ui-elements';
import { FormInput, FormSelect } from '../../shared/components/formelements';
import { AlertMessage } from '../../shared/components/feedback';
import './settings.css';

const Settings = () => {
  const { hospitalProfile, updateProfile, settings, updateSettings, showToast } =
    useHospital();

  const [activeTab, setActiveTab] = useState('account');
  const [accountData, setAccountData] = useState({
    adminName: hospitalProfile.adminName || '',
    email: hospitalProfile.email || '',
    number: hospitalProfile.number || '',
  });
  const [passwords, setPasswords] = useState({
    current: '',
    next: '',
    confirm: '',
  });
  const [passwordError, setPasswordError] = useState('');

  const handleSaveAccount = (e) => {
    e.preventDefault();
    updateProfile(accountData);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPasswordError('');
    if (!passwords.current || !passwords.next || !passwords.confirm) {
      setPasswordError('Please fill in all password fields.');
      return;
    }
    if (passwords.next.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }
    setPasswords({ current: '', next: '', confirm: '' });
    showToast('Account password updated securely!');
  };

  return (
    <>
      <div className="hp-page-header">
        <div>
          <h1 className="hp-page-title">Portal Settings</h1>
          <p className="hp-page-subtitle">
            Configure account preferences, password security, alerts, and hospital defaults.
          </p>
        </div>
      </div>

      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'account', label: 'Account Settings', icon: 'manage_accounts' },
          { id: 'password', label: 'Password', icon: 'lock' },
          { id: 'notifications', label: 'Notifications', icon: 'notifications' },
          { id: 'security', label: 'Security & Preferences', icon: 'security' },
        ]}
      />

      <GlassCard className="hp-settings-card">
        {activeTab === 'account' && (
          <form onSubmit={handleSaveAccount} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="hp-form-grid-2">
              <FormInput
                id="setAdmin"
                label="Administrator Name"
                icon="person"
                value={accountData.adminName}
                onChange={(e) =>
                  setAccountData((p) => ({ ...p, adminName: e.target.value }))
                }
              />
              <FormInput
                id="setEmail"
                label="Primary Login Email"
                type="email"
                icon="mail"
                value={accountData.email}
                onChange={(e) =>
                  setAccountData((p) => ({ ...p, email: e.target.value }))
                }
              />
            </div>
            <FormInput
              id="setPhone"
              label="Administrator Phone"
              icon="call"
              value={accountData.number}
              onChange={(e) =>
                setAccountData((p) => ({ ...p, number: e.target.value }))
              }
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" icon="save">
                Save Account Settings
              </Button>
            </div>
          </form>
        )}

        {activeTab === 'password' && (
          <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 520 }}>
            {passwordError && <AlertMessage type="error">{passwordError}</AlertMessage>}
            <FormInput
              id="currPass"
              type="password"
              label="Current Password"
              icon="lock"
              value={passwords.current}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, current: e.target.value }))
              }
            />
            <FormInput
              id="newPass"
              type="password"
              label="New Password"
              icon="key"
              value={passwords.next}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, next: e.target.value }))
              }
            />
            <FormInput
              id="confirmPass"
              type="password"
              label="Confirm New Password"
              icon="verified_user"
              value={passwords.confirm}
              onChange={(e) =>
                setPasswords((p) => ({ ...p, confirm: e.target.value }))
              }
            />
            <div>
              <Button type="submit" icon="lock_reset">
                Update Password
              </Button>
            </div>
          </form>
        )}

        {activeTab === 'notifications' && (
          <div className="hp-toggle-list">
            <div className="hp-toggle-row">
              <div>
                <strong>Email Notifications</strong>
                <small>Receive daily summaries of hospital appointments and doctor shifts.</small>
              </div>
              <label className="hp-switch">
                <input
                  type="checkbox"
                  checked={settings.emailAlerts}
                  onChange={(e) => updateSettings({ emailAlerts: e.target.checked })}
                />
                <span className="hp-switch-slider" />
              </label>
            </div>

            <div className="hp-toggle-row">
              <div>
                <strong>SMS Alerts</strong>
                <small>Instant text notifications for emergency shift acceptances.</small>
              </div>
              <label className="hp-switch">
                <input
                  type="checkbox"
                  checked={settings.smsAlerts}
                  onChange={(e) => updateSettings({ smsAlerts: e.target.checked })}
                />
                <span className="hp-switch-slider" />
              </label>
            </div>

            <div className="hp-toggle-row">
              <div>
                <strong>Vacancy Applicant Alerts</strong>
                <small>Notify immediately whenever a verified doctor applies to a vacancy.</small>
              </div>
              <label className="hp-switch">
                <input
                  type="checkbox"
                  checked={settings.vacancyAlerts}
                  onChange={(e) => updateSettings({ vacancyAlerts: e.target.checked })}
                />
                <span className="hp-switch-slider" />
              </label>
            </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="hp-toggle-list">
            <div className="hp-toggle-row">
              <div>
                <strong>Two-Factor Authentication (2FA)</strong>
                <small>Require verification code on new browser sign-ins.</small>
              </div>
              <label className="hp-switch">
                <input
                  type="checkbox"
                  checked={settings.twoFactorAuth}
                  onChange={(e) =>
                    updateSettings({ twoFactorAuth: e.target.checked })
                  }
                />
                <span className="hp-switch-slider" />
              </label>
            </div>

            <div className="hp-toggle-row">
              <div>
                <strong>Auto-Approve Pre-Verified Physicians</strong>
                <small>Prioritize verified MediConnect doctors for urgent shifts.</small>
              </div>
              <label className="hp-switch">
                <input
                  type="checkbox"
                  checked={settings.autoApproveVerified}
                  onChange={(e) =>
                    updateSettings({ autoApproveVerified: e.target.checked })
                  }
                />
                <span className="hp-switch-slider" />
              </label>
            </div>

            <div className="hp-form-grid-2" style={{ marginTop: '0.5rem' }}>
              <FormSelect
                id="sessionTimeout"
                label="Session Timeout (Minutes)"
                options={['15', '30', '60', '120']}
                value={settings.sessionTimeout}
                onChange={(e) =>
                  updateSettings({ sessionTimeout: e.target.value })
                }
              />
              <FormSelect
                id="defaultShift"
                label="Default Shift Duration"
                options={['6 Hours', '8 Hours', '12 Hours', '24 Hours']}
                value={settings.defaultShiftHours}
                onChange={(e) =>
                  updateSettings({ defaultShiftHours: e.target.value })
                }
              />
            </div>
          </div>
        )}
      </GlassCard>
    </>
  );
};

export default Settings;
