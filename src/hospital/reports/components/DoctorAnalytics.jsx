/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import { computeDoctorAnalytics } from '../../../shared/services/hospitalReportCalculationService';
import { GlassBarChart } from './ReportCharts';
import ReportTable from './ReportTable';
import ReportEmptyState from './ReportEmptyState';

const DoctorAnalytics = ({ scoped, onDrillDown }) => {
  const analytics = useMemo(() => computeDoctorAnalytics(scoped), [scoped]);

  if (scoped.doctors.length === 0) {
    return (
      <section className="hp-rep-domain-section">
        <div className="hp-rep-section-banner">
          <div>
            <h2>
              <span className="material-symbols-outlined">stethoscope</span>
              Doctor Performance Analytics
            </h2>
            <p>Consultation workload, availability coverage, and appointment fulfillment.</p>
          </div>
        </div>
        <ReportEmptyState variant="no-doctors" />
      </section>
    );
  }

  const columns = [
    { key: 'doctorName', label: 'Doctor Name' },
    {
      key: 'doctorId',
      label: 'Doctor ID',
      render: (r) => <Badge tone="blue">{r.doctorId}</Badge>,
    },
    { key: 'department', label: 'Department' },
    { key: 'totalAppointments', label: 'Total Appointments' },
    { key: 'completedAppointments', label: 'Completed' },
    { key: 'cancelledAppointments', label: 'Cancelled' },
    {
      key: 'completionRate',
      label: 'Completion Rate',
      render: (r) => (
        <Badge tone={r.completionRate >= 70 ? 'green' : r.completionRate > 0 ? 'blue' : 'amber'}>
          {r.completionRate}%
        </Badge>
      ),
    },
  ];

  return (
    <section className="hp-rep-domain-section" aria-label="Doctor performance analytics">
      <div className="hp-rep-section-banner">
        <div>
          <h2>
            <span className="material-symbols-outlined">stethoscope</span>
            Doctor Performance &amp; Workload
          </h2>
          <p>
            Operational workload metrics comparing scheduled volume and completion across your medical roster.
          </p>
        </div>
      </div>

      {/* 6 Compact Metrics */}
      <div className="hp-rep-mini-grid is-6">
        <div className="hp-rep-mini-card">
          <span>Total Doctors</span>
          <strong>{analytics.summary.totalDoctors}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Available Today</span>
          <strong>{analytics.summary.availableDoctors}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>On Leave</span>
          <strong>{analytics.summary.onLeaveDoctors}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Appts Handled</span>
          <strong>{analytics.summary.appointmentsHandled}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Completed Consults</span>
          <strong>{analytics.summary.completedConsultations}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Avg / Doctor</span>
          <strong>{analytics.summary.avgAppointmentsPerDoctor}</strong>
        </div>
      </div>

      <div className="hp-rep-metric-disclaimer">
        <span className="material-symbols-outlined">info</span>
        <span>
          <strong>Metric Definition:</strong> Completion Rate equals Completed Appointments divided by
          Total Scheduled Appointments during the selected date range. This measures operational schedule
          throughput, not clinical quality rankings.
        </span>
      </div>

      <div className="hp-rep-charts-2col is-weighted">
        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Department Workload Comparison</h3>
              <p>Total appointments vs roster headcount by department</p>
            </div>
          </div>
          <GlassBarChart
            data={analytics.departmentWorkload.map((w) => ({
              label: w.label,
              value: w.value,
              subLabel: `${w.doctors} docs · ${w.avgLoad}/doc`,
            }))}
            orientation="horizontal"
            valueSuffix=" appts"
            onBarClick={(bar) =>
              onDrillDown({
                reportType: 'Doctor Report',
                title: `${bar.label} Physicians Workload`,
                customRows: analytics.performanceRows.filter((r) => r.department === bar.label),
              })
            }
          />
        </GlassCard>

        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Doctor Throughput Breakdown</h3>
              <p>Click column headers to sort by Total, Completed, or Completion Rate</p>
            </div>
          </div>
          <ReportTable
            columns={columns}
            rows={analytics.performanceRows}
            defaultSortKey="totalAppointments"
            searchPlaceholder="Search doctor name, MC-DOC ID, department..."
            onRowClick={(row) =>
              onDrillDown({
                reportType: 'Appointment Report',
                title: `Appointments · ${row.doctorName}`,
                customRows: scoped.appointments.filter(
                  (a) => a.doctorId === row.doctorId || a.doctorName === row.doctorName
                ),
              })
            }
          />
        </GlassCard>
      </div>
    </section>
  );
};

export default DoctorAnalytics;
