/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { StatCard } from '../../../../shared/components/cards';

const AppointmentKpiGrid = ({ appointments = [] }) => {
  const counts = useMemo(() => {
    let confirmed = 0;
    let waiting = 0;
    let inConsultation = 0;
    let completed = 0;
    let cancelled = 0;
    let scheduled = 0;
    let noShow = 0;

    appointments.forEach((appt) => {
      switch (appt.status) {
        case 'Confirmed':
          confirmed += 1;
          break;
        case 'Checked In':
        case 'Waiting':
          waiting += 1;
          break;
        case 'In Consultation':
          inConsultation += 1;
          break;
        case 'Completed':
          completed += 1;
          break;
        case 'Cancelled':
          cancelled += 1;
          break;
        case 'No Show':
          noShow += 1;
          break;
        default:
          scheduled += 1;
          break;
      }
    });

    return {
      total: appointments.length,
      confirmed,
      waiting,
      inConsultation,
      completed,
      cancelled,
      scheduled,
      noShow,
    };
  }, [appointments]);

  return (
    <section
      className="dp-appt-kpi-grid"
      aria-label="Appointment overview statistics"
    >
      <StatCard
        label="Total Appointments"
        value={counts.total}
        trend={`${counts.scheduled} pending confirm`}
        icon="calendar_month"
        tone="blue"
      />
      <StatCard
        label="Confirmed"
        value={counts.confirmed}
        trend="Ready for arrival"
        icon="check_circle"
        tone="teal"
      />
      <StatCard
        label="Waiting"
        value={counts.waiting}
        trend="Checked-in OPD queue"
        icon="hourglass_top"
        tone="amber"
      />
      <StatCard
        label="In Consultation"
        value={counts.inConsultation}
        trend="Active visit now"
        icon="stethoscope"
        tone="purple"
      />
      <StatCard
        label="Completed"
        value={counts.completed}
        trend="Closed visits"
        icon="task_alt"
        tone="green"
      />
      <StatCard
        label="Cancelled"
        value={counts.cancelled}
        trend={counts.noShow > 0 ? `${counts.noShow} no-show recorded` : 'Released slots'}
        icon="cancel"
        tone="amber"
      />
    </section>
  );
};

export default AppointmentKpiGrid;
