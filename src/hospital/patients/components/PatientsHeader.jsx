/* eslint-disable react/prop-types */
import { Button } from '../../../shared/components/ui-elements';

const PatientsHeader = ({ onAddNewPatient, onExportCsv }) => (
  <div className="hp-page-header hp-pat-header">
    <div>
      <h1 className="hp-page-title">Patients</h1>
      <p className="hp-page-subtitle">
        Manage patient profiles, registrations, medical information and healthcare records.
      </p>
    </div>

    <div className="hp-pat-header-actions">
      <Button variant="glass" icon="download" onClick={onExportCsv}>
        Export Patients
      </Button>
      <Button variant="primary" icon="person_add" onClick={onAddNewPatient}>
        Add New Patient
      </Button>
    </div>
  </div>
);

export default PatientsHeader;
