/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { computePatientStats } from '../../../shared/services/hospitalPatientService';

const PatientStats = ({ patients = [], appointments = [] }) => {
  const stats = useMemo(
    () => computePatientStats(patients, appointments),
    [patients, appointments]
  );

  const cards = [
    {
      key: 'total',
      label: 'Total Patients',
      value: stats.total.toLocaleString('en-IN'),
      icon: 'groups',
      tone: 'blue',
    },
    {
      key: 'new',
      label: 'New Patients',
      value: stats.newThisMonth.toLocaleString('en-IN'),
      icon: 'person_add',
      tone: 'purple',
    },
    {
      key: 'active',
      label: 'Active Patients',
      value: stats.active.toLocaleString('en-IN'),
      icon: 'ecg_heart',
      tone: 'green',
    },
    {
      key: 'followup',
      label: 'Follow-up Required',
      value: stats.followUp.toLocaleString('en-IN'),
      icon: 'event_upcoming',
      tone: 'amber',
    },
  ];

  return (
    <section className="hp-pat-stats-grid" aria-label="Patient statistics">
      {cards.map((card) => (
        <article
          key={card.key}
          className={`hp-stat-card hp-pat-stat-card tone-${card.tone}`}
        >
          <div className="hp-stat-icon" aria-hidden="true">
            <span className="material-symbols-outlined">{card.icon}</span>
          </div>
          <div className="hp-stat-body">
            <p className="hp-stat-label">{card.label}</p>
            <div className="hp-stat-value">{card.value}</div>
          </div>
        </article>
      ))}
    </section>
  );
};

export default PatientStats;
