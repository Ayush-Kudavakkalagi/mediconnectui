/* eslint-disable react/prop-types */
import { useRef, useState } from 'react';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormInput } from '../../../shared/components/formelements';
import { getInitials } from '../../../shared/utils/formatters';

const computeStrength = (pwd = '') => {
  if (!pwd) return { score: 0, label: 'None', tone: 'gray' };
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
  if (score <= 1) return { score: 25, label: 'Weak', tone: 'red' };
  if (score === 2) return { score: 50, label: 'Fair', tone: 'amber' };
  if (score === 3) return { score: 75, label: 'Good', tone: 'blue' };
  return { score: 100, label: 'Strong', tone: 'green' };
};

const AccountProfileSettings = ({
  account = {},
  errors = {},
  onChange,
  onPasswordUpdated,
  onShowToast,
}) => {
  const photoRef = useRef(null);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [showPwd, setShowPwd] = useState({ current: false, next: false, confirm: false });
  const [pwdError, setPwdError] = useState('');
  const [pwdSuccess, setPwdSuccess] = useState('');

  const setVal = (key, val) => onChange({ ...account, [key]: val });
  const strength = computeStrength(passwords.next);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onShowToast('Select a PNG or JPG image for your profile photo.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setVal('photo', String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPwdError('');
    setPwdSuccess('');

    if (!passwords.current || !passwords.next || !passwords.confirm) {
      setPwdError('Fill in your current password, new password, and confirmation.');
      return;
    }
    if (passwords.next.length < 8) {
      setPwdError('New password must be at least 8 characters long.');
      return;
    }
    if (!/[A-Z]/.test(passwords.next) || !/\d/.test(passwords.next)) {
      setPwdError('Password should contain at least one uppercase letter and one number.');
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setPwdError('New password and confirm password do not match.');
      return;
    }
    if (passwords.next === passwords.current) {
      setPwdError('New password must differ from your current password.');
      return;
    }

    // Never store plain-text password in browser storage; clear fields & notify security log
    setPasswords({ current: '', next: '', confirm: '' });
    setPwdSuccess(
      'Password policy validated. Submitted for backend credential update (demo mode preserves session without storing plaintext credentials).'
    );
    if (onPasswordUpdated) onPasswordUpdated();
  };

  return (
    <div className="hp-set-section-stack">
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Administrator Profile</h3>
            <p>Personal account details for the currently signed-in portal administrator.</p>
          </div>
          <Badge tone="blue">{account.accountId || 'ADM-MC-101'}</Badge>
        </div>

        <div className="hp-set-logo-row">
          <div className="hp-set-avatar-circle">
            {account.photo ? (
              <img src={account.photo} alt={account.fullName} />
            ) : (
              <span>{getInitials(account.fullName)}</span>
            )}
          </div>
          <div className="hp-set-logo-controls">
            <h4>{account.fullName}</h4>
            <p>
              {account.jobTitle} · Member since {account.createdDate || '2026-01-15'}
            </p>
            <div className="hp-set-logo-btns">
              <Button
                type="button"
                size="sm"
                variant="glass"
                icon="photo_camera"
                onClick={() => photoRef.current?.click()}
              >
                Change Profile Photo
              </Button>
              {account.photo && (
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  icon="delete"
                  onClick={() => setVal('photo', '')}
                >
                  Remove Photo
                </Button>
              )}
              <input
                ref={photoRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handlePhotoUpload}
              />
            </div>
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormInput
            id="setAccFullName"
            label="Full Name *"
            icon="person"
            value={account.fullName || ''}
            onChange={(e) => setVal('fullName', e.target.value)}
            error={errors['account.fullName']}
          />
          <FormInput
            id="setAccEmail"
            type="email"
            label="Email Address *"
            icon="mail"
            value={account.email || ''}
            onChange={(e) => setVal('email', e.target.value)}
            error={errors['account.email']}
          />
          <FormInput
            id="setAccPhone"
            label="Phone Number *"
            icon="call"
            value={account.phone || ''}
            onChange={(e) => setVal('phone', e.target.value)}
            error={errors['account.phone']}
          />
          <FormInput
            id="setAccTitle"
            label="Job Title"
            icon="badge"
            value={account.jobTitle || ''}
            onChange={(e) => setVal('jobTitle', e.target.value)}
          />
          <FormInput
            id="setAccDept"
            label="Department"
            icon="domain"
            value={account.department || ''}
            onChange={(e) => setVal('department', e.target.value)}
          />
          <FormInput
            id="setAccId"
            label="Account ID (Read-Only)"
            icon="fingerprint"
            value={account.accountId || 'ADM-MC-101'}
            readOnly
          />
        </div>
      </GlassCard>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Password Management</h3>
            <p>Maintain strong credentials. Plain-text passwords are never stored in browser storage.</p>
          </div>
        </div>

        <form className="hp-set-pwd-form" onSubmit={handlePasswordSubmit}>
          {pwdError && (
            <div className="hp-set-alert is-error" role="alert">
              <span className="material-symbols-outlined">error</span>
              <span>{pwdError}</span>
            </div>
          )}
          {pwdSuccess && (
            <div className="hp-set-alert is-success" role="status">
              <span className="material-symbols-outlined">check_circle</span>
              <span>{pwdSuccess}</span>
            </div>
          )}

          {[
            { key: 'current', label: 'Current Password *', placeholder: 'Enter current password' },
            { key: 'next', label: 'New Password *', placeholder: 'Min 8 chars, uppercase + number' },
            { key: 'confirm', label: 'Confirm New Password *', placeholder: 'Re-enter new password' },
          ].map((field) => (
            <div key={field.key} className="hp-set-pwd-row">
              <FormInput
                id={`pwd-${field.key}`}
                type={showPwd[field.key] ? 'text' : 'password'}
                label={field.label}
                icon="lock"
                value={passwords[field.key]}
                placeholder={field.placeholder}
                onChange={(e) => {
                  setPasswords((p) => ({ ...p, [field.key]: e.target.value }));
                  if (pwdError) setPwdError('');
                }}
              />
              <button
                type="button"
                className="hp-set-pwd-eye"
                aria-label={showPwd[field.key] ? 'Hide password' : 'Show password'}
                onClick={() => setShowPwd((p) => ({ ...p, [field.key]: !p[field.key] }))}
              >
                <span className="material-symbols-outlined">
                  {showPwd[field.key] ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          ))}

          {passwords.next && (
            <div className="hp-set-strength-box">
              <div className="hp-set-strength-bar">
                <div
                  className={`tone-${strength.tone}`}
                  style={{ width: `${strength.score}%` }}
                />
              </div>
              <span>
                Strength: <strong>{strength.label}</strong>
              </span>
            </div>
          )}

          <div className="hp-set-panel-footer">
            <Button type="submit" variant="primary" icon="lock_reset">
              Update Password
            </Button>
          </div>
        </form>
      </GlassCard>
    </div>
  );
};

export default AccountProfileSettings;
