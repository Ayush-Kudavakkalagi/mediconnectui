/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import { computeRecruitmentAnalytics } from '../../../shared/services/hospitalReportCalculationService';
import { GlassAreaChart, GlassBarChart, GlassDoughnutChart } from './ReportCharts';
import ReportTable from './ReportTable';
import ReportEmptyState from './ReportEmptyState';

const RecruitmentAnalytics = ({ scoped, onDrillDown }) => {
  const analytics = useMemo(() => computeRecruitmentAnalytics(scoped), [scoped]);

  if (scoped.vacancies.length === 0) {
    return (
      <section className="hp-rep-domain-section">
        <div className="hp-rep-section-banner">
          <div>
            <h2>
              <span className="material-symbols-outlined">work</span>
              Vacancy &amp; Recruitment Analytics
            </h2>
            <p>Requisition throughput, candidate funnel stages, and hiring conversion.</p>
          </div>
        </div>
        <ReportEmptyState variant="no-recruitment" />
      </section>
    );
  }

  const columns = [
    {
      key: 'vacancyId',
      label: 'Vacancy ID',
      render: (r) => <Badge tone="blue">{r.vacancyId}</Badge>,
    },
    { key: 'title', label: 'Job Title' },
    { key: 'department', label: 'Department' },
    { key: 'totalApplications', label: 'Total Applications' },
    { key: 'shortlisted', label: 'Shortlisted' },
    { key: 'selected', label: 'Selected' },
    {
      key: 'status',
      label: 'Vacancy Status',
      render: (r) => (
        <Badge
          tone={
            r.status === 'Published'
              ? 'green'
              : r.status === 'Draft'
              ? 'amber'
              : r.status === 'Closed'
              ? 'red'
              : 'blue'
          }
        >
          {r.status}
        </Badge>
      ),
    },
  ];

  return (
    <section className="hp-rep-domain-section" aria-label="Recruitment analytics">
      <div className="hp-rep-section-banner">
        <div>
          <h2>
            <span className="material-symbols-outlined">work</span>
            Vacancy &amp; Recruitment Reports
          </h2>
          <p>Connected live with the MediConnect Vacancies &amp; Applicant Tracking system.</p>
        </div>
      </div>

      <div className="hp-rep-mini-grid is-6">
        <div className="hp-rep-mini-card">
          <span>Total Vacancies</span>
          <strong>{analytics.summary.totalVacancies}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Published</span>
          <strong>{analytics.summary.publishedVacancies}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Closed</span>
          <strong>{analytics.summary.closedVacancies}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Applications</span>
          <strong>{analytics.summary.totalApplications}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Shortlisted</span>
          <strong>{analytics.summary.shortlisted}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Selected</span>
          <strong>{analytics.summary.selected}</strong>
        </div>
      </div>

      <div className="hp-rep-charts-3col">
        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Applications Over Time</h3>
              <p>Candidate dossier intake dates</p>
            </div>
          </div>
          <GlassAreaChart data={analytics.applicationsOverTime} unitLabel="applications" />
        </GlassCard>

        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Department-wise Vacancies</h3>
              <p>Open requisitions across hospital units</p>
            </div>
          </div>
          <GlassBarChart
            data={analytics.departmentVacancies}
            orientation="horizontal"
            valueSuffix=" roles"
            onBarClick={(bar) =>
              onDrillDown({
                reportType: 'Recruitment Report',
                title: `${bar.label} Recruitment Summary`,
                customRows: analytics.summaryRows.filter((r) => r.department === bar.label),
              })
            }
          />
        </GlassCard>

        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Application Status Split</h3>
              <p>Click stage slice for breakdown</p>
            </div>
          </div>
          <GlassDoughnutChart
            data={analytics.statusDistribution}
            centerLabel="Applicants"
            onSliceClick={(slice) =>
              onDrillDown({
                reportType: 'Recruitment Report',
                title: `Applicants · ${slice.label}`,
                customColumns: [
                  { key: 'applicationId', label: 'Application ID' },
                  { key: 'applicantName', label: 'Candidate' },
                  { key: 'vacancyTitle', label: 'Applied Role' },
                  { key: 'department', label: 'Department' },
                  { key: 'experienceLabel', label: 'Experience' },
                  { key: 'appliedDate', label: 'Applied On' },
                  { key: 'status', label: 'Status' },
                ],
                customRows: scoped.allApplications.filter((a) => a.status === slice.key),
              })
            }
          />
        </GlassCard>
      </div>

      <GlassCard className="hp-rep-chart-card">
        <div className="hp-rep-chart-head">
          <div>
            <h3>Vacancy Performance Summary</h3>
            <p>Track applications, shortlists, and final selections per opening</p>
          </div>
        </div>
        <ReportTable
          columns={columns}
          rows={analytics.summaryRows}
          defaultSortKey="totalApplications"
          searchPlaceholder="Search vacancy ID, role title, department..."
        />
      </GlassCard>
    </section>
  );
};

export default RecruitmentAnalytics;
