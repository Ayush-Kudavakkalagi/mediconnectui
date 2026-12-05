/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { getBackupSystemMetadata } from '../../../shared/services/hospitalIntegrationService';
import SettingsConfirmationModal from './SettingsConfirmationModal';
import SettingsEmptyState from './SettingsEmptyState';

const BackupMaintenanceSettings = ({ onShowToast }) => {
  const backupMeta = getBackupSystemMetadata();
  const [restoreConfirmOpen, setRestoreConfirmOpen] = useState(false);
  const [diagResult, setDiagResult] = useState(null);

  const runDiagnostics = () => {
    const keysCount = Object.keys(localStorage).filter((k) =>
      k.startsWith('mediconnect_') || k.startsWith('mc_')
    ).length;

    setDiagResult({
      checkedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      localStores: `${keysCount} persisted MediConnect state keys`,
      browserOnline: typeof navigator !== 'undefined' && navigator.onLine ? 'Online' : 'Offline',
      backendBackupApi: 'Not Configured',
    });
    onShowToast('Client-side portal diagnostics completed.', 'info');
  };

  return (
    <div className="hp-set-section-stack">
      <div className="hp-set-alert is-info">
        <span className="material-symbols-outlined">cloud_off</span>
        <span>
          <strong>Backend Backup Service Required:</strong> Snapshot creation, cloud archival, and
          database restore are currently <b>Not Configured</b>. MediConnect will never simulate fake
          backup completion or fake database restores.
        </span>
      </div>

      {/* Backup Summary */}
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Backup &amp; Disaster Recovery</h3>
            <p>Hospital database snapshots and encrypted recovery vault integration.</p>
          </div>
          <Badge tone="amber">{backupMeta.lastBackupLabel}</Badge>
        </div>

        <div className="hp-set-backup-grid">
          <div>
            <span>Last Backup</span>
            <strong>{backupMeta.lastBackupLabel}</strong>
          </div>
          <div>
            <span>Backup Status</span>
            <strong>{backupMeta.backupStatus}</strong>
          </div>
          <div>
            <span>Backup Frequency</span>
            <strong>{backupMeta.backupFrequency}</strong>
          </div>
          <div>
            <span>Storage Target</span>
            <strong>{backupMeta.backupStorage}</strong>
          </div>
        </div>

        <div className="hp-set-backup-actions">
          <Button
            type="button"
            size="sm"
            variant="primary"
            icon="backup"
            disabled
            title="Requires backend backup storage API"
          >
            Create Backup (Not Configured)
          </Button>
          <Button
            type="button"
            size="sm"
            variant="danger"
            icon="restore"
            onClick={() => setRestoreConfirmOpen(true)}
          >
            Restore Backup
          </Button>
        </div>

        <SettingsEmptyState variant="no-backups" compact />
      </GlassCard>

      {/* Maintenance & Diagnostics */}
      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>System Maintenance &amp; Diagnostics</h3>
            <p>Application build metadata, client cache status, and environment checks.</p>
          </div>
          <Badge tone="blue">{backupMeta.appVersion}</Badge>
        </div>

        <div className="hp-set-backup-grid">
          <div>
            <span>Application Version</span>
            <strong>{backupMeta.appVersion}</strong>
          </div>
          <div>
            <span>System Status</span>
            <strong>{backupMeta.systemStatus}</strong>
          </div>
        </div>

        <div className="hp-set-backup-actions">
          <Button type="button" size="sm" variant="glass" icon="troubleshoot" onClick={runDiagnostics}>
            Run Client Diagnostics
          </Button>
          <Button
            type="button"
            size="sm"
            variant="glass"
            icon="cleaning_services"
            disabled
            title="Server cache purge requires backend API"
          >
            Clear Server Cache (Backend Only)
          </Button>
        </div>

        {diagResult && (
          <div className="hp-set-diag-box">
            <strong>Diagnostics Report ({diagResult.checkedAt})</strong>
            <span>Network: {diagResult.browserOnline}</span>
            <span>Storage Keys: {diagResult.localStores}</span>
            <span>Backup API: {diagResult.backendBackupApi}</span>
          </div>
        )}
      </GlassCard>

      <SettingsConfirmationModal
        isOpen={restoreConfirmOpen}
        onClose={() => setRestoreConfirmOpen(false)}
        title="Restore Hospital Backup"
        icon="restore"
        confirmVariant="danger"
        confirmLabel="Acknowledge"
        message="Database backup restoration is disabled because no backend snapshot storage is connected. Connect Cloud Storage in Integrations before restoring production data."
        onConfirm={() =>
          onShowToast('Restore unavailable until backend backup storage is connected.', 'info')
        }
      />
    </div>
  );
};

export default BackupMaintenanceSettings;
