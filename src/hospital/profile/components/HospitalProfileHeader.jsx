const HospitalProfileHeader = () => (
  <div className="hp-prof-header-wrap">
    <div className="hp-page-header">
      <div className="hp-prof-title-block">
        <div className="hp-prof-heading-row">
          <span className="hp-prof-title-icon" aria-hidden="true">
            <span className="material-symbols-outlined">local_hospital</span>
          </span>
          <div>
            <h1 className="hp-page-title">Hospital Profile</h1>
            <p className="hp-page-subtitle">
              Manage your hospital information, branding, facilities and public presence on MediConnect.
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default HospitalProfileHeader;
