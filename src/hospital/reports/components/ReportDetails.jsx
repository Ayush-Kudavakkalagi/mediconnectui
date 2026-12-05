/* eslint-disable react/prop-types */
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import ReportTable from './ReportTable';
import ReportExportMenu from './ReportExportMenu';
import ReportEmptyState from './ReportEmptyState';

const ReportDetails = ({
  payload,
  onBack,
  onExportFormat,
}) => {
  if (!payload) return null;

  return (
    <div className="hp-rep-details-view">
      <GlassCard className="hp-rep-details-header">
        <div className="hp-rep-details-left">
          <button type="button" className="hp-rep-back-btn" onClick={onBack}>
            <span className="material-symbols-outlined">arrow_back</span>
            <span>Back to Analytics</span>
          </button>

          <div>
            <div className="hp-rep-details-badges">
              <Badge tone="blue">{payload.category}</Badge>
              <Badge tone="teal">{payload.dateRangeLabel}</Badge>
            </div>
            <h2>{payload.title}</h2>
            <p>
              {payload.hospitalName} · Filters: {payload.appliedFiltersSummary} · Generated{' '}
              {payload.generatedAtLabel}
            </p>
          </div>
        </div>

        <ReportExportMenu
          label="Export View"
          variant="primary"
          disabled={payload.unavailable}
          onExportFormat={(fmt) => onExportFormat(payload, fmt)}
        />
      </GlassCard>

      {payload.unavailable ? (
        <ReportEmptyState
          variant="no-financial"
          description={payload.unavailableReason}
          action={{ label: 'Return to Reports', icon: 'arrow_back', onClick: onBack }}
        />
      ) : (
        <>
          {payload.summaryMetrics?.length > 0 && (
            <div className="hp-rep-mini-grid is-4">
              {payload.summaryMetrics.map((m) => (
                <div key={m.label} className="hp-rep-mini-card">
                  <span>{m.label}</span>
                  <strong>{m.value}</strong>
                </div>
              ))}
            </div>
          )}

          <GlassCard className="hp-rep-chart-card">
            <ReportTable
              columns={payload.columns}
              rows={payload.rows}
              searchPlaceholder="Search drill-down records..."
              pageSizeDefault={10}
            />
          </GlassCard>
        </>
      )}
    </div>
  );
};

export default ReportDetails;
