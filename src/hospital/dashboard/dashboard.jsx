import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useHospital } from '../../shared/hooks/useHospital';
import { ActivityItem, InfoCard, StatCard } from '../../shared/components/cards';
import { Button } from '../../shared/components/ui-elements';
import { Modal } from '../../shared/components/modals';
import { FileUpload, FormInput } from '../../shared/components/formelements';
import hospitalBanner3d from '../../assets/hospital-banner-3d.jpg';
import './dashboard.css';

const HospitalDashboard = () => {
  const navigate = useNavigate();
  const {
    hospitalProfile,
    patients,
    appointments,
    doctors,
    bedStats,
    updateWardsBeds,
    activities,
    showToast,
  } = useHospital();

  const [showAllActivities, setShowAllActivities] = useState(false);
  const [bedModalOpen, setBedModalOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [draftWards, setDraftWards] = useState(bedStats.wards);
  const [docTitle, setDocTitle] = useState('');
  const [docFileName, setDocFileName] = useState('');

  const adminName =
    hospitalProfile.adminName || hospitalProfile.name || 'Hospital Admin';

  const totalPatientsCount = 1244 + patients.length;
  const appointmentsTodayCount = 243 + appointments.length;
  const activeDoctorsCount = 82 + doctors.filter((d) => d.active).length;

  const visibleActivities = showAllActivities
    ? activities
    : activities.slice(0, 4);

  const openBedModal = () => {
    setDraftWards(bedStats.wards);
    setBedModalOpen(true);
  };

  const handleSaveBeds = (e) => {
    e.preventDefault();
    updateWardsBeds(draftWards);
    setBedModalOpen(false);
  };

  const handleUploadDoc = (e) => {
    e.preventDefault();
    if (!docTitle.trim() || !docFileName) {
      showToast('Please enter a document title and select a file.', 'error');
      return;
    }
    showToast(`Document "${docTitle}" uploaded successfully!`);
    setDocTitle('');
    setDocFileName('');
    setUploadModalOpen(false);
  };

  return (
    <>
      {/* Welcome Section */}
      <section className="hp-dash-welcome">
        <span className="hp-dash-badge">
          <span className="material-symbols-outlined">ecg_heart</span>
          Hospital Dashboard
        </span>
        <h1 className="hp-dash-greeting">Welcome back, {adminName}! 👋</h1>
        <p className="hp-dash-sub">
          Here&apos;s what&apos;s happening with {hospitalProfile.name || 'your hospital'} today.
        </p>
      </section>

      {/* 4 Glass Statistic Cards (No Charts or Graphs) */}
      <section className="hp-dash-stats-grid" aria-label="Hospital statistics">
        <StatCard
          label="Total Patients"
          value={totalPatientsCount.toLocaleString('en-IN')}
          trend="+12%"
          icon="apartment"
          tone="blue"
        />
        <StatCard
          label="Appointments Today"
          value={appointmentsTodayCount.toLocaleString('en-IN')}
          trend="+8%"
          icon="calendar_month"
          tone="purple"
        />
        <StatCard
          label="Total Doctors"
          value={activeDoctorsCount.toLocaleString('en-IN')}
          trend="+5%"
          icon="stethoscope"
          tone="green"
        />
        <StatCard
          label="Available Beds"
          value={bedStats.availableBeds.toLocaleString('en-IN')}
          trend="+10%"
          icon="bed"
          tone="amber"
        />
      </section>

      {/* Recent Activities & Quick Actions */}
      <section className="hp-dash-middle-grid">
        <InfoCard
          title="Recent Activities"
          icon="campaign"
          action={
            <button
              type="button"
              className="hp-view-all-btn"
              onClick={() => setShowAllActivities((prev) => !prev)}
            >
              {showAllActivities ? 'Show Less' : 'View All'}
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          }
        >
          <div>
            {visibleActivities.map((item) => (
              <ActivityItem
                key={item.id}
                icon={item.icon}
                tone={item.tone}
                title={item.title}
                subtitle={item.subtitle}
                time={item.time}
              />
            ))}
          </div>
        </InfoCard>

        <InfoCard title="Quick Actions" icon="star">
          <div className="hp-quick-actions-grid">
            <button
              type="button"
              className="hp-quick-tile tone-blue"
              onClick={() => navigate('/HospDashboard/appointments')}
            >
              <span className="hp-quick-tile-icon" aria-hidden="true">
                <span className="material-symbols-outlined">calendar_add_on</span>
              </span>
              <span>Book Appointment</span>
            </button>

            <button
              type="button"
              className="hp-quick-tile tone-green"
              onClick={() => navigate('/HospDashboard/patients')}
            >
              <span className="hp-quick-tile-icon" aria-hidden="true">
                <span className="material-symbols-outlined">person_add</span>
              </span>
              <span>Add Patient</span>
            </button>

            <button
              type="button"
              className="hp-quick-tile tone-purple"
              onClick={() => navigate('/HospDashboard/reports')}
            >
              <span className="hp-quick-tile-icon" aria-hidden="true">
                <span className="material-symbols-outlined">description</span>
              </span>
              <span>Generate Report</span>
            </button>

            <button
              type="button"
              className="hp-quick-tile is-wide tone-amber"
              onClick={() => setUploadModalOpen(true)}
            >
              <span className="hp-quick-tile-icon" aria-hidden="true">
                <span className="material-symbols-outlined">cloud_upload</span>
              </span>
              <span>Upload Document</span>
            </button>

            <button
              type="button"
              className="hp-quick-tile is-wide tone-teal"
              onClick={openBedModal}
            >
              <span className="hp-quick-tile-icon" aria-hidden="true">
                <span className="material-symbols-outlined">bed</span>
              </span>
              <span>Manage Beds</span>
            </button>
          </div>
        </InfoCard>
      </section>

      {/* Bottom Promotional Banner */}
      <section className="hp-promo-banner">
        <div className="hp-promo-left">
          <div className="hp-promo-img-wrap">
            <img
              src={hospitalBanner3d}
              alt="Modern MediConnect partner hospital"
            />
          </div>
          <div>
            <h2 className="hp-promo-title">
              Better Healthcare for a Healthier Tomorrow
            </h2>
            <p className="hp-promo-sub">Together for a healthier community.</p>
          </div>
        </div>

        <Link to="/HospDashboard/profile" className="hp-btn hp-btn-primary">
          <span>Learn More</span>
          <span className="material-symbols-outlined">arrow_forward</span>
        </Link>
      </section>

      {/* Manage Beds Modal */}
      <Modal
        isOpen={bedModalOpen}
        onClose={() => setBedModalOpen(false)}
        title="Manage Ward Bed Availability"
        icon="bed"
      >
        <form onSubmit={handleSaveBeds} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {draftWards.map((ward, idx) => (
            <div className="hp-bed-ward-row" key={ward.name}>
              <div>
                <strong>{ward.name}</strong>
                <small>Total Capacity: {ward.total} beds</small>
              </div>
              <input
                type="number"
                min="0"
                max={ward.total}
                className="hp-bed-input"
                aria-label={`${ward.name} available beds`}
                value={ward.available}
                onChange={(e) => {
                  const val = Math.max(0, Math.min(ward.total, Number(e.target.value) || 0));
                  setDraftWards((prev) =>
                    prev.map((w, i) => (i === idx ? { ...w, available: val } : w))
                  );
                }}
              />
            </div>
          ))}
          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setBedModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" icon="save">
              Update Bed Status
            </Button>
          </div>
        </form>
      </Modal>

      {/* Upload Document Modal */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload Hospital Document"
        icon="cloud_upload"
      >
        <form onSubmit={handleUploadDoc} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <FormInput
            id="quickDocTitle"
            label="Document Title"
            icon="description"
            placeholder="e.g. NABH Accreditation Certificate"
            value={docTitle}
            onChange={(e) => setDocTitle(e.target.value)}
            required
          />
          <FileUpload
            id="quickDocFile"
            label="Select Document"
            accept=".pdf,.png,.jpg,.jpeg,.docx"
            fileName={docFileName}
            onFileSelect={(file) => setDocFileName(file.name)}
          />
          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setUploadModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" icon="cloud_upload">
              Upload Document
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default HospitalDashboard;
