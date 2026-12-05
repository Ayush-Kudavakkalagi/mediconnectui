import { useMemo, useState } from 'react';
import { useHospital } from '../../shared/hooks/useHospital';
import { Badge, Button, GlassCard } from '../../shared/components/ui-elements';
import {
  FileUpload,
  FormInput,
  FormSelect,
  SearchInput,
} from '../../shared/components/formelements';
import { EmptyState } from '../../shared/components/feedback';
import { Modal } from '../../shared/components/modals';
import { getInitials } from '../../shared/utils/formatters';
import './doctors.css';

const availabilityTone = {
  Available: 'green',
  'In Consultation': 'blue',
  'On Leave': 'amber',
};

const emptyDoctor = {
  name: '',
  specialization: 'Cardiology',
  qualification: '',
  experience: '',
  phone: '',
  email: '',
  availability: 'Available',
  avatar: '',
  credentialName: '',
};

const Doctors = () => {
  const { doctors, addDoctor, updateDoctor, toggleDoctorActive } = useHospital();

  const [search, setSearch] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formValues, setFormValues] = useState(emptyDoctor);
  const [errors, setErrors] = useState({});
  const [viewDoctor, setViewDoctor] = useState(null);
  const [avatarFileName, setAvatarFileName] = useState('');

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctors.filter((d) => {
      const matchesQ =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialization.toLowerCase().includes(q) ||
        d.qualification.toLowerCase().includes(q);
      const matchesAvail =
        !availabilityFilter || d.availability === availabilityFilter;
      return matchesQ && matchesAvail;
    });
  }, [doctors, search, availabilityFilter]);

  const openAdd = () => {
    setEditingId(null);
    setFormValues(emptyDoctor);
    setAvatarFileName('');
    setErrors({});
    setFormOpen(true);
  };

  const openEdit = (doc) => {
    setEditingId(doc.id);
    setFormValues({
      name: doc.name,
      specialization: doc.specialization,
      qualification: doc.qualification,
      experience: doc.experience,
      phone: doc.phone,
      email: doc.email,
      availability: doc.availability,
      avatar: doc.avatar || '',
      credentialName: doc.credentialName || '',
    });
    setAvatarFileName(doc.avatar ? 'Profile photo uploaded' : '');
    setErrors({});
    setFormOpen(true);
  };

  const handlePhotoSelect = (file) => {
    setAvatarFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setFormValues((prev) => ({ ...prev, avatar: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = {};
    if (!formValues.name.trim()) errs.name = 'Doctor name is required';
    if (!formValues.qualification.trim())
      errs.qualification = 'Qualifications are required';
    if (!formValues.email.trim()) errs.email = 'Email is required';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    if (editingId) {
      updateDoctor(editingId, formValues);
    } else {
      addDoctor(formValues);
    }
    setFormOpen(false);
  };

  return (
    <>
      <div className="hp-page-header">
        <div>
          <h1 className="hp-page-title">Hospital Doctors</h1>
          <p className="hp-page-subtitle">
            Manage physician profiles, uploaded credentials, availability, and active roster status.
          </p>
        </div>

        <Button icon="person_add" onClick={openAdd}>
          Add Doctor
        </Button>
      </div>

      <GlassCard className="hp-toolbar">
        <div className="hp-toolbar-filters">
          <SearchInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search doctor name, specialty, qualification..."
          />
          <FormSelect
            id="docAvailFilter"
            value={availabilityFilter}
            placeholder="All Availability"
            options={['Available', 'In Consultation', 'On Leave']}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
          />
        </div>
      </GlassCard>

      {filteredDoctors.length > 0 ? (
        <div className="hp-doctors-grid">
          {filteredDoctors.map((doc) => (
            <GlassCard key={doc.id} className="hp-doctor-card" interactive>
              <div className="hp-doctor-head">
                <div className="hp-doctor-avatar">
                  {doc.avatar ? (
                    <img src={doc.avatar} alt={doc.name} />
                  ) : (
                    getInitials(doc.name)
                  )}
                </div>
                <div>
                  <h2 className="hp-doctor-name">{doc.name}</h2>
                  <div className="hp-doctor-spec">{doc.specialization}</div>
                </div>
              </div>

              <div className="hp-doctor-badges">
                <Badge tone={availabilityTone[doc.availability] || 'blue'}>
                  {doc.availability}
                </Badge>
                <Badge tone={doc.active ? 'green' : 'gray'}>
                  {doc.active ? 'Active Profile' : 'Inactive'}
                </Badge>
              </div>

              <div className="hp-doctor-meta">
                <div>
                  <span className="material-symbols-outlined">school</span>
                  <span>{doc.qualification}</span>
                </div>
                <div>
                  <span className="material-symbols-outlined">work_history</span>
                  <span>{doc.experience || 'Experienced'}</span>
                </div>
                <div>
                  <span className="material-symbols-outlined">description</span>
                  <span>{doc.credentialName || 'Credentials on file'}</span>
                </div>
              </div>

              <div className="hp-doctor-actions">
                <Button
                  size="sm"
                  variant="glass"
                  icon="visibility"
                  onClick={() => setViewDoctor(doc)}
                >
                  Details
                </Button>
                <Button
                  size="sm"
                  variant="glass"
                  icon="edit"
                  onClick={() => openEdit(doc)}
                >
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant={doc.active ? 'danger' : 'primary'}
                  icon={doc.active ? 'person_off' : 'check_circle'}
                  onClick={() => toggleDoctorActive(doc.id)}
                >
                  {doc.active ? 'Deactivate' : 'Activate'}
                </Button>
              </div>
            </GlassCard>
          ))}
        </div>
      ) : (
        <GlassCard style={{ padding: '1.5rem' }}>
          <EmptyState
            icon="stethoscope"
            title="No doctors match your filters"
            description="Try adding a doctor profile or resetting your search filters."
          />
        </GlassCard>
      )}

      {/* Add / Edit Doctor Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit Doctor Profile' : 'Add Doctor to Hospital'}
        icon="stethoscope"
        size="lg"
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
          <div className="hp-form-grid-2">
            <FormInput
              id="docName"
              label="Doctor Full Name *"
              icon="person"
              placeholder="e.g. Dr. Rohan Kapoor"
              value={formValues.name}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, name: e.target.value }))
              }
              error={errors.name}
            />
            <FormSelect
              id="docSpec"
              label="Specialization"
              icon="medical_services"
              options={[
                'Cardiology',
                'General Medicine',
                'Orthopedics',
                'Pediatrics',
                'Neurology',
                'Dermatology',
                'Radiology',
              ]}
              value={formValues.specialization}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, specialization: e.target.value }))
              }
            />
          </div>

          <div className="hp-form-grid-2">
            <FormInput
              id="docQual"
              label="Qualifications *"
              icon="school"
              placeholder="e.g. MBBS, MD"
              value={formValues.qualification}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, qualification: e.target.value }))
              }
              error={errors.qualification}
            />
            <FormInput
              id="docExp"
              label="Experience"
              icon="work_history"
              placeholder="e.g. 8 Years"
              value={formValues.experience}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, experience: e.target.value }))
              }
            />
          </div>

          <div className="hp-form-grid-2">
            <FormInput
              id="docEmail"
              label="Email *"
              type="email"
              icon="mail"
              value={formValues.email}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, email: e.target.value }))
              }
              error={errors.email}
            />
            <FormInput
              id="docPhone"
              label="Contact Phone"
              icon="call"
              value={formValues.phone}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, phone: e.target.value }))
              }
            />
          </div>

          <FormSelect
            id="docAvail"
            label="Availability"
            options={['Available', 'In Consultation', 'On Leave']}
            value={formValues.availability}
            onChange={(e) =>
              setFormValues((p) => ({ ...p, availability: e.target.value }))
            }
          />

          <div className="hp-form-grid-2">
            <FileUpload
              id="docAvatarFile"
              label="Profile Photo"
              accept="image/*"
              fileName={avatarFileName}
              hint="PNG or JPG"
              onFileSelect={handlePhotoSelect}
            />
            <FileUpload
              id="docCredentialFile"
              label="Qualifications & Credentials"
              accept=".pdf,.png,.jpg,.jpeg"
              fileName={formValues.credentialName}
              hint="License / Degree PDF"
              onFileSelect={(file) =>
                setFormValues((p) => ({ ...p, credentialName: file.name }))
              }
            />
          </div>

          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setFormOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" icon="save">
              {editingId ? 'Save Profile' : 'Add Doctor'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Doctor Details Modal */}
      <Modal
        isOpen={Boolean(viewDoctor)}
        onClose={() => setViewDoctor(null)}
        title="Doctor Profile Details"
        icon="badge"
      >
        {viewDoctor && (
          <div className="hp-detail-list">
            <div className="hp-detail-item">
              <small>Name</small>
              <strong>{viewDoctor.name}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Specialization</small>
              <strong>{viewDoctor.specialization}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Qualification</small>
              <strong>{viewDoctor.qualification}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Experience</small>
              <strong>{viewDoctor.experience || '—'}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Email</small>
              <strong>{viewDoctor.email}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Phone</small>
              <strong>{viewDoctor.phone || '—'}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Availability</small>
              <strong>{viewDoctor.availability}</strong>
            </div>
            <div className="hp-detail-item">
              <small>Credential File</small>
              <strong>{viewDoctor.credentialName || 'Verified'}</strong>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default Doctors;
