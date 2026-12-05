/* eslint-disable react/prop-types */
import { InfoCard } from '../../../shared/components/cards';
import { AlertMessage } from '../../../shared/components/feedback';
import { FormInput } from '../../../shared/components/formelements';

const HospitalAdministration = ({ data, errors = {}, onChange }) => {
  const handleField = (e) => {
    const { name, value } = e.target;
    onChange({ [name]: value });
  };

  return (
    <InfoCard title="Hospital Administration & Key Personnel" icon="admin_panel_settings">
      <AlertMessage type="info">
        Administrative and HR contacts are stored separately from your public hospital reception contact details.
      </AlertMessage>

      <div className="hp-prof-section-form">
        <div className="hp-form-grid-2">
          <FormInput
            id="adminNameField"
            name="adminName"
            label="Hospital Administrator Name *"
            icon="person"
            placeholder="e.g. Dr. Rajesh Kumar"
            value={data.adminName || ''}
            onChange={handleField}
            error={errors.adminName}
          />
          <FormInput
            id="adminEmailField"
            name="adminEmail"
            type="email"
            label="Administrator Email *"
            icon="mail"
            placeholder="admin@hospital.com"
            value={data.adminEmail || ''}
            onChange={handleField}
            error={errors.adminEmail}
          />
        </div>

        <div className="hp-form-grid-2">
          <FormInput
            id="adminPhoneField"
            name="adminNumber"
            type="tel"
            label="Administrator Contact Number"
            icon="call"
            placeholder="+91 98765 43210"
            value={data.adminNumber || ''}
            onChange={handleField}
          />
          <FormInput
            id="medDirectorField"
            name="medicalDirector"
            label="Medical Director Name"
            icon="stethoscope"
            placeholder="e.g. Dr. Arvind Kulkarni"
            value={data.medicalDirector || ''}
            onChange={handleField}
          />
        </div>

        <div className="hp-form-grid-2">
          <FormInput
            id="medSuperField"
            name="medicalSuperintendent"
            label="Medical Superintendent Name"
            icon="clinical_notes"
            placeholder="e.g. Dr. Meenakshi Rao"
            value={data.medicalSuperintendent || ''}
            onChange={handleField}
          />
          <FormInput
            id="hrNameField"
            name="hrManagerName"
            label="HR Manager Name"
            icon="badge"
            placeholder="e.g. Priya Deshmukh"
            value={data.hrManagerName || ''}
            onChange={handleField}
          />
        </div>

        <div className="hp-form-grid-2">
          <FormInput
            id="hrEmailField"
            name="hrEmail"
            type="email"
            label="HR Department Email"
            icon="mail"
            placeholder="hr@hospital.com"
            value={data.hrEmail || ''}
            onChange={handleField}
          />
          <FormInput
            id="hrPhoneField"
            name="hrNumber"
            type="tel"
            label="HR Department Contact Number"
            icon="call"
            placeholder="+91 98450 66778"
            value={data.hrNumber || ''}
            onChange={handleField}
          />
        </div>
      </div>
    </InfoCard>
  );
};

export default HospitalAdministration;
