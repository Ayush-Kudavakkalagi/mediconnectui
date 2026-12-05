import {
  computeAppointmentAnalytics,
  computeDepartmentAnalytics,
  computeDoctorAnalytics,
  computeFinancialAnalytics,
  computePatientAnalytics,
  computeRecruitmentAnalytics,
  filterDatasetsByCriteria,
} from './hospitalReportCalculationService.js';
import { maskSensitiveValue } from './hospitalReportExportService.js';

export const REPORT_TYPES = [
  'Patient Report',
  'Appointment Report',
  'Doctor Report',
  'Department Report',
  'Financial Report',
  'Recruitment Report',
];

export const REPORT_LIBRARY_CATALOG = [
  // Patient Reports
  {
    id: 'pat-registration',
    reportType: 'Patient Report',
    category: 'Patients',
    title: 'Patient Registration Report',
    description: 'New patient registrations across the selected date window with de-identified demographics.',
    icon: 'person_add',
    requiresFinancial: false,
  },
  {
    id: 'pat-demographics',
    reportType: 'Patient Report',
    category: 'Patients',
    title: 'Patient Demographics Report',
    description: 'Age-group segments (Child, Adult, Senior) and verified patient population distribution.',
    icon: 'diversity_3',
    requiresFinancial: false,
  },
  {
    id: 'pat-activity',
    reportType: 'Patient Report',
    category: 'Patients',
    title: 'Patient Activity Report',
    description: 'Active/inactive status breakdown, follow-up obligations, and visit frequency counts.',
    icon: 'monitoring',
    requiresFinancial: false,
  },
  // Appointment Reports
  {
    id: 'apt-daily',
    reportType: 'Appointment Report',
    category: 'Appointments',
    title: 'Daily & Period Appointment Report',
    description: 'Appointment volume, visit statuses, consultation modes, and peak clinic periods.',
    icon: 'calendar_today',
    requiresFinancial: false,
  },
  {
    id: 'apt-status',
    reportType: 'Appointment Report',
    category: 'Appointments',
    title: 'Appointment Status & Completion Report',
    description: 'Completion, cancellation, pending, and no-show rates across active clinical schedules.',
    icon: 'pie_chart',
    requiresFinancial: false,
  },
  {
    id: 'apt-dept',
    reportType: 'Department Report',
    category: 'Appointments',
    title: 'Department Appointment Report',
    description: 'Appointment distribution and throughput compared across active hospital departments.',
    icon: 'domain',
    requiresFinancial: false,
  },
  // Doctor Reports
  {
    id: 'doc-perf',
    reportType: 'Doctor Report',
    category: 'Doctors',
    title: 'Doctor Performance Report',
    description: 'Appointments handled, completed vs cancelled volume, and completion rates per physician.',
    icon: 'stethoscope',
    requiresFinancial: false,
  },
  {
    id: 'doc-workload',
    reportType: 'Doctor Report',
    category: 'Doctors',
    title: 'Doctor Workload & Availability Report',
    description: 'Department staffing coverage, active roster availability, and leave distribution.',
    icon: 'work_history',
    requiresFinancial: false,
  },
  // Financial Reports
  {
    id: 'fin-revenue',
    reportType: 'Financial Report',
    category: 'Financial',
    title: 'Revenue Report',
    description: 'Verified hospital billing revenue breakdown from live payment transactions.',
    icon: 'payments',
    requiresFinancial: true,
  },
  {
    id: 'fin-payments',
    reportType: 'Financial Report',
    category: 'Financial',
    title: 'Payment Summary & Pending Ledger',
    description: 'Collected, pending, and refunded financial transaction records.',
    icon: 'receipt_long',
    requiresFinancial: true,
  },
  // Recruitment Reports
  {
    id: 'rec-vacancies',
    reportType: 'Recruitment Report',
    category: 'Recruitment',
    title: 'Vacancy Summary Report',
    description: 'Published, draft, and closed medical requisitions with candidate pipeline conversion.',
    icon: 'work',
    requiresFinancial: false,
  },
  {
    id: 'rec-applicants',
    reportType: 'Recruitment Report',
    category: 'Recruitment',
    title: 'Applicant Status & Recruitment Report',
    description: 'Shortlisted, interviewed, and selected candidates tracked across hospital departments.',
    icon: 'groups',
    requiresFinancial: false,
  },
];

export const checkReportAvailability = (defOrType, datasets = {}) => {
  const isFinancial =
    typeof defOrType === 'string'
      ? defOrType === 'Financial Report'
      : Boolean(defOrType?.requiresFinancial);

  if (isFinancial) {
    const txs = datasets.transactions || [];
    if (txs.length === 0) {
      return {
        available: false,
        reason: 'Financial transaction ledger is not connected. Zero real payment records exist.',
      };
    }
  }
  return { available: true, reason: '' };
};

export const buildReportPayload = ({
  reportType = 'Appointment Report',
  customTitle = '',
  filters = {},
  datasets = {},
  hospitalProfile = {},
}) => {
  const scoped = filterDatasetsByCriteria(datasets, filters);
  const generatedAt = new Date();
  const generatedAtLabel = generatedAt.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const activeFiltersList = [];
  if (filters.department) activeFiltersList.push(`Dept: ${filters.department}`);
  if (filters.doctorId) {
    const doc = datasets.doctors?.find((d) => d.doctorId === filters.doctorId || d.id === filters.doctorId);
    activeFiltersList.push(`Doctor: ${doc?.name || filters.doctorId}`);
  }
  if (filters.appointmentStatus) activeFiltersList.push(`Status: ${filters.appointmentStatus}`);
  if (filters.patientType && filters.patientType !== 'All Patients') {
    activeFiltersList.push(`Patient Type: ${filters.patientType}`);
  }

  const baseMeta = {
    hospitalName: hospitalProfile?.name || 'MediConnect Hospital',
    dateRangeLabel: scoped.bounds.label,
    appliedFiltersSummary: activeFiltersList.length > 0 ? activeFiltersList.join(' | ') : 'All Records',
    generatedAt: generatedAt.toISOString(),
    generatedAtLabel,
  };

  if (reportType === 'Financial Report') {
    const fin = computeFinancialAnalytics(scoped.transactions);
    if (!fin.available) {
      return {
        ...baseMeta,
        title: customTitle || 'Financial Analytics Report',
        category: 'Financial',
        unavailable: true,
        unavailableReason: 'Financial transaction data is unavailable because no payment ledger records exist yet.',
        summaryMetrics: [],
        columns: [],
        rows: [],
      };
    }
    return {
      ...baseMeta,
      title: customTitle || 'Financial & Revenue Report',
      category: 'Financial',
      unavailable: false,
      summaryMetrics: [
        { label: 'Total Verified Revenue', value: `INR ${fin.totalRevenue.toLocaleString('en-IN')}` },
        { label: 'Payments Received', value: fin.paymentsReceived },
        { label: 'Pending Payments', value: fin.pendingPayments },
      ],
      columns: [
        { key: 'id', label: 'Transaction ID' },
        { key: 'patientRef', label: 'Patient Ref' },
        { key: 'date', label: 'Payment Date' },
        { key: 'method', label: 'Method' },
        { key: 'amount', label: 'Amount' },
        { key: 'status', label: 'Status' },
      ],
      rows: fin.transactions.map((tx) => ({
        id: tx.id,
        patientRef: tx.patientName || tx.patientId,
        date: tx.date || tx.paymentDate,
        method: tx.method || '—',
        amount: Number(tx.amount) || 0,
        status: tx.status,
      })),
    };
  }

  if (reportType === 'Patient Report') {
    const patStats = computePatientAnalytics(scoped, 'daily');
    return {
      ...baseMeta,
      title: customTitle || 'Hospital Patient Analytics Report',
      category: 'Patients',
      unavailable: false,
      summaryMetrics: [
        { label: 'Total Matched Patients', value: scoped.patients.length },
        { label: 'Active Patients', value: patStats.activity.active },
        { label: 'Follow-up Required', value: patStats.activity.followUp },
      ],
      columns: [
        { key: 'patientId', label: 'Patient ID' },
        { key: 'name', label: 'Patient Name' },
        { key: 'ageGroup', label: 'Age / Gender' },
        { key: 'contactMasked', label: 'Contact (Protected)' },
        { key: 'registrationDate', label: 'Registered On' },
        { key: 'status', label: 'Status' },
      ],
      rows: scoped.patients.map((p) => ({
        patientId: p.patientId || p.id,
        name: p.name,
        ageGroup: `${p.age || '—'} yrs · ${p.gender || '—'}`,
        contactMasked: maskSensitiveValue(p.phone),
        registrationDate: p.registrationDate,
        status: p.followUpRequired ? `${p.status} (Follow-up)` : p.status,
      })),
    };
  }

  if (reportType === 'Doctor Report') {
    const docStats = computeDoctorAnalytics(scoped);
    return {
      ...baseMeta,
      title: customTitle || 'Doctor Performance & Workload Report',
      category: 'Doctors',
      unavailable: false,
      summaryMetrics: [
        { label: 'Total Doctors', value: docStats.summary.totalDoctors },
        { label: 'Appointments Handled', value: docStats.summary.appointmentsHandled },
        { label: 'Completed Consultations', value: docStats.summary.completedConsultations },
        { label: 'Avg per Doctor', value: docStats.summary.avgAppointmentsPerDoctor },
      ],
      columns: [
        { key: 'doctorId', label: 'Doctor ID' },
        { key: 'doctorName', label: 'Doctor Name' },
        { key: 'department', label: 'Department' },
        { key: 'totalAppointments', label: 'Total Appts' },
        { key: 'completedAppointments', label: 'Completed' },
        { key: 'cancelledAppointments', label: 'Cancelled' },
        { key: 'completionRate', label: 'Completion %' },
      ],
      rows: docStats.performanceRows.map((r) => ({
        ...r,
        completionRate: `${r.completionRate}%`,
      })),
    };
  }

  if (reportType === 'Department Report') {
    const deptRows = computeDepartmentAnalytics(scoped, hospitalProfile);
    return {
      ...baseMeta,
      title: customTitle || 'Hospital Department Performance Report',
      category: 'Departments',
      unavailable: false,
      summaryMetrics: [
        { label: 'Active Departments', value: deptRows.length },
        { label: 'Total Appointments', value: scoped.appointments.length },
      ],
      columns: [
        { key: 'department', label: 'Department' },
        { key: 'totalDoctors', label: 'Doctors' },
        { key: 'totalPatients', label: 'Patients Seen' },
        { key: 'totalAppointments', label: 'Total Appts' },
        { key: 'completedAppointments', label: 'Completed' },
        { key: 'activityLevel', label: 'Activity' },
      ],
      rows: deptRows,
    };
  }

  if (reportType === 'Recruitment Report') {
    const rec = computeRecruitmentAnalytics(scoped);
    return {
      ...baseMeta,
      title: customTitle || 'Vacancies & Recruitment Summary Report',
      category: 'Recruitment',
      unavailable: false,
      summaryMetrics: [
        { label: 'Total Vacancies', value: rec.summary.totalVacancies },
        { label: 'Published', value: rec.summary.publishedVacancies },
        { label: 'Total Applications', value: rec.summary.totalApplications },
        { label: 'Shortlisted / Selected', value: `${rec.summary.shortlisted} / ${rec.summary.selected}` },
      ],
      columns: [
        { key: 'vacancyId', label: 'Vacancy ID' },
        { key: 'title', label: 'Job Title' },
        { key: 'department', label: 'Department' },
        { key: 'totalApplications', label: 'Applications' },
        { key: 'shortlisted', label: 'Shortlisted' },
        { key: 'selected', label: 'Selected' },
        { key: 'status', label: 'Status' },
      ],
      rows: rec.summaryRows,
    };
  }

  // Default: Appointment Report
  const aptStats = computeAppointmentAnalytics(scoped, 'daily');
  return {
    ...baseMeta,
    title: customTitle || 'Hospital Appointments Operational Report',
    category: 'Appointments',
    unavailable: false,
    summaryMetrics: [
      { label: 'Total Appointments', value: aptStats.overview.total },
      { label: 'Completed', value: aptStats.overview.completed },
      { label: 'Completion Rate', value: `${aptStats.insights.completionRate}%` },
      { label: 'Cancellation Rate', value: `${aptStats.insights.cancellationRate}%` },
    ],
    columns: [
      { key: 'appointmentNumber', label: 'Appointment ID' },
      { key: 'patientName', label: 'Patient' },
      { key: 'doctorName', label: 'Doctor' },
      { key: 'department', label: 'Department' },
      { key: 'date', label: 'Date & Time' },
      { key: 'type', label: 'Visit Type' },
      { key: 'status', label: 'Status' },
    ],
    rows: scoped.appointments.map((a) => ({
      appointmentNumber: a.appointmentNumber || a.id,
      patientName: a.patientName,
      doctorName: a.doctorName,
      department: a.department,
      date: `${a.appointmentDate || a.date} ${a.startTime || a.time}`,
      type: a.appointmentType || a.type,
      status: a.status,
    })),
  };
};
