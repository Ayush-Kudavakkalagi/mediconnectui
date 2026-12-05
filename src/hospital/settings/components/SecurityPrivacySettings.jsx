/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormSelect } from '../../../shared/components/formelements';
import { detectActiveSessionInfo } from '../../../shared/services/hospitalSettingsService';
import SettingsConfirmationModal from './SettingsConfirmationModal';
import SettingsEmptyState from './SettingsEmptyState';

const ToggleSwitch = ({ checked, onChange }) => (
  <label className="hp-set-switch">
    <input type="checkbox" checked={Boolean(checked)} onChange={(e) => onChange(e.target.checked)} />
    <span className="hp-set-switch-slider" />
  </label>
);

const SecurityPrivacySettings = ({
  security = {},
  securityEvents = [],
  onChange,
  onJumpToPassword,
  onShowToast,
}) => {
  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [revokeConfirmOpen, setRevokeConfirmOpen] = useState(false);
  const currentSession = detectActiveSessionInfo();

  const setVal = (key, val) => onChange({ ...security, [key]: val });

  return (
    <div className="hp-set-section-stack">
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Account &amp; Authentication Security</h3>
            <p>Manage session expiration, login notifications, and password policy.</p>
          </div>
          <Button type="button" size="sm" variant="glass" icon="key" onClick={onJumpToPassword}>
            Change Password
          </Button>
        </div>

        <div className="hp-set-toggle-list">
          <div className="hp-set-toggle-row">
            <div>
              <div className="hp-set-row-title">
                <strong>Two-Factor Authentication (2FA)</strong>
                <Badge tone="amber">Backend OTP Required for Enforcement</Badge>
              </div>
              <small>Marks administrator account as 2FA-preferred once OTP verification is active on server.</small>
            </div>
            <ToggleSwitch
              checked={security.twoFactorEnabled}
              onChange={(v) => setVal('twoFactorEnabled', v)}
            />
          </div>

          <div className="hp-set-toggle-row">
            <div>
              <strong>Login Alerts</strong>
              <small>Log and highlight new administrator sign-in activity in portal audit events.</small>
            </div>
            <ToggleSwitch
              checked={security.loginAlerts}
              onChange={(v) => setVal('loginAlerts', v)}
            />
          </div>
        </div>

        <div className="hp-set-form-grid">
          <FormSelect
            id="setSecTimeout"
            label="Session Timeout"
            icon="timer"
            value={security.sessionTimeout || '30'}
            options={[
              { value: '15', label: '15 Minutes' },
              { value: '30', label: '30 Minutes' },
              { value: '60', label: '1 Hour' },
              { value: '120', label: '2 Hours' },
            ]}
            onChange={(e) => setVal('sessionTimeout', e.target.value)}
          />
        </div>
      </GlassCard>

      {/* Active Sessions */}
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Active Sessions</h3>
            <p>Shows only verified active browser session data without fabricating remote devices or geo-IPs.</p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="danger"
            icon="logout"
            onClick={() => setRevokeConfirmOpen(true)}
          >
            Revoke / Sign Out Others
          </Button>
        </div>

        <div className="hp-set-session-card">
          <div className="hp-set-session-main">
            <span className="hp-set-session-icon" aria-hidden="true">
              <span className="material-symbols-outlined">devices</span>
            </span>
            <div>
              <div className="hp-set-row-title">
                <strong>
                  {currentSession.device} · {currentSession.browser}
                </strong>
                <Badge tone="green">{currentSession.status}</Badge>
              </div>
              <small>
                Location: {currentSession.location} · Last active: {currentSession.lastActive}
              </small>
            </div>
          </div>

          <Button
            type="button"
            size="sm"
            variant="glass"
            onClick={() => setSessionModalOpen((prev) => !prev)}
          >
            {sessionModalOpen ? 'Hide Details' : 'View Session Details'}
          </Button>
        </div>

        {sessionModalOpen && (
          <div className="hp-set-session-details">
            <span>Session Reference: {currentSession.id}</span>
            <span>User Agent: {typeof navigator !== 'undefined' ? navigator.userAgent : 'Browser'}</span>
          </div>
        )}
      </GlassCard>

      {/* Privacy Governance */}
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Privacy &amp; Data Access Controls</h3>
            <p>Control export boundaries, medical document visibility, and compliance audit logs.</p>
          </div>
        </div>

        <div className="hp-set-toggle-list">
          <div className="hp-set-toggle-row">
            <div>
              <strong>Role-Restricted Data Access</strong>
              <small>Restrict sensitive patient medical history and financial pages strictly to authorized roles.</small>
            </div>
            <ToggleSwitch
              checked={security.dataAccessRestricted}
              onChange={(v) => setVal('dataAccessRestricted', v)}
            />
          </div>
          <div className="hp-set-toggle-row">
            <div>
              <strong>Authorized Patient Data Export Only</strong>
              <small>Require authenticated Hospital Administrator session for CSV/PDF/Excel exports.</small>
            </div>
            <ToggleSwitch
              checked={security.patientExportAuthorizedOnly}
              onChange={(v) => setVal('patientExportAuthorizedOnly', v)}
            />
          </div>
          <div className="hp-set-toggle-row">
            <div>
              <strong>Confidential Medical &amp; Resume Document Guard</strong>
              <small>Keep candidate CVs and patient reports protected from unauthenticated links.</small>
            </div>
            <ToggleSwitch
              checked={security.documentAccessRestricted}
              onChange={(v) => setVal('documentAccessRestricted', v)}
            />
          </div>
          <div className="hp-set-toggle-row">
            <div>
              <strong>Audit Log Visibility</strong>
              <small>Display verifiable status transitions and administrator permission logs inside portal modules.</small>
            </div>
            <ToggleSwitch
              checked={security.auditLogVisible}
              onChange={(v) => setVal('auditLogVisible', v)}
            />
          </div>
        </div>
      </GlassCard>

      {/* Real Security Activity */}
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Recent Security Activity</h3>
            <p>Real session authentication, password, profile, and permission changes recorded this session.</p>
          </div>
        </div>

        {securityEvents.length === 0 ? (
          <SettingsEmptyState variant="no-events" compact />
        ) : (
          <div className="hp-set-events-list">
            {securityEvents.map((ev) => (
              <div key={ev.id} className="hp-set-event-row">
                <div>
                  <Badge
                    tone={
                      ev.type === 'Successful Login'
                        ? 'green'
                        : ev.type === 'Permission Changes'
                        ? 'purple'
                        : 'blue'
                    }
                  >
                    {ev.type}
                  </Badge>
                  <strong>{ev.detail}</strong>
                </div>
                <small>
                  {ev.actor} ·{' '}
                  {new Date(ev.timestamp).toLocaleString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </small>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      <SettingsConfirmationModal
        isOpen={revokeConfirmOpen}
        onClose={() => setRevokeConfirmOpen(false)}
        title="Sign Out Other Sessions"
        icon="logout"
        confirmVariant="primary"
        confirmLabel="Revoke Other Tokens"
        message="Multi-device token revocation requires backend JWT/session invalidation APIs. Current browser session remains active."
        onConfirm={() =>
          onShowToast('Other-session revocation requires backend token store integration.', 'info')
        }
      />
    </div>
  );
};

export default SecurityPrivacySettings;
