/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormInput, FormSelect, FormTextarea } from '../../../shared/components/formelements';
import { Modal } from '../../../shared/components/modals';
import {
  PERMISSION_ACTIONS,
  RBAC_MODULES,
} from '../../../shared/services/hospitalPermissionService';
import SettingsConfirmationModal from './SettingsConfirmationModal';

const RolesPermissionsSettings = ({
  roles = [],
  users = [],
  onSaveRole,
  onDuplicateRole,
  onDeleteRole,
  onAssignRoleToUser,
}) => {
  const [selectedRoleId, setSelectedRoleId] = useState(roles[0]?.id || '');
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [roleDraft, setRoleDraft] = useState({ name: '', description: '' });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [assignOpen, setAssignOpen] = useState(false);
  const [assignUserId, setAssignUserId] = useState(users[0]?.id || '');

  const activeRole =
    roles.find((r) => r.id === selectedRoleId) || roles[0] || null;

  const handleTogglePerm = (mod, action) => {
    if (!activeRole || activeRole.isSystemProtected && activeRole.name === 'Super Administrator') {
      return;
    }
    const nextPerms = {
      ...(activeRole.permissions || {}),
      [mod]: {
        ...(activeRole.permissions?.[mod] || {}),
        [action]: !activeRole.permissions?.[mod]?.[action],
      },
    };
    onSaveRole({ ...activeRole, permissions: nextPerms });
  };

  const openCreateRole = () => {
    setEditingRole(null);
    setRoleDraft({ name: '', description: '' });
    setRoleModalOpen(true);
  };

  const openEditRole = (role) => {
    setEditingRole(role);
    setRoleDraft({ name: role.name, description: role.description });
    setRoleModalOpen(true);
  };

  const handleRoleSubmit = (e) => {
    e.preventDefault();
    if (!roleDraft.name.trim()) return;
    if (editingRole) {
      onSaveRole({
        ...editingRole,
        name: roleDraft.name.trim(),
        description: roleDraft.description.trim(),
      });
    } else {
      const emptyPerms = Object.fromEntries(
        RBAC_MODULES.map((m) => [
          m,
          { view: m === 'Dashboard', create: false, edit: false, delete: false, export: false },
        ])
      );
      const created = {
        id: `role-${Date.now()}`,
        name: roleDraft.name.trim(),
        description: roleDraft.description.trim() || 'Custom hospital staff role',
        isSystemProtected: false,
        permissions: emptyPerms,
      };
      onSaveRole(created);
      setSelectedRoleId(created.id);
    }
    setRoleModalOpen(false);
  };

  return (
    <div className="hp-set-section-stack">
      <div className="hp-set-alert is-info">
        <span className="material-symbols-outlined">shield_lock</span>
        <span>
          <strong>Role Boundary Enforcement:</strong> Permissions limit sensitive modules (Patients,
          Reports, Settings) by role. Production authorization must be enforced on your backend API.
        </span>
      </div>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Portal Roles</h3>
            <p>Select a role to inspect or configure module-level CRUD and Export privileges.</p>
          </div>
          <Button type="button" variant="primary" size="sm" icon="add" onClick={openCreateRole}>
            Create Role
          </Button>
        </div>

        <div className="hp-set-roles-strip">
          {roles.map((r) => (
            <button
              key={r.id}
              type="button"
              className={`hp-set-role-chip ${activeRole?.id === r.id ? 'is-active' : ''}`}
              onClick={() => setSelectedRoleId(r.id)}
            >
              <span>{r.name}</span>
              {r.isSystemProtected && (
                <span className="material-symbols-outlined" title="System Protected Role">
                  lock
                </span>
              )}
            </button>
          ))}
        </div>

        {activeRole && (
          <div className="hp-set-role-detail-bar">
            <div>
              <div className="hp-set-row-title">
                <h4>{activeRole.name}</h4>
                <Badge tone={activeRole.isSystemProtected ? 'purple' : 'blue'}>
                  {activeRole.isSystemProtected ? 'System Role' : 'Custom Role'}
                </Badge>
              </div>
              <p>{activeRole.description}</p>
            </div>

            <div className="hp-set-role-actions">
              <Button
                type="button"
                size="sm"
                variant="glass"
                icon="person_add"
                disabled={users.length === 0}
                onClick={() => {
                  setAssignUserId(users[0]?.id || '');
                  setAssignOpen(true);
                }}
              >
                Assign to User
              </Button>
              <Button
                type="button"
                size="sm"
                variant="glass"
                icon="edit"
                onClick={() => openEditRole(activeRole)}
              >
                Edit Role
              </Button>
              <Button
                type="button"
                size="sm"
                variant="glass"
                icon="content_copy"
                onClick={() => {
                  const copy = onDuplicateRole(activeRole);
                  if (copy) setSelectedRoleId(copy.id);
                }}
              >
                Duplicate
              </Button>
              {!activeRole.isSystemProtected && (
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  icon="delete"
                  onClick={() => setDeleteTarget(activeRole)}
                >
                  Delete
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Permission Matrix */}
        {activeRole && (
          <div className="hp-set-matrix-scroll">
            <table className="hp-table hp-set-matrix-table">
              <thead>
                <tr>
                  <th>Portal Module</th>
                  {PERMISSION_ACTIONS.map((act) => (
                    <th key={act} style={{ textAlign: 'center' }}>
                      {act.toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RBAC_MODULES.map((mod) => {
                  const row = activeRole.permissions?.[mod] || {};
                  const locked = activeRole.name === 'Super Administrator';
                  return (
                    <tr key={mod}>
                      <td>
                        <strong>{mod}</strong>
                      </td>
                      {PERMISSION_ACTIONS.map((act) => (
                        <td key={act} style={{ textAlign: 'center' }}>
                          <label className="hp-set-perm-check">
                            <input
                              type="checkbox"
                              checked={Boolean(row[act])}
                              disabled={locked}
                              onChange={() => handleTogglePerm(mod, act)}
                            />
                            <span />
                          </label>
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* Create / Edit Role Modal */}
      <Modal
        isOpen={roleModalOpen}
        onClose={() => setRoleModalOpen(false)}
        title={editingRole ? `Edit Role · ${editingRole.name}` : 'Create Custom Role'}
        icon="admin_panel_settings"
      >
        <form className="hp-set-modal-form" onSubmit={handleRoleSubmit}>
          <FormInput
            id="roleNameInput"
            label="Role Name *"
            icon="badge"
            value={roleDraft.name}
            onChange={(e) => setRoleDraft((p) => ({ ...p, name: e.target.value }))}
            placeholder="e.g. Lab Coordinator"
            required
          />
          <FormTextarea
            id="roleDescInput"
            label="Role Description"
            rows={3}
            value={roleDraft.description}
            onChange={(e) => setRoleDraft((p) => ({ ...p, description: e.target.value }))}
            placeholder="Describe what portal workflows this role manages..."
          />
          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setRoleModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon="save">
              {editingRole ? 'Save Role' : 'Create Role'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Assign Role to User Modal */}
      <Modal
        isOpen={assignOpen}
        onClose={() => setAssignOpen(false)}
        title={`Assign "${activeRole?.name || ''}" Role`}
        icon="group"
      >
        <div className="hp-set-modal-form">
          <FormSelect
            id="assignUsrSel"
            label="Select Portal User"
            icon="person"
            value={assignUserId}
            options={users.map((u) => ({
              value: u.id,
              label: `${u.fullName} (Current: ${u.role})`,
            }))}
            onChange={(e) => setAssignUserId(e.target.value)}
          />
          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setAssignOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="primary"
              icon="check"
              onClick={() => {
                if (assignUserId && activeRole) {
                  onAssignRoleToUser(assignUserId, { role: activeRole.name });
                }
                setAssignOpen(false);
              }}
            >
              Assign Role
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirm Delete Custom Role */}
      <SettingsConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Delete Role · ${deleteTarget?.name || ''}`}
        icon="delete"
        confirmVariant="danger"
        confirmLabel="Delete Role"
        message={`Delete custom role "${deleteTarget?.name}"? Existing users assigned to this role should be reassigned manually.`}
        onConfirm={() => {
          if (deleteTarget) {
            onDeleteRole(deleteTarget.id);
            setSelectedRoleId(roles[0]?.id || '');
          }
        }}
      />
    </div>
  );
};

export default RolesPermissionsSettings;
