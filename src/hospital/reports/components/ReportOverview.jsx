/* eslint-disable react/prop-types */
import ReportStatCard from './ReportStatCard';

const ReportOverview = ({ kpis, onDrillDown }) => {
  if (!kpis) return null;

  return (
    <section className="hp-rep-kpi-grid" aria-label="Hospital performance overview">
      <ReportStatCard
        label="Total Patients"
        value={kpis.totalPatients.displayValue}
        caption={kpis.totalPatients.caption}
        trend={kpis.totalPatients.trend}
        trendPositive={kpis.totalPatients.trendPositive}
        icon="groups"
        tone="blue"
        onClick={() => onDrillDown({ reportType: 'Patient Report', title: 'Patient Directory Breakdown' })}
      />

      <ReportStatCard
        label="Total Appointments"
        value={kpis.totalAppointments.displayValue}
        caption={kpis.totalAppointments.caption}
        trend={kpis.totalAppointments.trend}
        trendPositive={kpis.totalAppointments.trendPositive}
        icon="calendar_month"
        tone="purple"
        onClick={() => onDrillDown({ reportType: 'Appointment Report', title: 'Period Appointment Records' })}
      />

      <ReportStatCard
        label="Total Doctors"
        value={kpis.totalDoctors.displayValue}
        caption={kpis.totalDoctors.caption}
        trend={kpis.totalDoctors.trend}
        trendPositive={kpis.totalDoctors.trendPositive}
        icon="stethoscope"
        tone="green"
        onClick={() => onDrillDown({ reportType: 'Doctor Report', title: 'Doctor Roster & Workload' })}
      />

      <ReportStatCard
        label="Total Revenue"
        value={kpis.totalRevenue.displayValue}
        caption={kpis.totalRevenue.caption}
        trend={kpis.totalRevenue.trend}
        trendPositive={kpis.totalRevenue.trendPositive}
        icon="account_balance_wallet"
        tone="amber"
        unavailable={!kpis.totalRevenue.available}
        onClick={() =>
          onDrillDown({ reportType: 'Financial Report', title: 'Financial Transaction Ledger' })
        }
      />
    </section>
  );
};

export default ReportOverview;
