/* eslint-disable react/prop-types */
import { useState } from 'react';
import { InfoCard } from '../../../shared/components/cards';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import {
  FormInput,
  FormSelect,
  FormTextarea,
} from '../../../shared/components/formelements';
import { ConfirmDialog, Modal } from '../../../shared/components/modals';

const emptyBranch = {
  name: '',
  address: '',
  phone: '',
  email: '',
  status: 'Active',
};

const LocationInformation = ({ data, errors = {}, onChange, onNotify }) => {
  const [branchModalOpen, setBranchModalOpen] = useState(false);
  const [editingBranchId, setEditingBranchId] = useState(null);
  const [branchForm, setBranchForm] = useState(emptyBranch);
  const [branchErrs, setBranchErrs] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const branches = data.branches || [];

  const handleField = (e) => {
    const { name, value } = e.target;
    onChange({ [name]: value });
  };

  const mapQuery = encodeURIComponent(
    [data.address, data.area, data.city, data.state, data.pinCode, data.country]
      .filter(Boolean)
      .join(', ') || 'Bengaluru, Karnataka, India'
  );

  const openAddBranch = () => {
    setEditingBranchId(null);
    setBranchForm(emptyBranch);
    setBranchErrs({});
    setBranchModalOpen(true);
  };

  const openEditBranch = (branch) => {
    setEditingBranchId(branch.id);
    setBranchForm({
      name: branch.name,
      address: branch.address,
      phone: branch.phone,
      email: branch.email,
      status: branch.status || 'Active',
    });
    setBranchErrs({});
    setBranchModalOpen(true);
  };

  const handleSaveBranch = (e) => {
    e.preventDefault();
    const errs = {};
    if (!branchForm.name.trim()) errs.name = 'Branch name is required';
    if (!branchForm.address.trim()) errs.address = 'Branch address is required';
    if (!branchForm.phone.trim()) errs.phone = 'Contact number is required';
    if (Object.keys(errs).length > 0) {
      setBranchErrs(errs);
      return;
    }

    if (editingBranchId) {
      onChange({
        branches: branches.map((b) =>
          b.id === editingBranchId ? { ...b, ...branchForm } : b
        ),
      });
      onNotify?.('Branch updated. Click Save Changes to persist.', 'info');
    } else {
      onChange({
        branches: [
          ...branches,
          { id: `br-${Date.now()}`, ...branchForm },
        ],
      });
      onNotify?.('New branch added. Click Save Changes to persist.', 'info');
    }
    setBranchModalOpen(false);
  };

  const handleDeleteBranch = (id) => {
    onChange({
      branches: branches.filter((b) => b.id !== id),
    });
    onNotify?.('Branch removed.', 'info');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
      <div className="hp-prof-loc-grid">
        {/* Location Details Form */}
        <InfoCard title="Primary Campus Location" icon="location_on">
          <div className="hp-prof-section-form">
            <div className="hp-grid-3">
              <FormInput
                id="locCountry"
                name="country"
                label="Country *"
                icon="public"
                value={data.country || ''}
                onChange={handleField}
              />
              <FormInput
                id="locState"
                name="state"
                label="State *"
                icon="map"
                value={data.state || ''}
                onChange={handleField}
                error={errors.state}
              />
              <FormInput
                id="locCity"
                name="city"
                label="City *"
                icon="location_city"
                value={data.city || ''}
                onChange={handleField}
                error={errors.city}
              />
            </div>

            <div className="hp-grid-3">
              <FormInput
                id="locArea"
                name="area"
                label="Area / Locality"
                icon="signpost"
                value={data.area || ''}
                onChange={handleField}
              />
              <FormInput
                id="locPin"
                name="pinCode"
                label="PIN Code *"
                icon="pin_drop"
                value={data.pinCode || ''}
                onChange={handleField}
                error={errors.pinCode}
              />
              <FormInput
                id="locLandmark"
                name="landmark"
                label="Landmark"
                icon="flag"
                value={data.landmark || ''}
                onChange={handleField}
              />
            </div>

            <FormTextarea
              id="locAddress"
              name="address"
              label="Complete Street Address *"
              rows={3}
              value={data.address || ''}
              onChange={handleField}
              error={errors.address}
            />
          </div>
        </InfoCard>

        {/* Map Preview */}
        <InfoCard title="Location Preview" icon="explore">
          <div className="hp-prof-map-wrap">
            <iframe
              title="Hospital Location Map Preview"
              src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
          <p className="hp-prof-map-caption">
            {[data.address, data.city, data.state, data.pinCode]
              .filter(Boolean)
              .join(', ')}
          </p>
        </InfoCard>
      </div>

      {/* Multi-Branch Management */}
      <InfoCard
        title={`Hospital Branches (${branches.length})`}
        icon="hub"
        action={
          <Button type="button" size="sm" icon="add" onClick={openAddBranch}>
            Add New Branch
          </Button>
        }
      >
        {branches.length > 0 ? (
          <div className="hp-prof-branches-grid">
            {branches.map((br) => (
              <GlassCard key={br.id} className="hp-prof-branch-card" interactive>
                <div className="hp-prof-branch-head">
                  <strong>{br.name}</strong>
                  <Badge tone={br.status === 'Active' ? 'green' : 'gray'}>
                    {br.status}
                  </Badge>
                </div>
                <p className="hp-prof-branch-addr">{br.address}</p>
                <div className="hp-prof-branch-meta">
                  <span>
                    <span className="material-symbols-outlined">call</span>
                    {br.phone}
                  </span>
                  {br.email && (
                    <span>
                      <span className="material-symbols-outlined">mail</span>
                      {br.email}
                    </span>
                  )}
                </div>
                <div className="hp-prof-branch-actions">
                  <Button
                    type="button"
                    size="sm"
                    variant="glass"
                    icon="edit"
                    onClick={() => openEditBranch(br)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="danger"
                    icon="delete"
                    onClick={() => setDeleteTarget(br)}
                  >
                    Remove
                  </Button>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <p style={{ color: '#5b78a0', margin: 0, fontSize: '0.88rem' }}>
            No additional branches added yet. Click &quot;Add New Branch&quot; to add another campus.
          </p>
        )}
      </InfoCard>

      {/* Branch Add/Edit Modal */}
      <Modal
        isOpen={branchModalOpen}
        onClose={() => setBranchModalOpen(false)}
        title={editingBranchId ? 'Edit Hospital Branch' : 'Add Hospital Branch'}
        icon="hub"
      >
        <form onSubmit={handleSaveBranch} className="hp-prof-section-form">
          <FormInput
            id="brName"
            label="Branch Name *"
            icon="apartment"
            placeholder="e.g. South City Trauma Wing"
            value={branchForm.name}
            onChange={(e) =>
              setBranchForm((p) => ({ ...p, name: e.target.value }))
            }
            error={branchErrs.name}
          />
          <FormTextarea
            id="brAddr"
            label="Branch Address *"
            rows={2}
            value={branchForm.address}
            onChange={(e) =>
              setBranchForm((p) => ({ ...p, address: e.target.value }))
            }
            error={branchErrs.address}
          />
          <div className="hp-form-grid-2">
            <FormInput
              id="brPhone"
              label="Contact Number *"
              icon="call"
              value={branchForm.phone}
              onChange={(e) =>
                setBranchForm((p) => ({ ...p, phone: e.target.value }))
              }
              error={branchErrs.phone}
            />
            <FormInput
              id="brEmail"
              type="email"
              label="Branch Email"
              icon="mail"
              value={branchForm.email}
              onChange={(e) =>
                setBranchForm((p) => ({ ...p, email: e.target.value }))
              }
            />
          </div>
          <FormSelect
            id="brStatus"
            label="Branch Status"
            options={['Active', 'Inactive']}
            value={branchForm.status}
            onChange={(e) =>
              setBranchForm((p) => ({ ...p, status: e.target.value }))
            }
          />
          <div className="hp-modal-actions">
            <Button
              type="button"
              variant="glass"
              onClick={() => setBranchModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" icon="save">
              {editingBranchId ? 'Save Branch' : 'Add Branch'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => handleDeleteBranch(deleteTarget.id)}
        title="Remove Branch"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from your hospital branches?`
            : ''
        }
        confirmLabel="Remove Branch"
      />
    </div>
  );
};

export default LocationInformation;
