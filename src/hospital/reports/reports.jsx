import { useMemo, useState } from 'react';
import { useHospital } from '../../shared/hooks/useHospital';
import { isHospitalAuthenticated } from '../../shared/utils/auth';
import { formatDate } from '../../shared/utils/formatters';
import { Modal } from '../../shared/components/modals';
import { Badge, GlassCard } from '../../shared/components/ui-elements';
import {
  computeOverviewKpis,
  filterDatasetsByCriteria,
  getDateRangeBounds,
} from '../../shared/services/hospitalReportCalculationService';
import { getTodayIsoDate } from '../../shared/services/hospitalDoctorService';
import {
  buildReportPayload,
} from '../../shared/services/hospitalReportService';
import {
  exportReportAsCsv,
  exportReportAsExcelSpreadsheet,
  exportReportAsPdf,
} from '../../shared/services/hospitalReportExportService';
import ReportsHeader from './components/ReportsHeader';
import ReportFilters from './components/ReportFilters';
import ReportOverview from './components/ReportOverview';
import PatientAnalytics from './components/PatientAnalytics';
import AppointmentAnalytics from './components/AppointmentAnalytics';
import DoctorAnalytics from './components/DoctorAnalytics';
import DepartmentAnalytics from './components/DepartmentAnalytics';
import FinancialAnalytics from './components/FinancialAnalytics';
import RecruitmentAnalytics from './components/RecruitmentAnalytics';
import ReportLibrary from './components/ReportLibrary';
import GenerateReportModal from './components/GenerateReportModal';
import ReportDetails from './components/ReportDetails';
import ReportEmptyState from './components/ReportEmptyState';
import '../../shared/components/cards/cards.css';
import './reports.css';

const createDefaultFilters = () => ({
  datePreset: '30d',
  startDate: getTodayIsoDate(),
  endDate: getTodayIsoDate(),
  department: '',
  doctorId: '',
  appointmentStatus: '',
  patientType: 'All Patients',
  reportCategory: 'All Categories',
});

const Reports = () => {
  const {
    hospitalProfile,
    patients,
    appointments,
    doctors,
    vacancies,
    applications,
    transactions = [],
    reports,
    generateReport,
    showToast,
  } = useHospital();

  const [appliedFilters, setAppliedFilters] = useState(createDefaultFilters);
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState(() =>
    new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  );
  const [drillDownPayload, setDrillDownPayload] = useState(null);
  const [generateModalState, setGenerateModalState] = useState({
    open: false,
    reportType: 'Appointment Report',
    customTitle: '',
  });
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  const isAuthorized = isHospitalAuthenticated();

  const datasets = useMemo(
    () => ({
      patients,
      appointments,
      doctors,
      vacancies,
      applications,
      transactions,
    }),
    [patients, appointments, doctors, vacancies, applications, transactions]
  );

  const scoped = useMemo(
    () => filterDatasetsByCriteria(datasets, appliedFilters),
    [datasets, appliedFilters]
  );

  const kpis = useMemo(() => computeOverviewKpis(scoped), [scoped]);

  const departments = useMemo(() => {
    const set = new Set();
    (hospitalProfile?.departments || []).forEach((d) => d?.name && set.add(d.name));
    doctors.forEach((d) => d?.department && set.add(d.department));
    appointments.forEach((a) => a?.department && set.add(a.department));
    vacancies.forEach((v) => v?.department && set.add(v.department));
    return Array.from(set);
  }, [hospitalProfile?.departments, doctors, appointments, vacancies]);

  const dateRangeLabel = useMemo(
    () =>
      getDateRangeBounds(
        appliedFilters.datePreset,
        appliedFilters.startDate,
        appliedFilters.endDate
      ).label,
    [appliedFilters]
  );

  const handleApplyFilters = (nextFilters) => {
    setAppliedFilters(nextFilters);
    setLastUpdatedLabel(
      new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    );
    showToast('Analytics updated for selected filters.', 'info');
  };

  const handleResetFilters = () => {
    const clean = createDefaultFilters();
    setAppliedFilters(clean);
    setLastUpdatedLabel(
      new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
    );
    showToast('Analytics filters reset.', 'info');
    return clean;
  };

  const handleExportPayload = (payload, format = 'csv') => {
    try {
      let file = '';
      if (format === 'pdf') file = exportReportAsPdf(payload);
      else if (format === 'excel') file = exportReportAsExcelSpreadsheet(payload);
      else file = exportReportAsCsv(payload);
      showToast(`Exported ${file}`);
    } catch (err) {
      showToast(err.message || 'Unable to export report.', 'error');
    }
  };

  const handleHeaderExport = (format) => {
    const cat = appliedFilters.reportCategory;
    const typeMap = {
      Patients: 'Patient Report',
      Doctors: 'Doctor Report',
      Departments: 'Department Report',
      Financial: 'Financial Report',
      Recruitment: 'Recruitment Report',
    };
    const reportType = typeMap[cat] || 'Appointment Report';
    const payload = buildReportPayload({
      reportType,
      filters: appliedFilters,
      datasets,
      hospitalProfile,
    });
    handleExportPayload(payload, format);
  };

  const handleDrillDown = ({
    reportType = 'Appointment Report',
    title = '',
    customRows = null,
    customColumns = null,
    customSummary = null,
  }) => {
    const payload = buildReportPayload({
      reportType,
      customTitle: title,
      filters: appliedFilters,
      datasets: customRows && !customColumns
        ? {
            ...datasets,
            patients: reportType === 'Patient Report' ? customRows : datasets.patients,
            appointments: reportType === 'Appointment Report' ? customRows : datasets.appointments,
          }
        : datasets,
      hospitalProfile,
    });

    if (customColumns && customRows) {
      payload.columns = customColumns;
      payload.rows = customRows;
      payload.summaryMetrics = customSummary || [
        { label: 'Matched Records', value: customRows.length },
      ];
    } else if (
      customRows &&
      (reportType === 'Doctor Report' || reportType === 'Recruitment Report')
    ) {
      payload.rows = customRows;
    }

    setDrillDownPayload(payload);
    if (typeof document !== 'undefined') {
      document.querySelector('.hp-main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  if (!isAuthorized) {
    return (
      <div className="hp-reports-page">
        <ReportEmptyState variant="unauthorized" />
      </div>
    );
  }

  if (drillDownPayload) {
    return (
      <div className="hp-reports-page">
        <ReportDetails
          payload={drillDownPayload}
          onBack={() => setDrillDownPayload(null)}
          onExportFormat={handleExportPayload}
        />
      </div>
    );
  }

  const activeCategory = appliedFilters.reportCategory || 'All Categories';
  const showSection = (cat) =>
    activeCategory === 'All Categories' || activeCategory === cat;

  return (
    <div className="hp-reports-page">
      <ReportsHeader
        dateRangeLabel={dateRangeLabel}
        onOpenGenerateModal={() =>
          setGenerateModalState({
            open: true,
            reportType: 'Appointment Report',
            customTitle: '',
          })
        }
        onExportFormat={handleHeaderExport}
        onJumpToLibrary={() => {
          document.getElementById('report-library-section')?.scrollIntoView({
            behavior: 'smooth',
          });
        }}
        onOpenGeneratedHistory={() => setHistoryModalOpen(true)}
        onResetFilters={handleResetFilters}
      />

      <ReportFilters
        appliedFilters={appliedFilters}
        onApplyFilters={handleApplyFilters}
        onResetFilters={handleResetFilters}
        departments={departments}
        doctors={doctors}
        lastUpdatedLabel={lastUpdatedLabel}
      />

      {/* KPI Overview */}
      {(activeCategory === 'All Categories' || activeCategory === 'Overview') && (
        <ReportOverview kpis={kpis} onDrillDown={handleDrillDown} />
      )}

      {showSection('Appointments') && (
        <AppointmentAnalytics scoped={scoped} onDrillDown={handleDrillDown} />
      )}

      {showSection('Patients') && (
        <PatientAnalytics scoped={scoped} onDrillDown={handleDrillDown} />
      )}

      {showSection('Doctors') && (
        <DoctorAnalytics scoped={scoped} onDrillDown={handleDrillDown} />
      )}

      {showSection('Departments') && (
        <DepartmentAnalytics
          scoped={scoped}
          hospitalProfile={hospitalProfile}
          onDrillDown={handleDrillDown}
        />
      )}

      {showSection('Financial') && <FinancialAnalytics scoped={scoped} />}

      {showSection('Recruitment') && (
        <RecruitmentAnalytics scoped={scoped} onDrillDown={handleDrillDown} />
      )}

      {/* Report Library */}
      <ReportLibrary
        datasets={datasets}
        generatedHistory={reports}
        onGenerateFromDef={(def) =>
          setGenerateModalState({
            open: true,
            reportType: def.reportType,
            customTitle: def.title,
          })
        }
        onExportFromDef={(def, fmt) => {
          const payload = buildReportPayload({
            reportType: def.reportType,
            customTitle: def.title,
            filters: appliedFilters,
            datasets,
            hospitalProfile,
          });
          handleExportPayload(payload, fmt);
        }}
      />

      {/* 5-Step Generate Report Modal */}
      <GenerateReportModal
        isOpen={generateModalState.open}
        onClose={() =>
          setGenerateModalState({ open: false, reportType: 'Appointment Report', customTitle: '' })
        }
        initialReportType={generateModalState.reportType}
        initialCustomTitle={generateModalState.customTitle}
        initialFilters={appliedFilters}
        departments={departments}
        doctors={doctors}
        datasets={datasets}
        hospitalProfile={hospitalProfile}
        onReportLogged={generateReport}
        onShowToast={showToast}
        onInspectDetails={(payload) => setDrillDownPayload(payload)}
      />

      {/* Generated Reports History Log Modal */}
      <Modal
        isOpen={historyModalOpen}
        onClose={() => setHistoryModalOpen(false)}
        title="Generated Reports History"
        icon="history"
        size="lg"
      >
        <div className="hp-rep-history-list">
          {reports.length === 0 ? (
            <ReportEmptyState variant="no-reports" compact />
          ) : (
            reports.map((rep) => (
              <GlassCard key={rep.id} className="hp-rep-history-item">
                <div>
                  <div className="hp-rep-details-badges">
                    <Badge tone="blue">{rep.id}</Badge>
                    <Badge tone="teal">{rep.category}</Badge>
                  </div>
                  <h4>{rep.title}</h4>
                  <p>{rep.summary}</p>
                </div>
                <div className="hp-rep-history-meta">
                  <span>{formatDate(rep.date)}</span>
                  <small>{rep.generatedBy}</small>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Reports;
