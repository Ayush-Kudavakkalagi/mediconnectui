/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { InfoCard } from '../../../shared/components/cards';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormInput, SearchInput } from '../../../shared/components/formelements';
import { EmptyState } from '../../../shared/components/feedback';
import { ConfirmDialog, Modal } from '../../../shared/components/modals';

const emptyDept = { name: '', head: '', beds: '' };

const HospitalDepartments = ({ data, onChange, onNotify }) => {
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deptForm, setDeptForm] = useState(emptyDept);
  const [deptError, setDeptError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const departments = useMemo(() => data.departments || [], [data.departments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return departments;
    return departments.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        String(d.head || '').toLowerCase().includes(q)
    );
  }, [departments, search]);

  const openAdd = () => {
    setEditingId(null);
    setDeptForm(emptyDept);
    setDeptError('');
    setModalOpen(true);
  };

  const openEdit = (dept) => {
    setEditingId(dept.id);
    setDeptForm({
      name: dept.name,
      head: dept.head || '',
      beds: dept.beds ? String(dept.beds) : '',
    });
    setDeptError('');
    setModalOpen(true);
  };

  const handleSaveDept = (e) => {
    e.preventDefault();
    if (!deptForm.name.trim()) {
      setDeptError('Department name is required.');
      return;
    }

    if (editingId) {
      onChange({
        departments: departments.map((d) =>
          d.id === editingId
            ? {
                ...d,
                name: deptForm.name.trim(),
                head: deptForm.head.trim(),
                beds: deptForm.beds ? Number(deptForm.beds) : d.beds,
              }
            : d
        ),
      });
      onNotify?.('Department updated.', 'info');
    } else {
      onChange({
        departments: [
          {
            id: `dept-${Date.now()}`,
            name: deptForm.name.trim(),
            head: deptForm.head.trim() || 'Assigned Lead',
            beds: deptForm.beds ? Number(deptForm.beds) : 12,
            active: true,
          },
          ...departments,
        ],
      });
      onNotify?.('Custom department added.', 'info');
    }
    setModalOpen(false);
  };

  const toggleActive = (id) => {
    onChange({
      departments: departments.map((d) =>
        d.id === id ? { ...d, active: !d.active } : d
      ),
    });
  };

  const removeDepartment = (id) => {
    onChange({
      departments: departments.filter((d) => d.id !== id),
    });
    onNotify?.('Department removed.', 'info');
  };

  return (
    <InfoCard
      title={`Departments & Specialties (${departments.filter((d) => d.active).length} Active)`}
      icon="medical_services"
      action={
        <Button type="button" size="sm" icon="add" onClick={openAdd}>
          Add Department
        </Button>
      }
    >
      <div className="hp-prof-dept-toolbar">
        <SearchInput
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search departments or head physician..."
        />
      </div>

      {filtered.length > 0 ? (
        <div className="hp-prof-dept-grid">
          {filtered.map((dept) => (
            <GlassCard
              key={dept.id}
              className={`hp-prof-dept-card ${!dept.active ? 'is-inactive' : ''}`}
              interactive
            >
              <div className="hp-prof-dept-head">
                <strong>{dept.name}</strong>
                <Badge tone={dept.active ? 'green' : 'gray'}>
                  {dept.active ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <div className="hp-prof-dept-meta">
                <span>Head: {dept.head || 'Unassigned'}</span>
                <span>Allocated Beds: {dept.beds || 0}</span>
              </div>
              <div className="hp-prof-dept-actions">
                <Button
                  type="button"
                  size="sm"
                  variant="glass"
                  icon="edit"
                  onClick={() => openEdit(dept)}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="glass"
                  icon={dept.active ? 'pause_circle' : 'play_circle'}
                  onClick={() => toggleActive(dept.id)}
                >
                  {dept.active ? 'Deactivate' : 'Activate'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="danger"
                  icon="delete"
                  onClick={() => setDeleteTarget(dept)}
                >
                  Remove
                </Button>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState
          icon="medical_services"
          title="No matching departments"
          description="Search with another keyword or add a custom department."
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Department' : 'Add Custom Department'}
        icon="medical_services"
      >
        <form onSubmit={handleSaveDept} className="hp-prof-section-form">
          <FormInput
            id="deptName"
            label="Department Name *"
            icon="medical_services"
            placeholder="e.g. Pulmonology & Critical Care"
            value={deptForm.name}
            onChange={(e) => {
              setDeptForm((p) => ({ ...p, name: e.target.value }));
              if (deptError) setDeptError('');
            }}
            error={deptError}
          />
          <div className="hp-form-grid-2">
            <FormInput
              id="deptHead"
              label="Department Head"
              icon="stethoscope"
              placeholder="e.g. Dr. Aditi Rao"
              value={deptForm.head}
              onChange={(e) =>
                setDeptForm((p) => ({ ...p, head: e.target.value }))
              }
            />
            <FormInput
              id="deptBeds"
              type="number"
              min="0"
              label="Dedicated Beds"
              icon="bed"
              placeholder="e.g. 20"
              value={deptForm.beds}
              onChange={(e) =>
                setDeptForm((p) => ({ ...p, beds: e.target.value }))
              }
            />
          </div>
          <div className="hp-modal-actions">
            <Button
              type="button"
              variant="glass"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" icon="save">
              {editingId ? 'Save Department' : 'Add Department'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => removeDepartment(deleteTarget.id)}
        title="Remove Department"
        message={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from your hospital specialties?`
            : ''
        }
        confirmLabel="Remove"
      />
    </InfoCard>
  );
};

export default HospitalDepartments;
