/* eslint-disable react/prop-types */
import { InfoCard } from '../../../shared/components/cards';
import { FormInput } from '../../../shared/components/formelements';

const formatInternationalPhone = (raw) => {
  const cleaned = String(raw || '').replace(/[^\d+]/g, '');
  if (!cleaned) return '';
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.length === 10) return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  return cleaned;
};

const ContactInformation = ({ data, errors = {}, onChange }) => {
  const handleField = (e) => {
    const { name, value } = e.target;
    onChange({ [name]: value });
  };

  const handlePhoneBlur = (e) => {
    const { name, value } = e.target;
    const formatted = formatInternationalPhone(value);
    if (formatted && formatted !== value) {
      onChange({ [name]: formatted });
    }
  };

  return (
    <InfoCard title="Public Contact Information" icon="call">
      <div className="hp-prof-section-form">
        <div className="hp-form-grid-2">
          <FormInput
            id="contactEmail"
            name="email"
            type="email"
            label="Official Hospital Email *"
            icon="mail"
            placeholder="info@hospital.com"
            value={data.email || ''}
            onChange={handleField}
            error={errors.email}
          />
          <FormInput
            id="contactWebsite"
            name="website"
            type="url"
            label="Hospital Website"
            icon="language"
            placeholder="https://hospital.com"
            value={data.website || ''}
            onChange={handleField}
          />
        </div>

        <div className="hp-form-grid-2">
          <FormInput
            id="contactPrimary"
            name="number"
            type="tel"
            label="Primary Contact Number *"
            icon="call"
            placeholder="+91 98765 43210"
            value={data.number || ''}
            onChange={handleField}
            onBlur={handlePhoneBlur}
            error={errors.number}
          />
          <FormInput
            id="contactAlternate"
            name="alternateNumber"
            type="tel"
            label="Alternate Contact Number"
            icon="phone_in_talk"
            placeholder="+91 80 4123 7890"
            value={data.alternateNumber || ''}
            onChange={handleField}
            onBlur={handlePhoneBlur}
          />
        </div>

        <div className="hp-form-grid-2">
          <FormInput
            id="contactEmergency"
            name="emergencyNumber"
            type="tel"
            label="Emergency Contact Number *"
            icon="emergency"
            placeholder="+91 80 4123 9999"
            value={data.emergencyNumber || ''}
            onChange={handleField}
            onBlur={handlePhoneBlur}
            error={errors.emergencyNumber}
          />
          <FormInput
            id="contactReception"
            name="receptionNumber"
            type="tel"
            label="Reception Contact Number"
            icon="support_agent"
            placeholder="+91 80 4123 7000"
            value={data.receptionNumber || ''}
            onChange={handleField}
            onBlur={handlePhoneBlur}
          />
        </div>

        <div className="hp-form-grid-2">
          <FormInput
            id="contactPerson"
            name="contactPerson"
            label="Official Contact Person"
            icon="person"
            placeholder="e.g. Suresh Nair"
            value={data.contactPerson || ''}
            onChange={handleField}
          />
          <FormInput
            id="contactDesignation"
            name="contactPersonDesignation"
            label="Contact Person Designation"
            icon="work"
            placeholder="e.g. Hospital Operations Lead"
            value={data.contactPersonDesignation || ''}
            onChange={handleField}
          />
        </div>
      </div>
    </InfoCard>
  );
};

export default ContactInformation;
