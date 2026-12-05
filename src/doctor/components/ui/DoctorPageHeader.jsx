/* eslint-disable react/prop-types */
const DoctorPageHeader = ({ title, subtitle, actions, badges }) => (
  <header className="dp-page-header">
    <div>
      {badges && <div style={{ marginBottom: '0.35rem', display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>{badges}</div>}
      <h1 className="dp-page-title">{title}</h1>
      {subtitle && <p className="dp-page-subtitle">{subtitle}</p>}
    </div>
    {actions && <div style={{ display: 'flex', gap: '0.55rem', flexWrap: 'wrap' }}>{actions}</div>}
  </header>
);

export default DoctorPageHeader;
