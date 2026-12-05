/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormInput } from '../../../shared/components/formelements';
import { Modal } from '../../../shared/components/modals';
import SettingsConfirmationModal from './SettingsConfirmationModal';

const IntegrationsSettings = ({
  integrations = [],
  onConfigureIntegration,
  onDisconnectIntegration,
}) => {
  const [configTarget, setConfigTarget] = useState(null);
  const [disconnectTarget, setDisconnectTarget] = useState(null);
  const [endpointHint, setEndpointHint] = useState('');
  const [secretInput, setSecretInput] = useState('');

  const openConfigure = (item) => {
    setConfigTarget(item);
    setEndpointHint(item.endpointHint || '');
    setSecretInput('');
  };

  const handleSaveIntegration = (e) => {
    e.preventDefault();
    if (!configTarget) return;
    onConfigureIntegration(configTarget.id, {
      endpointHint: endpointHint.trim(),
      secretInput: secretInput.trim(),
      connectNow: Boolean(endpointHint.trim() || secretInput.trim()),
    });
    setSecretInput('');
    setConfigTarget(null);
  };

  return (
    <div className="hp-set-section-stack">
      <div className="hp-set-alert is-info">
        <span className="material-symbols-outlined">shield_lock</span>
        <span>
          <strong>Credential Security:</strong> Integrations start as &ldquo;Not Configured&rdquo; until
          connected to live hospital gateways. API keys and secret tokens are never displayed back in the UI
          after submission.
        </span>
      </div>

      <div className="hp-set-integrations-grid">
        {integrations.map((item) => {
          const isConfigured = item.status !== 'Not Configured';
          return (
            <GlassCard key={item.id} className="hp-set-int-card" interactive>
              <div className="hp-set-int-top">
                <span className="hp-set-int-icon" aria-hidden="true">
                  <span className="material-symbols-outlined">{item.icon}</span>
                </span>
                <Badge tone={isConfigured ? 'blue' : 'amber'}>{item.status}</Badge>
              </div>

              <div className="hp-set-int-body">
                <h4>{item.name}</h4>
                <p>{item.description}</p>
                {item.endpointHint && (
                  <small className="hp-set-int-hint">Endpoint: {item.endpointHint}</small>
                )}
                {item.hasStoredSecret && (
                  <small className="hp-set-int-hint">API Token: •••••••••••• (Protected)</small>
                )}
              </div>

              <div className="hp-set-int-actions">
                <Button
                  type="button"
                  size="sm"
                  variant={isConfigured ? 'glass' : 'primary'}
                  icon="settings"
                  onClick={() => openConfigure(item)}
                >
                  Configure
                </Button>
                {isConfigured && (
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    icon="link_off"
                    onClick={() => setDisconnectTarget(item)}
                  >
                    Disconnect
                  </Button>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>

      <Modal
        isOpen={Boolean(configTarget)}
        onClose={() => {
          setSecretInput('');
          setConfigTarget(null);
        }}
        title={`Configure ${configTarget?.name || ''}`}
        icon={configTarget?.icon || 'extension'}
      >
        <form className="hp-set-modal-form" onSubmit={handleSaveIntegration}>
          <FormInput
            id="intEndpointInput"
            label="Gateway Endpoint / Account Reference"
            icon="dns"
            value={endpointHint}
            onChange={(e) => setEndpointHint(e.target.value)}
            placeholder="e.g. smtp.hospital.org or acct_live_reference"
          />

          <FormInput
            id="intSecretInput"
            type="password"
            label={
              configTarget?.hasStoredSecret
                ? 'Replace API Key / Secret Token (leave blank to keep existing)'
                : 'API Key / Secret Token (Stored Server-Side Only)'
            }
            icon="key"
            value={secretInput}
            onChange={(e) => setSecretInput(e.target.value)}
            placeholder="Never displayed after saving"
          />

          <div className="hp-modal-actions">
            <Button
              type="button"
              variant="glass"
              onClick={() => {
                setSecretInput('');
                setConfigTarget(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon="save">
              Save Configuration
            </Button>
          </div>
        </form>
      </Modal>

      <SettingsConfirmationModal
        isOpen={Boolean(disconnectTarget)}
        onClose={() => setDisconnectTarget(null)}
        title={`Disconnect ${disconnectTarget?.name || ''}`}
        icon="link_off"
        confirmVariant="danger"
        confirmLabel="Disconnect Integration"
        message={`Disconnect ${disconnectTarget?.name}? Associated external triggers will revert to Not Configured status.`}
        onConfirm={() => {
          if (disconnectTarget) onDisconnectIntegration(disconnectTarget.id);
        }}
      />
    </div>
  );
};

export default IntegrationsSettings;
