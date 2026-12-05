/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { computeVacancyStats } from '../../../shared/services/hospitalVacancyService';

const VacancyStats = ({ vacancies = [], applications = [] }) => {
  const stats = useMemo(
    () => computeVacancyStats(vacancies, applications),
    [vacancies, applications]
  );

  const cards = [
    {
      key: 'totalVac',
      label: 'Total Vacancies',
      value: stats.totalVacancies.toLocaleString('en-IN'),
      caption: `${stats.draftVacancies} drafts · ${stats.closedVacancies} closed`,
      trend: 'All Departments',
      icon: 'work',
      tone: 'blue',
    },
    {
      key: 'activeVac',
      label: 'Active Vacancies',
      value: stats.activeVacancies.toLocaleString('en-IN'),
      caption: 'Live open requisitions',
      trend:
        stats.totalVacancies > 0
          ? `${Math.round((stats.activeVacancies / stats.totalVacancies) * 100)}% live`
          : '0% live',
      icon: 'podcasts',
      tone: 'teal',
    },
    {
      key: 'totalApps',
      label: 'Total Applications',
      value: stats.totalApplications.toLocaleString('en-IN'),
      caption: 'Verified candidate dossiers',
      trend: `${applications.filter((a) => a.status === 'New').length} new`,
      icon: 'groups',
      tone: 'purple',
    },
    {
      key: 'shortlisted',
      label: 'Shortlisted Candidates',
      value: stats.shortlistedCandidates.toLocaleString('en-IN'),
      caption: 'Ready or scheduled for panel',
      trend: `${applications.filter((a) => a.status === 'Interview Scheduled').length} interviews`,
      icon: 'verified',
      tone: 'green',
    },
  ];

  return (
    <section className="hp-vac-stats-grid" aria-label="Recruitment overview statistics">
      {cards.map((card) => (
        <article
          key={card.key}
          className={`hp-stat-card hp-vac-stat-card tone-${card.tone}`}
        >
          <div className="hp-vac-stat-top">
            <div className="hp-stat-icon" aria-hidden="true">
              <span className="material-symbols-outlined">{card.icon}</span>
            </div>
            <span className="hp-vac-stat-trend">{card.trend}</span>
          </div>
          <div className="hp-stat-body">
            <p className="hp-stat-label">{card.label}</p>
            <div className="hp-stat-value">{card.value}</div>
            <span className="hp-vac-stat-caption">{card.caption}</span>
          </div>
        </article>
      ))}
    </section>
  );
};

export default VacancyStats;
