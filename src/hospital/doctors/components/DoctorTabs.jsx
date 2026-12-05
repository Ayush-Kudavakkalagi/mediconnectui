/* eslint-disable react/prop-types */
import { FormSelect } from '../../../shared/components/formelements';

const TAB_ITEMS = [
  { id: 'all', label: 'All Doctors', icon: 'groups' },
  { id: 'available', label: 'Available Today', icon: 'event_available' },
  { id: 'on_leave', label: 'On Leave', icon: 'event_busy' },
  { id: 'inactive', label: 'Inactive', icon: 'pause_circle' },
];

const DoctorTabs = ({
  activeTab,
  counts = {},
  onChangeTab,
  departments = [],
  quickDepartment,
  onQuickDepartmentChange,
}) => (
  <div className="hp-doc-tabs-bar">
    <div className="hp-doc-tabs-shell" role="tablist" aria-label="Doctor directory sections">
      {TAB_ITEMS.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`hp-doc-tab-btn ${isActive ? 'is-active' : ''}`}
            onClick={() => onChangeTab(tab.id)}
          >
            <span className="material-symbols-outlined" aria-hidden="true">
              {tab.icon}
            </span>
            <span>{tab.label}</span>
            <span className="hp-doc-tab-count">{counts[tab.id] ?? 0}</span>
          </button>
        );
      })}
    </div>

    <div className="hp-doc-quick-dept">
      <FormSelect
        id="quickDeptBrowse"
        icon="domain"
        value={quickDepartment}
        placeholder="Browse by Department"
        options={departments}
        onChange={(e) => onQuickDepartmentChange(e.target.value)}
      />
    </div>
  </div>
);

export default DoctorTabs;
