import { getAgeGroup } from './hospitalPatientService.js';
import { computeDoctorLiveAvailability, getTodayIsoDate } from './hospitalDoctorService.js';
import { PENDING_STATUSES, parseTimeToMinutes } from './hospitalAppointmentService.js';
import { normalizeVacancyStatus } from './hospitalVacancyService.js';

export const DATE_RANGE_PRESETS = [
  { value: 'today', label: 'Today' },
  { value: 'yesterday', label: 'Yesterday' },
  { value: '7d', label: 'Last 7 Days' },
  { value: '30d', label: 'Last 30 Days' },
  { value: '3m', label: 'Last 3 Months' },
  { value: '6m', label: 'Last 6 Months' },
  { value: 'year', label: 'This Year' },
  { value: 'custom', label: 'Custom Date Range' },
];

export const PATIENT_TYPE_OPTIONS = [
  'All Patients',
  'New',
  'Returning',
  'Active',
  'Inactive',
  'Follow-up Required',
];

export const REPORT_CATEGORY_OPTIONS = [
  'All Categories',
  'Overview',
  'Patients',
  'Appointments',
  'Doctors',
  'Departments',
  'Financial',
  'Recruitment',
];

const addDaysIso = (baseIso, offsetDays) => {
  const d = new Date(`${baseIso}T12:00:00`);
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
};

export const getDateRangeBounds = (preset = '30d', customStart = '', customEnd = '') => {
  const today = getTodayIsoDate();
  if (preset === 'today') return { startDate: today, endDate: today, label: 'Today' };
  if (preset === 'yesterday') {
    const yest = addDaysIso(today, -1);
    return { startDate: yest, endDate: yest, label: 'Yesterday' };
  }
  if (preset === '7d') return { startDate: addDaysIso(today, -6), endDate: today, label: 'Last 7 Days' };
  if (preset === '30d') return { startDate: addDaysIso(today, -29), endDate: today, label: 'Last 30 Days' };
  if (preset === '3m') return { startDate: addDaysIso(today, -89), endDate: today, label: 'Last 3 Months' };
  if (preset === '6m') return { startDate: addDaysIso(today, -179), endDate: today, label: 'Last 6 Months' };
  if (preset === 'year') {
    const startYear = `${today.slice(0, 4)}-01-01`;
    return { startDate: startYear, endDate: today, label: 'This Year' };
  }
  if (preset === 'custom') {
    const s = customStart || addDaysIso(today, -29);
    const e = customEnd || today;
    return { startDate: s, endDate: e, label: `${s} to ${e}` };
  }
  return { startDate: addDaysIso(today, -29), endDate: today, label: 'Last 30 Days' };
};

export const getPreviousPeriodBounds = (startDate, endDate) => {
  const s = new Date(`${startDate}T12:00:00`);
  const e = new Date(`${endDate}T12:00:00`);
  const spanDays = Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1);
  const prevEnd = addDaysIso(startDate, -1);
  const prevStart = addDaysIso(prevEnd, -(spanDays - 1));
  return { startDate: prevStart, endDate: prevEnd, spanDays };
};

export const validateDateFilter = (filters = {}) => {
  if (filters.datePreset === 'custom') {
    if (!filters.startDate || !filters.endDate) {
      return 'Both start and end dates are required for a custom range.';
    }
    if (filters.endDate < filters.startDate) {
      return 'End date cannot be earlier than start date.';
    }
  }
  return '';
};

const isWithinBounds = (isoDate, startDate, endDate) => {
  if (!isoDate) return false;
  const clean = String(isoDate).slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) return false;
  return clean >= startDate && clean <= endDate;
};

const formatBucketLabel = (isoDate, grouping) => {
  if (!isoDate) return '—';
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  if (grouping === 'monthly') {
    return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
  }
  if (grouping === 'weekly') {
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d);
    monday.setDate(diff);
    return `Wk ${monday.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}`;
  }
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
};

const getBucketKey = (isoDate, grouping) => {
  if (!isoDate) return '';
  if (grouping === 'monthly') return isoDate.slice(0, 7);
  if (grouping === 'weekly') {
    const d = new Date(`${isoDate}T12:00:00`);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(d);
    monday.setDate(diff);
    return `${monday.getFullYear()}-${String(monday.getMonth() + 1).padStart(2, '0')}-${String(
      monday.getDate()
    ).padStart(2, '0')}`;
  }
  return isoDate.slice(0, 10);
};

export const filterDatasetsByCriteria = (
  { patients = [], appointments = [], doctors = [], vacancies = [], applications = [], transactions = [] },
  filters = {}
) => {
  const bounds = getDateRangeBounds(filters.datePreset, filters.startDate, filters.endDate);
  const prevBounds = getPreviousPeriodBounds(bounds.startDate, bounds.endDate);

  // Appointment visit counts per patient for Returning classification
  const visitCounts = new Map();
  appointments.forEach((a) => {
    if (a.patientId) {
      visitCounts.set(a.patientId, (visitCounts.get(a.patientId) || 0) + 1);
    }
  });

  const patientMatchesType = (p) => {
    const type = filters.patientType || 'All Patients';
    if (type === 'All Patients') return true;
    if (type === 'Active') return p.status === 'Active';
    if (type === 'Inactive') return p.status === 'Inactive';
    if (type === 'Follow-up Required') return Boolean(p.followUpRequired);
    if (type === 'New') return isWithinBounds(p.registrationDate, bounds.startDate, bounds.endDate);
    if (type === 'Returning') return (visitCounts.get(p.patientId || p.id) || 0) > 1;
    return true;
  };

  const filteredDoctors = doctors.filter((d) => {
    if (filters.department && d.department !== filters.department) return false;
    if (filters.doctorId && d.doctorId !== filters.doctorId && d.id !== filters.doctorId) return false;
    return true;
  });

  const scopedAppointmentsAllDates = appointments.filter((a) => {
    if (filters.department && a.department !== filters.department) return false;
    if (filters.doctorId && a.doctorId !== filters.doctorId) return false;
    if (filters.appointmentStatus && a.status !== filters.appointmentStatus) return false;
    return true;
  });

  const filteredAppointments = scopedAppointmentsAllDates.filter((a) =>
    isWithinBounds(a.appointmentDate || a.date, bounds.startDate, bounds.endDate)
  );

  const prevAppointments = scopedAppointmentsAllDates.filter((a) =>
    isWithinBounds(a.appointmentDate || a.date, prevBounds.startDate, prevBounds.endDate)
  );

  const departmentDoctorPatientIds = new Set(
    scopedAppointmentsAllDates.map((a) => a.patientId).filter(Boolean)
  );

  const filteredPatientsBase = patients.filter((p) => {
    if (!patientMatchesType(p)) return false;
    if (filters.department || filters.doctorId) {
      return departmentDoctorPatientIds.has(p.patientId || p.id);
    }
    return true;
  });

  const periodNewPatients = filteredPatientsBase.filter((p) =>
    isWithinBounds(p.registrationDate, bounds.startDate, bounds.endDate)
  );
  const prevPeriodNewPatients = filteredPatientsBase.filter((p) =>
    isWithinBounds(p.registrationDate, prevBounds.startDate, prevBounds.endDate)
  );

  const filteredVacancies = vacancies.filter((v) => {
    if (filters.department && v.department !== filters.department) return false;
    return true;
  });

  const allowedVacancyIds = new Set(filteredVacancies.map((v) => v.vacancyId || v.id));

  const filteredApplications = applications.filter((app) => {
    if (filters.department && !allowedVacancyIds.has(app.vacancyId) && app.department !== filters.department) {
      return false;
    }
    return isWithinBounds(app.appliedDate, bounds.startDate, bounds.endDate);
  });

  const filteredTransactions = (Array.isArray(transactions) ? transactions : []).filter((tx) => {
    if (filters.department && tx.department && tx.department !== filters.department) return false;
    return isWithinBounds(tx.date || tx.paymentDate, bounds.startDate, bounds.endDate);
  });

  return {
    bounds,
    prevBounds,
    patients: filteredPatientsBase,
    periodNewPatients,
    prevPeriodNewPatients,
    appointments: filteredAppointments,
    prevAppointments,
    doctors: filteredDoctors,
    vacancies: filteredVacancies,
    applications: filteredApplications,
    allApplications: applications.filter(
      (app) => !filters.department || allowedVacancyIds.has(app.vacancyId) || app.department === filters.department
    ),
    transactions: filteredTransactions,
    visitCounts,
  };
};

const computeDeltaPct = (current, previous) => {
  if (previous === 0) {
    if (current === 0) return { label: 'No change vs prev', positive: null };
    return { label: `+${current} new in period`, positive: true };
  }
  const diffPct = Math.round(((current - previous) / previous) * 100);
  if (diffPct === 0) return { label: '0% vs prev period', positive: null };
  return {
    label: `${diffPct > 0 ? '+' : ''}${diffPct}% vs prev period`,
    positive: diffPct > 0,
  };
};

export const computeOverviewKpis = (scoped) => {
  const apptDelta = computeDeltaPct(scoped.appointments.length, scoped.prevAppointments.length);
  const patDelta = computeDeltaPct(
    scoped.periodNewPatients.length,
    scoped.prevPeriodNewPatients.length
  );

  const activeDoctorsCount = scoped.doctors.filter((d) => d.active !== false).length;
  const completedAppts = scoped.appointments.filter((a) => a.status === 'Completed').length;

  const hasFinancialData = scoped.transactions.length > 0;
  const paidTotal = scoped.transactions
    .filter((t) => String(t.status || '').toLowerCase() === 'paid')
    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

  return {
    totalPatients: {
      value: scoped.patients.length,
      displayValue: scoped.patients.length.toLocaleString('en-IN'),
      caption: `${scoped.periodNewPatients.length} registered in selected range`,
      trend: patDelta.label,
      trendPositive: patDelta.positive,
    },
    totalAppointments: {
      value: scoped.appointments.length,
      displayValue: scoped.appointments.length.toLocaleString('en-IN'),
      caption: `${completedAppts} completed · ${scoped.appointments.filter((a) => PENDING_STATUSES.has(a.status)).length} active`,
      trend: apptDelta.label,
      trendPositive: apptDelta.positive,
    },
    totalDoctors: {
      value: scoped.doctors.length,
      displayValue: scoped.doctors.length.toLocaleString('en-IN'),
      caption: `${activeDoctorsCount} active roster physicians`,
      trend: `${new Set(scoped.doctors.map((d) => d.department).filter(Boolean)).size} depts covered`,
      trendPositive: true,
    },
    totalRevenue: {
      available: hasFinancialData,
      value: hasFinancialData ? paidTotal : null,
      displayValue: hasFinancialData ? `₹ ${paidTotal.toLocaleString('en-IN')}` : 'Unavailable',
      caption: hasFinancialData
        ? `${scoped.transactions.length} verified payment records`
        : 'No payment ledger connected',
      trend: hasFinancialData ? 'Verified payments' : 'Requires billing API',
      trendPositive: null,
    },
  };
};

export const computePatientAnalytics = (scoped, grouping = 'daily') => {
  const bucketMap = new Map();
  scoped.patients.forEach((p) => {
    const regDate = p.registrationDate;
    if (!regDate) return;
    if (!isWithinBounds(regDate, scoped.bounds.startDate, scoped.bounds.endDate)) return;
    const key = getBucketKey(regDate, grouping);
    const existing = bucketMap.get(key) || {
      key,
      label: formatBucketLabel(regDate, grouping),
      value: 0,
      isoStart: regDate,
    };
    existing.value += 1;
    bucketMap.set(key, existing);
  });

  const registrationSeries = Array.from(bucketMap.values()).sort((a, b) =>
    a.key.localeCompare(b.key)
  );

  // Age groups
  const ageMap = { Child: 0, Adult: 0, 'Senior Citizen': 0 };
  scoped.patients.forEach((p) => {
    const grp = getAgeGroup(p.age);
    if (grp && ageMap[grp] !== undefined) ageMap[grp] += 1;
  });
  const ageGroups = Object.entries(ageMap).map(([label, value]) => ({
    label,
    value,
  }));

  // Gender distribution (only include if meaningful data exists)
  const genderCounts = new Map();
  scoped.patients.forEach((p) => {
    const g = p.gender || p.personalInfo?.gender;
    if (g && g !== 'Unknown') {
      genderCounts.set(g, (genderCounts.get(g) || 0) + 1);
    }
  });
  const genderDistribution = Array.from(genderCounts.entries()).map(([label, value]) => ({
    label,
    value,
  }));

  const newCount = scoped.periodNewPatients.length;
  const returningCount = scoped.patients.filter(
    (p) => (scoped.visitCounts.get(p.patientId || p.id) || 0) > 1
  ).length;

  const activeCount = scoped.patients.filter((p) => p.status === 'Active').length;
  const inactiveCount = scoped.patients.filter((p) => p.status === 'Inactive').length;
  const followUpCount = scoped.patients.filter((p) => p.followUpRequired).length;

  // Authorized frequent visitors summary (counts & ID reference, excludes clinical private notes)
  const freqMap = new Map();
  scoped.appointments.forEach((a) => {
    if (!a.patientId) return;
    const cur = freqMap.get(a.patientId) || {
      patientId: a.patientId,
      patientName: a.patientName,
      visits: 0,
      completed: 0,
      lastVisit: a.appointmentDate || a.date,
    };
    cur.visits += 1;
    if (a.status === 'Completed') cur.completed += 1;
    if ((a.appointmentDate || a.date) > cur.lastVisit) {
      cur.lastVisit = a.appointmentDate || a.date;
    }
    freqMap.set(a.patientId, cur);
  });

  const frequentPatients = Array.from(freqMap.values())
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 6);

  return {
    registrationSeries,
    ageGroups,
    genderDistribution,
    newVsReturning: [
      { label: 'New in Period', value: newCount },
      { label: 'Returning Patients', value: returningCount },
    ],
    activity: {
      active: activeCount,
      inactive: inactiveCount,
      followUp: followUpCount,
    },
    frequentPatients,
  };
};

export const computeAppointmentAnalytics = (scoped, grouping = 'daily') => {
  const total = scoped.appointments.length;
  const completed = scoped.appointments.filter((a) => a.status === 'Completed').length;
  const pending = scoped.appointments.filter((a) => PENDING_STATUSES.has(a.status)).length;
  const cancelled = scoped.appointments.filter((a) => a.status === 'Cancelled').length;
  const noShow = scoped.appointments.filter((a) => a.status === 'No Show').length;

  const bucketMap = new Map();
  scoped.appointments.forEach((a) => {
    const d = a.appointmentDate || a.date;
    if (!d) return;
    const key = getBucketKey(d, grouping);
    const cur = bucketMap.get(key) || {
      key,
      label: formatBucketLabel(d, grouping),
      value: 0,
      isoStart: d,
    };
    cur.value += 1;
    bucketMap.set(key, cur);
  });

  const trendSeries = Array.from(bucketMap.values()).sort((a, b) =>
    a.key.localeCompare(b.key)
  );

  const statusDistribution = [
    { key: 'Completed', label: 'Completed', value: completed, color: '#10b981' },
    { key: 'Pending', label: 'Active / Pending', value: pending, color: '#1474e6' },
    { key: 'Cancelled', label: 'Cancelled', value: cancelled, color: '#f59e0b' },
    { key: 'No Show', label: 'No Show', value: noShow, color: '#ef4444' },
  ];

  // Department-wise appointments
  const deptMap = new Map();
  scoped.appointments.forEach((a) => {
    const dept = a.department || 'General Medicine';
    deptMap.set(dept, (deptMap.get(dept) || 0) + 1);
  });
  const departmentAppointments = Array.from(deptMap.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  // Peak Day of Week
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayCounts = new Map();
  const slotCounts = { Morning: 0, Afternoon: 0, Evening: 0 };

  scoped.appointments.forEach((a) => {
    const dateStr = a.appointmentDate || a.date;
    if (dateStr) {
      const dt = new Date(`${dateStr}T12:00:00`);
      if (!Number.isNaN(dt.getTime())) {
        const dayName = dayNames[dt.getDay()];
        dayCounts.set(dayName, (dayCounts.get(dayName) || 0) + 1);
      }
    }
    const mins = parseTimeToMinutes(a.startTime || a.time);
    if (mins < 720) slotCounts.Morning += 1;
    else if (mins < 1020) slotCounts.Afternoon += 1;
    else slotCounts.Evening += 1;
  });

  const peakDayEntry = Array.from(dayCounts.entries()).sort((a, b) => b[1] - a[1])[0];
  const peakSlotEntry = Object.entries(slotCounts).sort((a, b) => b[1] - a[1])[0];

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const cancellationRate = total > 0 ? Math.round((cancelled / total) * 100) : 0;
  const noShowRate = total > 0 ? Math.round((noShow / total) * 100) : 0;

  return {
    overview: { total, completed, pending, cancelled, noShow },
    trendSeries,
    statusDistribution,
    departmentAppointments,
    insights: {
      peakDay: peakDayEntry ? `${peakDayEntry[0]} (${peakDayEntry[1]} appts)` : 'Insufficient data',
      peakPeriod: peakSlotEntry && peakSlotEntry[1] > 0 ? `${peakSlotEntry[0]} (${peakSlotEntry[1]} appts)` : 'Insufficient data',
      completionRate,
      cancellationRate,
      noShowRate,
    },
  };
};

export const computeDoctorAnalytics = (scoped) => {
  const todayIso = getTodayIsoDate();
  let available = 0;
  let onLeave = 0;

  scoped.doctors.forEach((doc) => {
    const live = computeDoctorLiveAvailability(doc, scoped.appointments, todayIso);
    if (live === 'On Leave') onLeave += 1;
    else if (live === 'Available' || live === 'Busy') available += 1;
  });

  const handledTotal = scoped.appointments.length;
  const completedTotal = scoped.appointments.filter((a) => a.status === 'Completed').length;
  const avgPerDoctor =
    scoped.doctors.length > 0
      ? Number((handledTotal / scoped.doctors.length).toFixed(1))
      : 0;

  // Department workload comparison
  const deptWorkloadMap = new Map();
  scoped.doctors.forEach((doc) => {
    const dept = doc.department || 'General Medicine';
    if (!deptWorkloadMap.has(dept)) deptWorkloadMap.set(dept, { doctors: 0, appointments: 0 });
    deptWorkloadMap.get(dept).doctors += 1;
  });
  scoped.appointments.forEach((appt) => {
    const dept = appt.department || 'General Medicine';
    if (!deptWorkloadMap.has(dept)) deptWorkloadMap.set(dept, { doctors: 0, appointments: 0 });
    deptWorkloadMap.get(dept).appointments += 1;
  });

  const departmentWorkload = Array.from(deptWorkloadMap.entries())
    .map(([label, counts]) => ({
      label,
      value: counts.appointments,
      doctors: counts.doctors,
      avgLoad: counts.doctors > 0 ? Number((counts.appointments / counts.doctors).toFixed(1)) : counts.appointments,
    }))
    .sort((a, b) => b.value - a.value);

  const performanceRows = scoped.doctors.map((doc) => {
    const docAppts = scoped.appointments.filter(
      (a) => a.doctorId === doc.doctorId || a.doctorId === doc.id || a.doctorName === doc.name
    );
    const total = docAppts.length;
    const completed = docAppts.filter((a) => a.status === 'Completed').length;
    const cancelled = docAppts.filter((a) => a.status === 'Cancelled').length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    return {
      id: doc.id,
      doctorId: doc.doctorId || doc.id,
      doctorName: doc.name,
      department: doc.department || 'General Medicine',
      totalAppointments: total,
      completedAppointments: completed,
      cancelledAppointments: cancelled,
      completionRate,
    };
  });

  return {
    summary: {
      totalDoctors: scoped.doctors.length,
      availableDoctors: available,
      onLeaveDoctors: onLeave,
      appointmentsHandled: handledTotal,
      completedConsultations: completedTotal,
      avgAppointmentsPerDoctor: avgPerDoctor,
    },
    departmentWorkload,
    performanceRows,
  };
};

export const computeDepartmentAnalytics = (scoped, hospitalProfile = {}) => {
  // Include ONLY real hospital departments found in doctors, hospitalProfile, vacancies, or appointments
  const deptSet = new Set();
  (hospitalProfile.departments || []).forEach((d) => {
    if (d?.name) deptSet.add(d.name);
  });
  scoped.doctors.forEach((d) => {
    if (d.department) deptSet.add(d.department);
  });
  scoped.appointments.forEach((a) => {
    if (a.department) deptSet.add(a.department);
  });

  const rows = Array.from(deptSet).map((deptName) => {
    const deptDoctors = scoped.doctors.filter((d) => d.department === deptName);
    const deptAppts = scoped.appointments.filter((a) => a.department === deptName);
    const completed = deptAppts.filter((a) => a.status === 'Completed').length;
    const uniquePatients = new Set(deptAppts.map((a) => a.patientId).filter(Boolean)).size;
    const activityLevel =
      deptAppts.length >= 4
        ? 'High Activity'
        : deptAppts.length >= 2
        ? 'Moderate Activity'
        : 'Low Activity';

    return {
      department: deptName,
      totalDoctors: deptDoctors.length,
      totalPatients: uniquePatients,
      totalAppointments: deptAppts.length,
      completedAppointments: completed,
      activityLevel,
    };
  });

  rows.sort((a, b) => b.totalAppointments - a.totalAppointments);
  return rows;
};

export const computeFinancialAnalytics = (transactions = []) => {
  if (!Array.isArray(transactions) || transactions.length === 0) {
    return {
      available: false,
      totalRevenue: null,
      paymentsReceived: 0,
      pendingPayments: 0,
      refundedAmount: 0,
      avgTransactionValue: null,
      trendSeries: [],
      statusDistribution: [],
      methodDistribution: [],
      transactions: [],
    };
  }

  const paid = transactions.filter((t) => t.status === 'Paid');
  const pending = transactions.filter((t) => t.status === 'Pending');
  const refunded = transactions.filter((t) => t.status === 'Refunded');

  const totalRevenue = paid.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const refundedAmount = refunded.reduce((sum, t) => sum + (Number(t.amount) || 0), 0);
  const avgTransactionValue = paid.length > 0 ? Math.round(totalRevenue / paid.length) : 0;

  return {
    available: true,
    totalRevenue,
    paymentsReceived: paid.length,
    pendingPayments: pending.length,
    refundedAmount,
    avgTransactionValue,
    trendSeries: [],
    statusDistribution: [
      { label: 'Paid', value: paid.length, color: '#10b981' },
      { label: 'Pending', value: pending.length, color: '#f59e0b' },
      { label: 'Refunded', value: refunded.length, color: '#ef4444' },
    ],
    methodDistribution: [],
    transactions,
  };
};

export const computeRecruitmentAnalytics = (scoped) => {
  const totalVacancies = scoped.vacancies.length;
  const publishedVacancies = scoped.vacancies.filter(
    (v) => normalizeVacancyStatus(v) === 'Published'
  ).length;
  const closedVacancies = scoped.vacancies.filter(
    (v) => normalizeVacancyStatus(v) === 'Closed'
  ).length;

  const totalApplications = scoped.allApplications.length;
  const shortlisted = scoped.allApplications.filter(
    (a) => a.status === 'Shortlisted' || a.status === 'Interview Scheduled'
  ).length;
  const selected = scoped.allApplications.filter((a) => a.status === 'Selected').length;

  // Applications over time
  const appTimeMap = new Map();
  scoped.allApplications.forEach((a) => {
    if (!a.appliedDate) return;
    const lbl = formatBucketLabel(a.appliedDate, 'daily');
    const cur = appTimeMap.get(a.appliedDate) || {
      key: a.appliedDate,
      label: lbl,
      value: 0,
    };
    cur.value += 1;
    appTimeMap.set(a.appliedDate, cur);
  });
  const applicationsOverTime = Array.from(appTimeMap.values()).sort((a, b) =>
    a.key.localeCompare(b.key)
  );

  // Department-wise vacancies
  const deptVacMap = new Map();
  scoped.vacancies.forEach((v) => {
    const dept = v.department || 'General';
    deptVacMap.set(dept, (deptVacMap.get(dept) || 0) + 1);
  });
  const departmentVacancies = Array.from(deptVacMap.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value);

  // Application status distribution
  const statusList = ['New', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected'];
  const colors = ['#1474e6', '#6366f1', '#0d9488', '#7c3aed', '#10b981', '#ef4444'];
  const statusDistribution = statusList.map((st, idx) => ({
    key: st,
    label: st,
    value: scoped.allApplications.filter((a) => a.status === st).length,
    color: colors[idx],
  }));

  const summaryRows = scoped.vacancies.map((v) => {
    const apps = scoped.allApplications.filter(
      (a) => a.vacancyId === v.vacancyId || a.vacancyId === v.id
    );
    return {
      vacancyId: v.vacancyId || v.id,
      title: v.title,
      department: v.department,
      totalApplications: apps.length,
      shortlisted: apps.filter((a) => a.status === 'Shortlisted' || a.status === 'Interview Scheduled').length,
      selected: apps.filter((a) => a.status === 'Selected').length,
      status: normalizeVacancyStatus(v),
    };
  });

  return {
    summary: {
      totalVacancies,
      publishedVacancies,
      closedVacancies,
      totalApplications,
      shortlisted,
      selected,
    },
    applicationsOverTime,
    departmentVacancies,
    statusDistribution,
    summaryRows,
  };
};
