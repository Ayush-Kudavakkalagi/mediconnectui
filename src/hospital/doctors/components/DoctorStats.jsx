/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { computeDoctorStats } from '../../../shared/services/hospitalDoctorService';

const DoctorStats = ({ doctors = [], appointments = [] }) => {
  const stats = useMemo(
    () => computeDoctorStats(doctors, appointments),
    [doctors, appointments]
  );

  const cards = [
    {
      key: 'total',
      label: 'Total Doctors',
      value: stats.total.toLocaleString('en-IN'),
      caption: 'Hospital Medical Roster',
      icon: 'stethoscope',
      tone: 'blue',
    },
    {
      key: 'available',
      label: 'Available Today',
      value: stats.availableToday.toLocaleString('en-IN'),
      caption: 'Active OPD Schedules',
      icon: 'event_available',
      tone: 'green',
    },
    {
      key: 'leave',
      label: 'On Leave',
      value: stats.onLeave.toLocaleString('en-IN'),
      caption: 'Currently Off Duty',
      icon: 'event_busy',
      tone: 'amber',
    },
    {
      key: 'departments',
      label: 'Departments',
      value: stats.departments.toLocaleString('en-IN'),
      caption: 'Active Specialties',
      icon: 'local_hospital',
      tone: 'purple',
    },
  ];

  return (
    <section className="hp-doc-stats-grid" aria-label="Doctor directory overview">
      {cards.map((card) => (
        <article
          key={card.key}
          className={`hp-stat-card hp-doc-stat-card tone-${card.tone}`}
        >
          <div className="hp-stat-icon" aria-hidden="true">
            <span className="material-symbols-outlined">{card.icon}</span>
          </div>
          <div className="hp-stat-body">
            <p className="hp-stat-label">{card.label}</p>
            <div className="hp-stat-value">{card.value}</div>
            <span className="hp-doc-stat-caption">{card.caption}</span>
          </div>
        </article>
      ))}
    </section>
  );
};

export default DoctorStats;
