/* eslint-disable react/prop-types */
import { GlassCard } from '../../../shared/components/ui-elements';
import { RECRUITMENT_PIPELINE_STAGES } from '../../../shared/services/hospitalApplicationService';

const RecruitmentPipeline = ({
  applications = [],
  activeStage = 'all',
  onSelectStage,
}) => {
  const total = applications.length;

  return (
    <GlassCard className="hp-vac-pipeline-card">
      <div className="hp-vac-pipeline-head">
        <div>
          <h3>
            <span className="material-symbols-outlined">linear_scale</span>
            Visual Recruitment Pipeline
          </h3>
          <p>Click any stage to filter candidates across the hiring workflow.</p>
        </div>
        {activeStage !== 'all' && (
          <button
            type="button"
            className="hp-vac-pipeline-reset"
            onClick={() => onSelectStage('all')}
          >
            Show All Stages ({total})
          </button>
        )}
      </div>

      <div className="hp-vac-pipeline-track">
        {RECRUITMENT_PIPELINE_STAGES.map((stage, idx) => {
          const count = applications.filter((a) => a.status === stage.key).length;
          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
          const isActive = activeStage === stage.key;

          return (
            <button
              key={stage.key}
              type="button"
              className={`hp-vac-pipe-node tone-${stage.tone} ${isActive ? 'is-active' : ''}`}
              onClick={() => onSelectStage(isActive ? 'all' : stage.key)}
            >
              <div className="hp-vac-pipe-top">
                <span className="hp-vac-pipe-icon" aria-hidden="true">
                  <span className="material-symbols-outlined">{stage.icon}</span>
                </span>
                <span className="hp-vac-pipe-step">0{idx + 1}</span>
              </div>
              <div className="hp-vac-pipe-count">{count}</div>
              <div className="hp-vac-pipe-label">{stage.label}</div>
              <div className="hp-vac-pipe-bar">
                <div style={{ width: `${pct}%` }} />
              </div>
              <span className="hp-vac-pipe-pct">{pct}% of pool</span>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
};

export default RecruitmentPipeline;
