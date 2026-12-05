/* eslint-disable react/prop-types */

const TAB_ITEMS = [
  { id: 'all', label: 'All Patients', icon: 'groups' },
  { id: 'active', label: 'Active', icon: 'verified' },
  { id: 'new', label: 'New Patients', icon: 'person_add' },
  { id: 'followup', label: 'Follow-up', icon: 'event_upcoming' },
  { id: 'inactive', label: 'Inactive', icon: 'pause_circle' },
];

const PatientTabs = ({ activeTab, counts = {}, onChangeTab }) => (
  <div className="hp-pat-tabs-shell" role="tablist" aria-label="Patient categories">
    {TAB_ITEMS.map((tab) => {
      const isActive = activeTab === tab.id;
      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={isActive}
          className={`hp-pat-tab-btn ${isActive ? 'is-active' : ''}`}
          onClick={() => onChangeTab(tab.id)}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            {tab.icon}
          </span>
          <span>{tab.label}</span>
          <span className="hp-pat-tab-count">{counts[tab.id] ?? 0}</span>
        </button>
      );
    })}
  </div>
);

export default PatientTabs;
