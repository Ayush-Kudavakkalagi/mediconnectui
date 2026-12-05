/* eslint-disable react/prop-types */
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { formatDate } from '../../../shared/utils/formatters';
import ReportExportMenu from './ReportExportMenu';

const ReportCard = ({
  reportDef,
  availability,
  lastGeneratedDate,
  onGenerate,
  onExportFormat,
}) => {
  const isAvailable = availability?.available !== false;

  return (
    <GlassCard
      className={`hp-rep-library-card ${!isAvailable ? 'is-unavailable' : ''}`}
      interactive={isAvailable}
    >
      <div className="hp-rep-lib-top">
        <div className="hp-rep-lib-icon" aria-hidden="true">
          <span className="material-symbols-outlined">{reportDef.icon}</span>
        </div>
        <div className="hp-rep-lib-badges">
          <Badge tone={isAvailable ? 'blue' : 'amber'}>{reportDef.category}</Badge>
          {!isAvailable && <Badge tone="red">Data Unavailable</Badge>}
        </div>
      </div>

      <div className="hp-rep-lib-body">
        <h4>{reportDef.title}</h4>
        <p>{reportDef.description}</p>
        {!isAvailable && (
          <p className="hp-rep-lib-unavail-note">{availability.reason}</p>
        )}
      </div>

      <div className="hp-rep-lib-meta">
        <span>
          <span className="material-symbols-outlined">schedule</span>
          {lastGeneratedDate ? `Last generated: ${formatDate(lastGeneratedDate)}` : 'Ready to generate'}
        </span>
      </div>

      <div className="hp-rep-lib-actions">
        <Button
          type="button"
          size="sm"
          variant="primary"
          icon="note_add"
          disabled={!isAvailable}
          onClick={() => onGenerate(reportDef)}
        >
          Generate
        </Button>

        <ReportExportMenu
          label="Export"
          size="sm"
          variant="glass"
          disabled={!isAvailable}
          onExportFormat={(fmt) => onExportFormat(reportDef, fmt)}
        />
      </div>
    </GlassCard>
  );
};

export default ReportCard;
