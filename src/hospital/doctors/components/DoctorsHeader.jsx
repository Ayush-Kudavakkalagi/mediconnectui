/* eslint-disable react/prop-types */
import { Button } from '../../../shared/components/ui-elements';

const DoctorsHeader = ({
  totalCount = 0,
  viewMode = 'grid',
  onChangeViewMode,
  onAddNewDoctor,
  onExportCsv,
}) => (
  <div className="hp-page-header hp-doc-header">
    <div>
      <div className="hp-doc-title-row">
        <h1 className="hp-page-title">Doctors</h1>
        <span className="hp-doc-total-chip">
          <span className="material-symbols-outlined" aria-hidden="true">
            stethoscope
          </span>
          {totalCount} Registered Medical Professionals
        </span>
      </div>
      <p className="hp-page-subtitle">
        Manage medical professionals, specializations, departments and consultation schedules.
      </p>
    </div>

    <div className="hp-doc-header-actions">
      <div className="hp-doc-view-switch" role="group" aria-label="Doctor directory view">
        <button
          type="button"
          className={`hp-doc-switch-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
          onClick={() => onChangeViewMode('grid')}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            grid_view
          </span>
          <span>Grid View</span>
        </button>
        <button
          type="button"
          className={`hp-doc-switch-btn ${viewMode === 'list' ? 'is-active' : ''}`}
          onClick={() => onChangeViewMode('list')}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            view_list
          </span>
          <span>List View</span>
        </button>
      </div>

      <Button variant="glass" icon="download" onClick={onExportCsv}>
        Export Doctors
      </Button>
      <Button variant="primary" icon="person_add" onClick={onAddNewDoctor}>
        Add New Doctor
      </Button>
    </div>
  </div>
);

export default DoctorsHeader;
