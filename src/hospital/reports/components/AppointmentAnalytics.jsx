/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { GlassCard } from '../../../shared/components/ui-elements';
import { computeAppointmentAnalytics } from '../../../shared/services/hospitalReportCalculationService';
import { PENDING_STATUSES } from '../../../shared/services/hospitalAppointmentService';
import { GlassAreaChart, GlassBarChart, GlassDoughnutChart } from './ReportCharts';
import ReportEmptyState from './ReportEmptyState';

const GROUPINGS = [
  { key: 'daily', label: 'Daily' },
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
];

const AppointmentAnalytics = ({ scoped, onDrillDown }) => {
  const [grouping, setGrouping] = useState('daily');

  const analytics = useMemo(
    () => computeAppointmentAnalytics(scoped, grouping),
    [scoped, grouping]
  );

  const pendingSet = PENDING_STATUSES;

  if (scoped.appointments.length === 0) {
    return (
      <section className="hp-rep-domain-section">
        <div className="hp-rep-section-banner">
          <div>
            <h2>
              <span className="material-symbols-outlined">calendar_month</span>
              Appointment Analytics
            </h2>
            <p>Consultation throughput, departmental demand, and schedule insights.</p>
          </div>
        </div>
        <ReportEmptyState variant="no-appointments" />
      </section>
    );
  }

  return (
    <section className="hp-rep-domain-section" aria-label="Appointment analytics">
      <div className="hp-rep-section-banner">
        <div>
          <h2>
            <span className="material-symbols-outlined">calendar_month</span>
            Appointment Analytics
          </h2>
          <p>
            Operational throughput, clinic timing peaks, and status outcomes across{' '}
            {analytics.overview.total} visits.
          </p>
        </div>

        <div className="hp-rep-group-switch" role="group" aria-label="Appointment trend grouping">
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

      {/* 5 Overview Tiles */}
      <div className="hp-rep-mini-grid is-5">
        {[
          {
            key: 'total',
            label: 'Total Appointments',
            val: analytics.overview.total,
            filterFn: () => scoped.appointments,
          },
          {
            key: 'Completed',
            label: 'Completed',
            val: analytics.overview.completed,
            filterFn: () => scoped.appointments.filter((a) => a.status === 'Completed'),
          },
          {
            key: 'Pending',
            label: 'Pending / Active',
            val: analytics.overview.pending,
            filterFn: () => scoped.appointments.filter((a) => pendingSet.has(a.status)),
          },
          {
            key: 'Cancelled',
            label: 'Cancelled',
            val: analytics.overview.cancelled,
            filterFn: () => scoped.appointments.filter((a) => a.status === 'Cancelled'),
          },
          {
            key: 'No Show',
            label: 'No-Show',
            val: analytics.overview.noShow,
            filterFn: () => scoped.appointments.filter((a) => a.status === 'No Show'),
          },
        ].map((tile) => (
          <button
            key={tile.key}
            type="button"
            className="hp-rep-mini-card is-clickable"
            onClick={() =>
              onDrillDown({
                reportType: 'Appointment Report',
                title: `${tile.label} Appointments`,
                customRows: tile.filterFn(),
              })
            }
          >
            <span>{tile.label}</span>
            <strong>{tile.val}</strong>
          </button>
        ))}
      </div>

      {/* Trends + Status Doughnut */}
      <div className="hp-rep-charts-2col">
        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Appointment Volume Trend</h3>
              <p>Scheduled and completed volume grouped {grouping}</p>
            </div>
          </div>
          <GlassAreaChart
            data={analytics.trendSeries}
            unitLabel="appointments"
            onPointClick={(pt) => {
              const matched =
                grouping === 'daily'
                  ? scoped.appointments.filter((a) => (a.appointmentDate || a.date) === pt.key)
                  : grouping === 'monthly'
                  ? scoped.appointments.filter((a) =>
                      String(a.appointmentDate || a.date).startsWith(pt.key)
                    )
                  : scoped.appointments;
              onDrillDown({
                reportType: 'Appointment Report',
                title: `Appointments · ${pt.label}`,
                customRows: matched,
              });
            }}
          />
        </GlassCard>

        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Appointment Status Distribution</h3>
              <p>Click any status slice to inspect underlying appointments</p>
            </div>
          </div>
          <GlassDoughnutChart
            data={analytics.statusDistribution}
            centerLabel="Visits"
            onSliceClick={(slice) =>
              onDrillDown({
                reportType: 'Appointment Report',
                title: `${slice.label} Appointments`,
                customRows:
                  slice.key === 'Pending'
                    ? scoped.appointments.filter((a) => pendingSet.has(a.status))
                    : scoped.appointments.filter((a) => a.status === slice.key),
              })
            }
          />
        </GlassCard>
      </div>

      {/* Department-wise Appointments + Operational Insights */}
      <div className="hp-rep-charts-2col">
        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Department-wise Appointments</h3>
              <p>Click a department bar to view its appointment ledger</p>
            </div>
          </div>
          <GlassBarChart
            data={analytics.departmentAppointments}
            orientation="horizontal"
            valueSuffix=" appts"
            onBarClick={(bar) =>
              onDrillDown({
                reportType: 'Appointment Report',
                title: `${bar.label} Department Appointments`,
                customRows: scoped.appointments.filter((a) => a.department === bar.label),
              })
            }
          />
        </GlassCard>

        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Appointment Operational Insights</h3>
              <p>Derived directly from actual clinic slots and outcomes</p>
            </div>
          </div>

          <div className="hp-rep-insights-grid">
            <div className="hp-rep-insight-tile">
              <span className="material-symbols-outlined">event</span>
              <div>
                <small>Peak Appointment Day</small>
                <strong>{analytics.insights.peakDay}</strong>
              </div>
            </div>
            <div className="hp-rep-insight-tile">
              <span className="material-symbols-outlined">schedule</span>
              <div>
                <small>Most Active Time Period</small>
                <strong>{analytics.insights.peakPeriod}</strong>
              </div>
            </div>
            <div className="hp-rep-insight-tile is-green">
              <span className="material-symbols-outlined">task_alt</span>
              <div>
                <small>Completion Rate</small>
                <strong>{analytics.insights.completionRate}%</strong>
              </div>
            </div>
            <div className="hp-rep-insight-tile is-amber">
              <span className="material-symbols-outlined">event_busy</span>
              <div>
                <small>Cancellation Rate</small>
                <strong>{analytics.insights.cancellationRate}%</strong>
              </div>
            </div>
            <div className="hp-rep-insight-tile is-red">
              <span className="material-symbols-outlined">person_off</span>
              <div>
                <small>No-Show Rate</small>
                <strong>{analytics.insights.noShowRate}%</strong>
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </section>
  );
};

export default AppointmentAnalytics;
