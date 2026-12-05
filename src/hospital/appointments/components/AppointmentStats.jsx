/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { computeAppointmentStats } from '../../../shared/services/hospitalAppointmentService';

const AppointmentStats = ({ appointments = [] }) => {
  const stats = useMemo(
    () => computeAppointmentStats(appointments),
    [appointments]
  );

  const cards = [
    {
      key: 'total',
      label: 'Total Appointments',
      value: stats.total.toLocaleString('en-IN'),
      trend: stats.periodTrend,
      icon: 'calendar_month',
      tone: 'blue',
    },
    {
      key: 'today',
      label: "Today's Appointments",
      value: stats.today.toLocaleString('en-IN'),
      trend: '',
      icon: 'event_available',
      tone: 'purple',
    },
    {
      key: 'completed',
      label: 'Completed Appointments',
      value: stats.completed.toLocaleString('en-IN'),
      trend: '',
      icon: 'check_circle',
      tone: 'green',
    },
    {
      key: 'pending',
      label: 'Pending Appointments',
      value: stats.pending.toLocaleString('en-IN'),
      trend: '',
      icon: 'schedule',
      tone: 'amber',
    },
  ];

  return (
    <section
      className="hp-appt-stats-grid"
      aria-label="Appointment statistics"
    >
      {cards.map((card) => (
        <article
          key={card.key}
          className={`hp-stat-card hp-appt-stat-card tone-${card.tone}`}
        >
          <div className="hp-stat-icon" aria-hidden="true">
            <span className="material-symbols-outlined">{card.icon}</span>
          </div>
          <div className="hp-stat-body">
            <p className="hp-stat-label">{card.label}</p>
            <div className="hp-stat-value">{card.value}</div>
            {card.trend && (
              <span className="hp-appt-stat-delta">
                <span className="material-symbols-outlined" aria-hidden="true">
                  trending_up
                </span>
                {card.trend}
              </span>
            )}
          </div>
        </article>
      ))}
    </section>
  );
};

export default AppointmentStats;
