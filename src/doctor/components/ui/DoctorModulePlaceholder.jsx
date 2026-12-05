/* eslint-disable react/prop-types */
import { useNavigate } from 'react-router-dom';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import DoctorPageHeader from './DoctorPageHeader';
import AiClinicalDisclaimer from '../common/AiClinicalDisclaimer';

const DoctorModulePlaceholder = ({
  title,
  sectionGroup,
  subtitle,
  icon = 'medical_services',
  summary,
  plannedCapabilities = [],
  liveContextLabel = '',
  showAiDisclaimer = false,
}) => {
  const navigate = useNavigate();

  return (
    <div className="dp-placeholder-shell">
      <DoctorPageHeader
        title={title}
        subtitle={subtitle}
        badges={
          <>
            <Badge tone="blue" icon={icon}>
              {sectionGroup}
            </Badge>
            <Badge tone="amber" icon="construction">
              Module Workspace Ready
            </Badge>
          </>
        }
        actions={
          <Button
            type="button"
            variant="glass"
            icon="arrow_back"
            onClick={() => navigate('/DoctorDashboard')}
          >
            Back to Dashboard
          </Button>
        }
      />

      <GlassCard className="dp-placeholder-hero">
        <div className="dp-placeholder-hero-left">
          <div className="dp-placeholder-icon" aria-hidden="true">
            <span className="material-symbols-outlined">{icon}</span>
          </div>
          <div>
            <Badge tone="purple" icon="sync">
              Connected to Doctor Portal Architecture
            </Badge>
            <h2>{title}</h2>
            <p>{summary}</p>
            {liveContextLabel && (
              <p style={{ marginTop: '0.45rem', fontWeight: 700, color: '#123d52' }}>
                {liveContextLabel}
              </p>
            )}
          </div>
        </div>
      </GlassCard>

      {showAiDisclaimer && <AiClinicalDisclaimer />}

      {plannedCapabilities.length > 0 && (
        <section className="dp-placeholder-grid" aria-label={`${title} planned capabilities`}>
          {plannedCapabilities.map((item) => (
            <GlassCard className="dp-placeholder-card" key={item.title}>
              <Badge tone="blue" icon={item.icon || 'check_circle'}>
                {item.tag || 'Clinical Capability'}
              </Badge>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </GlassCard>
          ))}
        </section>
      )}
    </div>
  );
};

export default DoctorModulePlaceholder;
