/* eslint-disable react/prop-types */
import { InfoCard } from '../../../shared/components/cards';
import {
  FormInput,
  FormSelect,
  FormTextarea,
} from '../../../shared/components/formelements';
import {
  HOSPITAL_TYPES,
  OWNERSHIP_TYPES,
} from '../../../shared/services/hospitalProfileService';

const BasicInformation = ({ data, errors = {}, onChange }) => {
  const handleField = (e) => {
    const { name, value } = e.target;
    onChange({ [name]: value });
  };

  return (
    <InfoCard title="Basic Information" icon="apartment">
      <div className="hp-prof-section-form">
        <div className="hp-form-grid-2">
          <FormInput
            id="basicHospName"
            name="name"
            label="Hospital Name *"
            icon="apartment"
            placeholder="Enter official hospital name"
            value={data.name || ''}
            onChange={handleField}
            error={errors.name}
          />
          <FormInput
            id="basicRegNo"
            name="registrationId"
            label="Hospital Registration Number *"
            icon="badge"
            placeholder="e.g. MC-REG-2026-842"
            value={data.registrationId || ''}
            onChange={handleField}
            error={errors.registrationId}
          />
        </div>

        <div className="hp-grid-3">
          <FormSelect
            id="basicHospType"
            name="hospitalType"
            label="Hospital Type *"
            icon="local_hospital"
            placeholder="Select hospital type"
            options={HOSPITAL_TYPES}
            value={data.hospitalType || ''}
            onChange={handleField}
            error={errors.hospitalType}
          />
          <FormSelect
            id="basicOwnership"
            name="ownershipType"
            label="Hospital Ownership Type *"
            icon="domain"
            placeholder="Select ownership type"
            options={OWNERSHIP_TYPES}
            value={data.ownershipType || ''}
            onChange={handleField}
            error={errors.ownershipType}
          />
          <FormInput
            id="basicEstablished"
            name="yearEstablished"
            type="number"
            min="1850"
            max="2026"
            label="Year Established"
            icon="calendar_today"
            placeholder="e.g. 2014"
            value={data.yearEstablished || ''}
            onChange={handleField}
            error={errors.yearEstablished}
          />
        </div>

        <div className="hp-grid-3">
          <FormInput
            id="basicBeds"
            name="totalBeds"
            type="number"
            min="1"
            label="Number of Beds"
            icon="bed"
            placeholder="e.g. 220"
            value={data.totalBeds || ''}
            onChange={handleField}
          />
          <FormInput
            id="basicDoctors"
            name="totalDoctors"
            type="number"
            min="1"
            label="Number of Doctors"
            icon="stethoscope"
            placeholder="e.g. 85"
            value={data.totalDoctors || ''}
            onChange={handleField}
          />
          <FormInput
            id="basicEmployees"
            name="totalEmployees"
            type="number"
            min="1"
            label="Number of Employees"
            icon="groups"
            placeholder="e.g. 420"
            value={data.totalEmployees || ''}
            onChange={handleField}
          />
        </div>

        <FormInput
          id="basicWebsite"
          name="website"
          type="url"
          label="Website URL"
          icon="language"
          placeholder="https://yourhospital.com"
          value={data.website || ''}
          onChange={handleField}
          error={errors.website}
        />

        <FormTextarea
          id="basicAbout"
          name="about"
          label="About Hospital *"
          placeholder="Describe your hospital mission, clinical heritage, and patient care commitment..."
          rows={4}
          value={data.about || ''}
          onChange={handleField}
          error={errors.about}
        />

        <FormTextarea
          id="basicDescription"
          name="description"
          label="Hospital Description"
          placeholder="Additional infrastructure highlights, specialized units, or clinical capabilities..."
          rows={3}
          value={data.description || ''}
          onChange={handleField}
        />
      </div>
    </InfoCard>
  );
};

export default BasicInformation;
