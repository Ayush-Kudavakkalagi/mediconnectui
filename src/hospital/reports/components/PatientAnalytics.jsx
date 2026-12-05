/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import { formatDate } from '../../../shared/utils/formatters';
import { computePatientAnalytics } from '../../../shared/services/hospitalReportCalculationService';
import { getAgeGroup } from '../../../shared/services/hospitalPatientService';
import { GlassAreaChart, GlassBarChart, GlassDoughnutChart } from './ReportCharts';
import ReportTable from './ReportTable';
import ReportEmptyState from './ReportEmptyState';

const GROUPINGS = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
];

const PatientAnalytics = ({ scoped, onDrillDown }) => {
  const [grouping, setGrouping] = useState('daily');

  const analytics = useMemo(
    () => computePatientAnalytics(scoped, grouping),
    [scoped, grouping]
  );

  if (scoped.patients.length === 0) {
    return (
      <section className="hp-rep-domain-section">
        <div className="hp-rep-section-banner">
          <div>
            <h2>Patient Analytics</h2>
            <p>Registration trends, demographic segmentation, and follow-up activity.</p>
          </div>
        </div>
        <ReportEmptyState variant="no-patients" />
      </section>
    );
  }

  const visitorColumns = [
    {
      key: 'patientId',
      label: 'Patient ID',
      render: (r) => <Badge tone="blue">{r.patientId}</Badge>,
    },
    { key: 'patientName', label: 'Patient Reference' },
    { key: 'visits', label: 'Total Visits' },
    { key: 'completed', label: 'Completed Visits' },
    {
      key: 'lastVisit',
      label: 'Latest Visit',
      render: (r) => formatDate(r.lastVisit),
    },
  ];

  return (
    <section className="hp-rep-domain-section" aria-label="Patient analytics">
      <div className="hp-rep-section-banner">
        <div>
          <h2>
            <span className="material-symbols-outlined">groups</span>
            Patient Analytics
          </h2>
          <p>
            Registration velocity, demographics, and care continuity across {scoped.patients.length}{' '}
            matched patients.
          </p>
        </div>

        <div className="hp-rep-group-switch" role="group" aria-label="Registration chart grouping">
          {GROUPINGS.map((g) => (
            <button
              key={g.key}
              type="button"
              className={`hp-rep-group-btn ${grouping === g.key ? 'is-active' : ''}`}
              onClick={() => setGrouping(g.key)}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Summary Strip */}
      <div className="hp-rep-mini-grid is-3">
        <button
          type="button"
          className="hp-rep-mini-card is-clickable"
          onClick={() =>
            onDrillDown({
              reportType: 'Patient Report',
              title: 'Active Hospital Patients',
              customRows: scoped.patients.filter((p) => p.status === 'Active'),
            })
          }
        >
          <span>Active Patients</span>
          <strong>{analytics.activity.active}</strong>
        </button>

        <button
          type="button"
          className="hp-rep-mini-card is-clickable"
          onClick={() =>
            onDrillDown({
              reportType: 'Patient Report',
              title: 'Inactive Patient Records',
              customRows: scoped.patients.filter((p) => p.status === 'Inactive'),
            })
          }
        >
          <span>Inactive Patients</span>
          <strong>{analytics.activity.inactive}</strong>
        </button>

        <button
          type="button"
          className="hp-rep-mini-card is-clickable"
          onClick={() =>
            onDrillDown({
              reportType: 'Patient Report',
              title: 'Patients Requiring Follow-up',
              customRows: scoped.patients.filter((p) => p.followUpRequired),
            })
          }
        >
          <span>Follow-up Required</span>
          <strong>{analytics.activity.followUp}</strong>
        </button>
      </div>

      {/* Charts Grid */}
      <div className="hp-rep-charts-2col">
        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Patient Registration Trend</h3>
              <p>New registrations grouped {grouping} within selected dates</p>
            </div>
          </div>
          <GlassAreaChart
            data={analytics.registrationSeries}
            unitLabel="registrations"
            emptyLabel="No new registrations occurred within this date window."
            onPointClick={() =>
              onDrillDown({
                reportType: 'Patient Report',
                title: 'Registered Patients in Selected Period',
                customRows: scoped.periodNewPatients,
              })
            }
          />
        </GlassCard>

        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Age-Group &amp; Cohort Breakdown</h3>
              <p>Click any segment to drill down into patient records</p>
            </div>
          </div>
          <GlassBarChart
            data={analytics.ageGroups}
            orientation="horizontal"
            valueSuffix=" patients"
            onBarClick={(bar) =>
              onDrillDown({
                reportType: 'Patient Report',
                title: `Patients · ${bar.label} Group`,
                customRows: scoped.patients.filter((p) => getAgeGroup(p.age) === bar.label),
              })
            }
          />
          <div className="hp-rep-sub-split">
            <h4>New vs Returning Cohort</h4>
            <GlassBarChart data={analytics.newVsReturning} orientation="horizontal" />
          </div>
        </GlassCard>
      </div>

      <div className="hp-rep-charts-2col">
        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Gender Distribution</h3>
              <p>Displayed when verified demographic fields are present</p>
            </div>
          </div>
          {analytics.genderDistribution.length > 0 ? (
            <GlassDoughnutChart
              data={analytics.genderDistribution}
              centerLabel="Patients"
              onSliceClick={(slice) =>
                onDrillDown({
                  reportType: 'Patient Report',
                  title: `Patients · ${slice.label}`,
                  customRows: scoped.patients.filter(
                    (p) => (p.gender || p.personalInfo?.gender) === slice.label
                  ),
                })
              }
            />
          ) : (
            <ReportEmptyState
              variant="no-patients"
              title="Gender breakdown unavailable"
              description="No verified gender demographic entries exist in the filtered cohort."
              compact
            />
          )}
        </GlassCard>

        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Most Frequently Visited Patients</h3>
              <p>De-identified visit frequency summary (authorized admin access)</p>
            </div>
          </div>
          <ReportTable
            columns={visitorColumns}
            rows={analytics.frequentPatients}
            defaultSortKey="visits"
            searchable={false}
            emptyVariant="no-appointments"
          />
        </GlassCard>
      </div>
    </section>
  );
};

export default PatientAnalytics;
