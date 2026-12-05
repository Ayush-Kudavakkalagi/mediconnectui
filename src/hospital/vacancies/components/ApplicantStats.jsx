/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { computeApplicationStats } from '../../../shared/services/hospitalApplicationService';

const ApplicantStats = ({ applications = [] }) => {
  const stats = useMemo(() => computeApplicationStats(applications), [applications]);

  const items = [
    { key: 'total', label: 'Total Applicants', value: stats.total, icon: 'groups', tone: 'blue' },
    { key: 'new', label: 'New Applications', value: stats.new, icon: 'fiber_new', tone: 'sky' },
    { key: 'shortlisted', label: 'Shortlisted', value: stats.shortlisted, icon: 'verified', tone: 'teal' },
    { key: 'interview', label: 'Interview Scheduled', value: stats.interviewScheduled, icon: 'event_available', tone: 'purple' },
    { key: 'selected', label: 'Selected', value: stats.selected, icon: 'workspace_premium', tone: 'green' },
    { key: 'rejected', label: 'Rejected', value: stats.rejected, icon: 'cancel', tone: 'amber' },
  ];

  return (
    <section className="hp-app-stats-grid" aria-label="Applicant overview statistics">
      {items.map((item) => (
        <article key={item.key} className={`hp-app-stat-pill tone-${item.tone}`}>
          <span className="hp-app-stat-icon" aria-hidden="true">
            <span className="material-symbols-outlined">{item.icon}</span>
          </span>
          <div>
            <div className="hp-app-stat-num">{item.value}</div>
            <div className="hp-app-stat-lbl">{item.label}</div>
          </div>
        </article>
      ))}
    </section>
  );
};

export default ApplicantStats;
