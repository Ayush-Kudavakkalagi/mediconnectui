/* eslint-disable react/prop-types */
import { Badge, GlassCard } from '../../../../shared/components/ui-elements';

const ClinicalDayIntelligence = ({ intelligence }) => (
  <GlassCard className="dp-intel-card">
    <div className="dp-intel-head">
      <div className="dp-intel-title-wrap">
        <span className="dp-intel-orb" aria-hidden="true">
          <span className="material-symbols-outlined">insights</span>
        </span>
        <div>
          <h2>Clinical Day &amp; Workload Intelligence</h2>
          <p>Real-time pacing metrics calculated strictly from your scheduled visits, notes, and diagnostic queue.</p>
        </div>
      </div>
      <Badge tone={intelligence.workloadTone} icon="speed">
        {intelligence.workloadLevel}
      </Badge>
    </div>

    <div className="dp-intel-metrics-row">
      <div className="dp-intel-mini">
        <span>Shift Capacity Load</span>
        <strong>
          {intelligence.totalScheduled} / {intelligence.capacity} slots ({intelligence.utilizationPct}%)
        </strong>
        <div className="dp-intel-bar" aria-hidden="true">
          <div style={{ width: `${intelligence.utilizationPct}%` }} />
        </div>
      </div>

      <div className="dp-intel-mini">
        <span>Priority / Urgent Cases</span>
        <strong>{intelligence.priorityCount} flagged today</strong>
      </div>

      <div className="dp-intel-mini">
        <span>Active Queue State</span>
        <strong>
          {intelligence.inConsultCount} in consult · {intelligence.waitingCount} waiting
        </strong>
      </div>

      <div className="dp-intel-mini">
        <span>Next Scheduled Patient</span>
        <strong>
          {intelligence.nextUpcoming
            ? `${intelligence.nextUpcoming.startTime} · ${intelligence.nextUpcoming.patientName}`
            : 'No remaining visits today'}
        </strong>
      </div>
    </div>

    <div className="dp-intel-signals">
      {intelligence.actionItems.map((item) => (
        <span className="dp-intel-signal-chip" key={item}>
          <span className="material-symbols-outlined">clinical_notes</span>
          {item}
        </span>
      ))}
    </div>
  </GlassCard>
);

export default ClinicalDayIntelligence;
