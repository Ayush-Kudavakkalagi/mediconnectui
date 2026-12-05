/* eslint-disable react/prop-types */

const TAB_CONFIG = [
  { id: 'all', label: 'All Appointments', icon: 'apps' },
  { id: 'today', label: 'Today', icon: 'today' },
  { id: 'upcoming', label: 'Upcoming', icon: 'upcoming' },
  { id: 'completed', label: 'Completed', icon: 'task_alt' },
  { id: 'cancelled', label: 'Cancelled', icon: 'event_busy' },
];

const AppointmentTabs = ({ activeTab, counts = {}, onChangeTab }) => (
  <div className="hp-appt-tabs-shell" role="tablist" aria-label="Appointment status views">
    {TAB_CONFIG.map((tab) => {
      const isActive = activeTab === tab.id;
      const count = counts[tab.id] ?? 0;
      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={isActive}
          className={`hp-appt-tab-btn ${isActive ? 'is-active' : ''}`}
          onClick={() => onChangeTab(tab.id)}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            {tab.icon}
          </span>
          <span>{tab.label}</span>
          <span className="hp-appt-tab-count">{count}</span>
        </button>
      );
    })}
  </div>
);

export default AppointmentTabs;
