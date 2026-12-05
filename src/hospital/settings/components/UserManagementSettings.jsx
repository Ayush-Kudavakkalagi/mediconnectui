/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormInput, FormSelect, SearchInput } from '../../../shared/components/formelements';
import { TableScrollShell } from '../../../shared/components/tables';
import { Modal } from '../../../shared/components/modals';
import { getInitials } from '../../../shared/utils/formatters';
import { isValidEmail, isValidPhone } from '../../../shared/utils/validators';
import SettingsConfirmationModal from './SettingsConfirmationModal';
import SettingsEmptyState from './SettingsEmptyState';

const EMPTY_USER = {
  fullName: '',
  email: '',
  phone: '',
  department: 'General Medicine',
  role: 'Staff Member',
  status: 'Pending',
};

const UserManagementSettings = ({
  users = [],
  roles = [],
  departments = [],
  onCreateUser,
  onUpdateUser,
  onToggleUserStatus,
  onRemoveUser,
  onShowToast,
}) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [viewUser, setViewUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_USER);
  const [errors, setErrors] = useState({});

  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((u) => u.status === 'Active').length,
      inactive: users.filter((u) => u.status === 'Inactive').length,
      pending: users.filter((u) => u.status === 'Pending').length,
    }),
    [users]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
      );
    });
  }, [users, search, roleFilter]);

  const roleOptions = roles.map((r) => r.name);
  const deptOptions =
    departments.length > 0
      ? departments
      : ['Hospital Administration', 'Cardiology', 'Front Desk & OPD', 'Human Resources', 'General Medicine'];

  const openAdd = () => {
    setEditingUser(null);
    setForm(EMPTY_USER);
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (usr) => {
    setEditingUser(usr);
    setForm({
      fullName: usr.fullName,
      email: usr.email,
      phone: usr.phone,
      department: usr.department,
      role: usr.role,
      status: usr.status,
    });
    setErrors({});
    setFormOpen(true);
  };

  const handleSaveUser = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Full name is required.';
    if (!isValidEmail(form.email)) errs.email = 'Valid email address is required.';
    if (!isValidPhone(form.phone)) errs.phone = 'Valid phone number is required.';
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    if (editingUser) {
      onUpdateUser(editingUser.id, form);
      setFormOpen(false);
    } else {
      const created = onCreateUser(form);
      if (created) setFormOpen(false);
    }
  };

  return (
    <div className="hp-set-section-stack">
      <div className="hp-set-alert is-info">
        <span className="material-symbols-outlined">info</span>
        <span>
          <strong>Backend Invitation Pending:</strong> Portal user directory currently runs on the
          development workspace persistence layer. Invitations remain marked Pending until connected
          to your backend identity &amp; email service.
        </span>
      </div>

      {/* 4 User Statistics */}
      <div className="hp-set-mini-stats">
        <GlassCard className="hp-set-mini-stat">
          <span>Total Users</span>
          <strong>{stats.total}</strong>
        </GlassCard>
        <GlassCard className="hp-set-mini-stat">
          <span>Active Users</span>
          <strong>{stats.active}</strong>
        </GlassCard>
        <GlassCard className="hp-set-mini-stat">
          <span>Inactive Users</span>
          <strong>{stats.inactive}</strong>
        </GlassCard>
        <GlassCard className="hp-set-mini-stat">
          <span>Pending Invitations</span>
          <strong>{stats.pending}</strong>
        </GlassCard>
      </div>

      <GlassCard className="hp-set-panel">
        <div className="hp-set-panel-head">
          <div>
            <h3>Hospital Portal Staff &amp; Access Directory</h3>
            <p>Manage authorized portal staff roles, access state, and departmental assignments.</p>
          </div>
          <Button type="button" variant="primary" size="sm" icon="person_add" onClick={openAdd}>
            Add User
          </Button>
        </div>

        <div className="hp-set-user-toolbar">
          <div className="hp-set-user-search">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user name, email, role, or department..."
            />
          </div>
          <div className="hp-set-user-role-sel">
            <FormSelect
              id="usrRoleFilter"
              icon="admin_panel_settings"
              value={roleFilter}
              placeholder="All Roles"
              options={roleOptions}
              onChange={(e) => setRoleFilter(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <SettingsEmptyState variant="no-users" compact />
        ) : (
          <>
            <div className="hp-set-desktop-table">
              <TableScrollShell
                metaLeft={
                  <span>
                    Showing <strong>{filtered.length}</strong> of <strong>{users.length}</strong> users
                  </span>
                }
              >
                <table className="hp-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Role</th>
                      <th>Department</th>
                      <th>Last Login</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((usr) => (
                      <tr key={usr.id}>
                        <td>
                          <div className="hp-set-user-cell">
                            <span className="hp-set-user-avatar">{getInitials(usr.fullName)}</span>
                            <div>
                              <div className="hp-set-user-name">{usr.fullName}</div>
                              <div className="hp-set-user-email">{usr.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <Badge tone="blue">{usr.role}</Badge>
                        </td>
                        <td>{usr.department}</td>
                        <td>{usr.lastLogin}</td>
                        <td>
                          <Badge
                            tone={
                              usr.status === 'Active'
                                ? 'green'
                                : usr.status === 'Pending'
                                ? 'amber'
                                : 'gray'
                            }
                          >
                            {usr.status}
                          </Badge>
                        </td>
                        <td>
                          <div className="hp-set-tbl-actions">
                            <button
                              type="button"
                              className="hp-set-icon-btn"
                              title="View User"
                              onClick={() => setViewUser(usr)}
                            >
                              <span className="material-symbols-outlined">visibility</span>
                            </button>
                            <button
                              type="button"
                              className="hp-set-icon-btn"
                              title="Edit User"
                              onClick={() => openEdit(usr)}
                            >
                              <span className="material-symbols-outlined">edit</span>
                            </button>
                            <button
                              type="button"
                              className="hp-set-icon-btn"
                              title={usr.status === 'Active' ? 'Deactivate' : 'Activate'}
                              onClick={() => onToggleUserStatus(usr.id)}
                            >
                              <span className="material-symbols-outlined">
                                {usr.status === 'Active' ? 'person_off' : 'how_to_reg'}
                              </span>
                            </button>
                            {usr.status === 'Pending' && (
                              <button
                                type="button"
                                className="hp-set-icon-btn"
                                title="Resend Invitation"
                                onClick={() =>
                                  onShowToast(
                                    `Invitation queued for ${usr.email} (SMTP email relay not yet connected).`,
                                    'info'
                                  )
                                }
                              >
                                <span className="material-symbols-outlined">send</span>
                              </button>
                            )}
                            <button
                              type="button"
                              className="hp-set-icon-btn is-danger"
                              title="Remove User"
                              onClick={() => setDeleteTarget(usr)}
                            >
                              <span className="material-symbols-outlined">delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TableScrollShell>
            </div>

            <div className="hp-set-mobile-cards">
              {filtered.map((usr) => (
                <div key={usr.id} className="hp-set-mobile-card">
                  <div className="hp-set-mobile-head">
                    <div>
                      <strong>{usr.fullName}</strong>
                      <small>{usr.email}</small>
                    </div>
                    <Badge
                      tone={
                        usr.status === 'Active'
                          ? 'green'
                          : usr.status === 'Pending'
                          ? 'amber'
                          : 'gray'
                      }
                    >
                      {usr.status}
                    </Badge>
                  </div>
                  <div className="hp-set-mobile-meta">
                    <span>{usr.role}</span> · <span>{usr.department}</span>
                  </div>
                  <div className="hp-set-mobile-actions">
                    <Button type="button" size="sm" variant="glass" onClick={() => openEdit(usr)}>
                      Edit
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      onClick={() => setDeleteTarget(usr)}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </GlassCard>

      {/* Add / Edit User Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingUser ? `Edit User · ${editingUser.fullName}` : 'Add Portal User'}
        icon="person_add"
      >
        <form className="hp-set-modal-form" onSubmit={handleSaveUser}>
          <FormInput
            id="usrFullName"
            label="Full Name *"
            icon="person"
            value={form.fullName}
            onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
            error={errors.fullName}
          />
          <FormInput
            id="usrEmail"
            type="email"
            label="Email Address *"
            icon="mail"
            value={form.email}
            onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            error={errors.email}
          />
          <FormInput
            id="usrPhone"
            label="Phone Number *"
            icon="call"
            value={form.phone}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
            error={errors.phone}
          />
          <div className="hp-set-form-grid">
            <FormSelect
              id="usrDept"
              label="Department"
              icon="domain"
              value={form.department}
              options={deptOptions}
              onChange={(e) => setForm((p) => ({ ...p, department: e.target.value }))}
            />
            <FormSelect
              id="usrRole"
              label="Role"
              icon="admin_panel_settings"
              value={form.role}
              options={roleOptions}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
            />
          </div>
          <FormSelect
            id="usrStatus"
            label="Account Status"
            icon="flag"
            value={form.status}
            options={['Pending', 'Active', 'Inactive']}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
          />
          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon="save">
              {editingUser ? 'Save User' : 'Add to Directory'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View User Modal */}
      <Modal
        isOpen={Boolean(viewUser)}
        onClose={() => setViewUser(null)}
        title={`User Details · ${viewUser?.fullName || ''}`}
        icon="badge"
      >
        {viewUser && (
          <div className="hp-set-user-view">
            <dl className="hp-set-dl">
              <div>
                <dt>User ID</dt>
                <dd>{viewUser.id}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{viewUser.role}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{viewUser.email}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{viewUser.phone}</dd>
              </div>
              <div>
                <dt>Department</dt>
                <dd>{viewUser.department}</dd>
              </div>
              <div>
                <dt>Account Status</dt>
                <dd>{viewUser.status}</dd>
              </div>
              <div>
                <dt>Last Login</dt>
                <dd>{viewUser.lastLogin}</dd>
              </div>
              <div>
                <dt>Provisioning Note</dt>
                <dd>{viewUser.invitationNote}</dd>
              </div>
            </dl>
          </div>
        )}
      </Modal>

      {/* Confirm Remove User */}
      <SettingsConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Remove User · ${deleteTarget?.fullName || ''}`}
        icon="person_remove"
        confirmVariant="danger"
        confirmLabel="Remove User"
        message={`Remove ${deleteTarget?.fullName} (${deleteTarget?.email}) from the portal user directory?`}
        onConfirm={() => {
          if (deleteTarget) onRemoveUser(deleteTarget.id);
        }}
      />
    </div>
  );
};

export default UserManagementSettings;
