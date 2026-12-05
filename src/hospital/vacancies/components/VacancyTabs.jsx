/* eslint-disable react/prop-types */

const VacancyTabs = ({
  activeTab = 'all',
  onChangeTab,
  counts = {},
  viewMode = 'grid',
  onChangeViewMode,
}) => {
  const tabs = [
    { key: 'all', label: 'All Vacancies', count: counts.all ?? 0, icon: 'apps' },
    { key: 'Published', label: 'Published', count: counts.Published ?? 0, icon: 'podcasts' },
    { key: 'Draft', label: 'Drafts', count: counts.Draft ?? 0, icon: 'edit_document' },
    { key: 'Closed', label: 'Closed', count: counts.Closed ?? 0, icon: 'lock' },
    { key: 'Archived', label: 'Archived', count: counts.Archived ?? 0, icon: 'inventory_2' },
  ];

  return (
    <div className="hp-vac-tabs-bar">
      <div className="hp-vac-tabs-shell" role="tablist" aria-label="Vacancy status views">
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
              <span className="material-symbols-outlined" aria-hidden="true">
                {tab.icon}
              </span>
              <span>{tab.label}</span>
              <span className="hp-vac-tab-count">{tab.count}</span>
            </button>
          );
        })}
      </div>

      <div className="hp-vac-view-switch" role="group" aria-label="Vacancy layout mode">
        <button
          type="button"
          className={`hp-vac-switch-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
          onClick={() => onChangeViewMode('grid')}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            grid_view
          </span>
          <span>Grid View</span>
        </button>
        <button
          type="button"
          className={`hp-vac-switch-btn ${viewMode === 'list' ? 'is-active' : ''}`}
          onClick={() => onChangeViewMode('list')}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            view_list
          </span>
          <span>List View</span>
        </button>
      </div>
    </div>
  );
};

export default VacancyTabs;
