/* eslint-disable react/prop-types */

const ApplicantTabs = ({ activeTab = 'all', onChangeTab, counts = {} }) => {
  const tabs = [
    { key: 'all', label: 'All Applicants', count: counts.all ?? 0 },
    { key: 'New', label: 'New', count: counts.New ?? 0 },
    { key: 'Under Review', label: 'Under Review', count: counts['Under Review'] ?? 0 },
    { key: 'Shortlisted', label: 'Shortlisted', count: counts.Shortlisted ?? 0 },
    { key: 'Interview Scheduled', label: 'Interview Scheduled', count: counts['Interview Scheduled'] ?? 0 },
    { key: 'Selected', label: 'Selected', count: counts.Selected ?? 0 },
    { key: 'Rejected', label: 'Rejected', count: counts.Rejected ?? 0 },
  ];

  return (
    <div className="hp-vac-tabs-shell" role="tablist" aria-label="Applicant status filter tabs">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`hp-vac-tab-btn ${isActive ? 'is-active' : ''}`}
            onClick={() => onChangeTab(tab.key)}
          >
            <span>{tab.label}</span>
            <span className="hp-vac-tab-count">{tab.count}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ApplicantTabs;
