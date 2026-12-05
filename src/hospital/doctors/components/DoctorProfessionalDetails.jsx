/* eslint-disable react/prop-types */
import { useState } from 'react';
import { GlassCard, Button } from '../../../shared/components/ui-elements';
import {
  FormInput,
  FormTextarea,
} from '../../../shared/components/formelements';

const splitCsv = (val = '') =>
  String(val)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

const DoctorProfessionalDetails = ({ doctor, onUpdateDoctor }) => {
  const prof = doctor.professionalInfo || {};
  const [editing, setEditing] = useState(false);

  const [form, setForm] = useState({
    qualificationsText: (prof.qualifications || []).join(', '),
    medicalDegree: prof.medicalDegree || '',
    university: prof.university || '',
    graduationYear: prof.graduationYear || '',
    registrationNumber: prof.registrationNumber || '',
    licensingAuthority: prof.licensingAuthority || '',
    additionalSpecializationsText: (prof.additionalSpecializations || []).join(', '),
    previousExperienceText: (prof.previousExperience || []).join(', '),
    experienceYears: String(doctor.experienceYears ?? 0),
    biography: prof.biography || '',
    languagesText: (prof.languages || []).join(', '),
    expertiseText: (prof.expertise || []).join(', '),
  });

  const openEdit = () => {
    setForm({
      qualificationsText: (prof.qualifications || []).join(', '),
      medicalDegree: prof.medicalDegree || '',
      university: prof.university || '',
      graduationYear: prof.graduationYear || '',
      registrationNumber: prof.registrationNumber || '',
      licensingAuthority: prof.licensingAuthority || '',
      additionalSpecializationsText: (prof.additionalSpecializations || []).join(', '),
      previousExperienceText: (prof.previousExperience || []).join(', '),
      experienceYears: String(doctor.experienceYears ?? 0),
      biography: prof.biography || '',
      languagesText: (prof.languages || []).join(', '),
      expertiseText: (prof.expertise || []).join(', '),
    });
    setEditing(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const quals = splitCsv(form.qualificationsText);
    const expYears = Number(form.experienceYears) || 0;

    onUpdateDoctor(
      doctor.id,
      {
        qualification: quals.join(', ') || form.medicalDegree.trim(),
        experience: `${expYears} ${expYears === 1 ? 'Year' : 'Years'}`,
        experienceYears: expYears,
        professionalInfo: {
          ...prof,
          qualifications: quals,
          medicalDegree: form.medicalDegree.trim(),
          university: form.university.trim(),
          graduationYear: form.graduationYear.trim(),
          registrationNumber: form.registrationNumber.trim(),
          licensingAuthority: form.licensingAuthority.trim(),
          additionalSpecializations: splitCsv(form.additionalSpecializationsText),
          previousExperience: splitCsv(form.previousExperienceText),
          experienceYears: expYears,
          biography: form.biography.trim(),
          languages: splitCsv(form.languagesText),
          expertise: splitCsv(form.expertiseText),
        },
      },
      'Professional details updated.'
    );
    setEditing(false);
  };

  const renderPills = (arr = []) =>
    arr.length > 0 ? (
      <div className="hp-doc-tag-list">
        {arr.map((item) => (
          <span key={item} className="hp-doc-info-tag">
            {item}
          </span>
        ))}
      </div>
    ) : (
      <span className="hp-doc-not-recorded">Not recorded</span>
    );

  return (
    <GlassCard className="hp-doc-section-card">
      <div className="hp-doc-section-card-head">
        <div>
          <h3>Medical Education, Licensing &amp; Expertise</h3>
          <small>Verified academic degrees, registration numbers, and clinical background</small>
        </div>
        {!editing && (
          <Button size="sm" variant="primary" icon="edit" onClick={openEdit}>
            Edit Professional Details
          </Button>
        )}
      </div>

      {!editing ? (
        <div className="hp-doc-prof-body">
          <div className="hp-doc-detail-grid">
            <div>
              <span>Primary Medical Degree</span>
              <strong>{prof.medicalDegree || 'Not recorded'}</strong>
            </div>
            <div>
              <span>University / Institution</span>
              <strong>{prof.university || 'Not recorded'}</strong>
            </div>
            <div>
              <span>Graduation Year</span>
              <strong>{prof.graduationYear || 'Not recorded'}</strong>
            </div>
            <div>
              <span>Medical Registration Number</span>
              <strong>{prof.registrationNumber || 'Not recorded'}</strong>
            </div>
            <div>
              <span>Licensing Authority</span>
              <strong>{prof.licensingAuthority || 'Not recorded'}</strong>
            </div>
            <div>
              <span>Years of Experience</span>
              <strong>{doctor.experience}</strong>
            </div>
          </div>

          <div className="hp-doc-prof-blocks">
            <div className="hp-doc-prof-box">
              <span>Qualifications</span>
              {renderPills(prof.qualifications)}
            </div>
            <div className="hp-doc-prof-box">
              <span>Additional Specializations</span>
              {renderPills(prof.additionalSpecializations)}
            </div>
            <div className="hp-doc-prof-box">
              <span>Languages Spoken</span>
              {renderPills(prof.languages)}
            </div>
            <div className="hp-doc-prof-box">
              <span>Areas of Expertise</span>
              {renderPills(prof.expertise)}
            </div>
            <div className="hp-doc-prof-box is-wide">
              <span>Previous Hospital Experience</span>
              {renderPills(prof.previousExperience)}
            </div>
            <div className="hp-doc-prof-box is-wide">
              <span>Professional Biography</span>
              <p className="hp-doc-prose">
                {prof.biography || 'No biography recorded.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSave} className="hp-doc-reg-form">
          <div className="hp-form-grid-3">
            <FormInput
              id="editProfQuals"
              label="Qualifications (comma-separated)"
              value={form.qualificationsText}
              onChange={(e) =>
                setForm((p) => ({ ...p, qualificationsText: e.target.value }))
              }
            />
            <FormInput
              id="editProfDegree"
              label="Primary Medical Degree"
              value={form.medicalDegree}
              onChange={(e) =>
                setForm((p) => ({ ...p, medicalDegree: e.target.value }))
              }
            />
            <FormInput
              id="editProfExp"
              label="Years of Experience"
              type="number"
              min="0"
              value={form.experienceYears}
              onChange={(e) =>
                setForm((p) => ({ ...p, experienceYears: e.target.value }))
              }
            />
          </div>

          <div className="hp-form-grid-4">
            <FormInput
              id="editProfUniv"
              label="University / Institution"
              value={form.university}
              onChange={(e) =>
                setForm((p) => ({ ...p, university: e.target.value }))
              }
            />
            <FormInput
              id="editProfYear"
              label="Graduation Year"
              value={form.graduationYear}
              onChange={(e) =>
                setForm((p) => ({ ...p, graduationYear: e.target.value }))
              }
            />
            <FormInput
              id="editProfReg"
              label="Registration Number"
              value={form.registrationNumber}
              onChange={(e) =>
                setForm((p) => ({ ...p, registrationNumber: e.target.value }))
              }
            />
            <FormInput
              id="editProfAuth"
              label="Licensing Authority"
              value={form.licensingAuthority}
              onChange={(e) =>
                setForm((p) => ({ ...p, licensingAuthority: e.target.value }))
              }
            />
          </div>

          <div className="hp-form-grid-2">
            <FormInput
              id="editProfAddSpec"
              label="Additional Specializations (comma-separated)"
              value={form.additionalSpecializationsText}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  additionalSpecializationsText: e.target.value,
                }))
              }
            />
            <FormInput
              id="editProfPrevExp"
              label="Previous Organizations (comma-separated)"
              value={form.previousExperienceText}
              onChange={(e) =>
                setForm((p) => ({ ...p, previousExperienceText: e.target.value }))
              }
            />
          </div>

          <div className="hp-form-grid-2">
            <FormInput
              id="editProfLangs"
              label="Languages Spoken (comma-separated)"
              value={form.languagesText}
              onChange={(e) =>
                setForm((p) => ({ ...p, languagesText: e.target.value }))
              }
            />
            <FormInput
              id="editProfExpertise"
              label="Areas of Expertise (comma-separated)"
              value={form.expertiseText}
              onChange={(e) =>
                setForm((p) => ({ ...p, expertiseText: e.target.value }))
              }
            />
          </div>

          <FormTextarea
            id="editProfBio"
            label="Professional Biography"
            value={form.biography}
            onChange={(e) =>
              setForm((p) => ({ ...p, biography: e.target.value }))
            }
          />

          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon="save">
              Save Professional Details
            </Button>
          </div>
        </form>
      )}
    </GlassCard>
  );
};

export default DoctorProfessionalDetails;
