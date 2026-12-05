/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import { computeDepartmentAnalytics } from '../../../shared/services/hospitalReportCalculationService';
import { GlassBarChart } from './ReportCharts';
import ReportTable from './ReportTable';
import ReportEmptyState from './ReportEmptyState';

const DepartmentAnalytics = ({ scoped, hospitalProfile, onDrillDown }) => {
  const rows = useMemo(
    () => computeDepartmentAnalytics(scoped, hospitalProfile),
    [scoped, hospitalProfile]
  );

  if (rows.length === 0) {
    return (
      <section className="hp-rep-domain-section">
        <div className="hp-rep-section-banner">
          <div>
            <h2>
              <span className="material-symbols-outlined">domain</span>
              Department Performance Analytics
            </h2>
            <p>Activity comparison across registered hospital departments.</p>
          </div>
        </div>
        <ReportEmptyState variant="no-results" />
      </section>
    );
  }

  const columns = [
    { key: 'department', label: 'Department Name' },
    { key: 'totalDoctors', label: 'Total Doctors' },
    { key: 'totalPatients', label: 'Unique Patients' },
    { key: 'totalAppointments', label: 'Total Appts' },
    { key: 'completedAppointments', label: 'Completed' },
    {
      key: 'activityLevel',
      label: 'Activity Tier',
      render: (r) => (
        <Badge
          tone={
            r.activityLevel === 'High Activity'
              ? 'green'
              : r.activityLevel === 'Moderate Activity'
              ? 'blue'
              : 'amber'
          }
        >
          {r.activityLevel}
        </Badge>
      ),
    },
  ];

  return (
    <section className="hp-rep-domain-section" aria-label="Department analytics">
      <div className="hp-rep-section-banner">
        <div>
          <h2>
            <span className="material-symbols-outlined">domain</span>
            Department Analytics
          </h2>
          <p>
            Comparing high-activity and low-activity units strictly across existing hospital departments.
          </p>
        </div>
      </div>

      {/* Top Comparison Cards */}
      <div className="hp-rep-dept-cards">
        {rows.slice(0, 4).map((dept) => (
          <GlassCard
            key={dept.department}
            className="hp-rep-dept-mini"
            interactive
            onClick={() =>
              onDrillDown({
                reportType: 'Appointment Report',
                title: `${dept.department} Activity Breakdown`,
                customRows: scoped.appointments.filter((a) => a.department === dept.department),
              })
            }
          >
            <div className="hp-rep-dept-mini-top">
              <strong>{dept.department}</strong>
              <Badge
                tone={
                  dept.activityLevel === 'High Activity'
                    ? 'green'
                    : dept.activityLevel === 'Moderate Activity'
                    ? 'blue'
                    : 'amber'
                }
              >
                {dept.activityLevel}
              </Badge>
            </div>
            <div className="hp-rep-dept-mini-stats">
              <div>
                <span>Doctors</span>
                <strong>{dept.totalDoctors}</strong>
              </div>
              <div>
                <span>Patients</span>
                <strong>{dept.totalPatients}</strong>
              </div>
              <div>
                <span>Appts</span>
                <strong>{dept.totalAppointments}</strong>
              </div>
              <div>
                <span>Completed</span>
                <strong>{dept.completedAppointments}</strong>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>

      <div className="hp-rep-charts-2col is-weighted">
        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Department Activity Volume</h3>
              <p>Click any department bar to inspect appointments</p>
            </div>
          </div>
          <GlassBarChart
            data={rows.map((r) => ({
              label: r.department,
              value: r.totalAppointments,
              subLabel: `${r.completedAppointments} completed`,
            }))}
            orientation="horizontal"
            valueSuffix=" appts"
            onBarClick={(bar) =>
              onDrillDown({
                reportType: 'Appointment Report',
                title: `${bar.label} Department Records`,
                customRows: scoped.appointments.filter((a) => a.department === bar.label),
              })
            }
          />
        </GlassCard>

        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Department Performance Table</h3>
              <p>Only active hospital departments present in records</p>
            </div>
          </div>
          <ReportTable
            columns={columns}
            rows={rows}
            defaultSortKey="totalAppointments"
            searchPlaceholder="Search department..."
          />
        </GlassCard>
      </div>
    </section>
  );
};

export default DepartmentAnalytics;
