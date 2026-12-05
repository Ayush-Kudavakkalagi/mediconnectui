import { useMemo, useState } from 'react';
import { useHospital } from '../../shared/hooks/useHospital';
import { useDebounce } from '../../shared/hooks/useDebounce';
import {
  exportApplicationsToCsv,
  exportVacanciesToCsv,
  loadVacancyViewPreference,
  matchesPublicationDateFilter,
  normalizeVacancyStatus,
  saveVacancyViewPreference,
  VACANCY_DEPARTMENTS,
} from '../../shared/services/hospitalVacancyService';
import VacanciesHeader from './components/VacanciesHeader';
import VacancyStats from './components/VacancyStats';
import VacancyTabs from './components/VacancyTabs';
import VacancyFilters from './components/VacancyFilters';
import VacancyGrid from './components/VacancyGrid';
import VacancyList from './components/VacancyList';
import CreateVacancyModal from './components/CreateVacancyModal';
import VacancyDetails from './components/VacancyDetails';
import ApplicantManagement from './components/ApplicantManagement';
import VacancyConfirmationModal from './components/VacancyConfirmationModal';
import '../../shared/components/cards/cards.css';
import './vacancies.css';

const INITIAL_VACANCY_FILTERS = {
  search: '',
  department: '',
  jobCategory: '',
  employmentType: '',
  experienceLevel: '',
  location: '',
  status: '',
  publishedRange: '',
};

const Vacancies = () => {
  const {
    hospitalProfile,
    vacancies,
    vacanciesLoading,
    applications,
    interviews,
    loadVacancies,
    createVacancy,
    editVacancy,
    duplicateVacancy,
    setVacancyStatus,
    deleteVacancy,
    submitApplicantForVacancy,
    transitionApplicant,
    scheduleInterview,
    rescheduleInterview,
    cancelInterview,
  } = useHospital();

  const [viewMode, setViewMode] = useState(() => loadVacancyViewPreference());
  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState(INITIAL_VACANCY_FILTERS);
  const debouncedSearch = useDebounce(filters.search, 160);

  // Directory vs Applicant Management workspace
  const [applicantWorkspace, setApplicantWorkspace] = useState({
    open: false,
    vacancyId: null, // null = All Applicants view, string = scoped vacancyId
  });

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingVacancy, setEditingVacancy] = useState(null);
  const [detailsVacancyId, setDetailsVacancyId] = useState(null);
  const [confirmState, setConfirmState] = useState({
    open: false,
    action: '',
    vacancy: null,
    nextStatus: '',
  });

  const handleChangeViewMode = (mode) => {
    setViewMode(mode);
    saveVacancyViewPreference(mode);
  };

  const departments = useMemo(() => {
    const set = new Set(VACANCY_DEPARTMENTS);
    vacancies.forEach((v) => {
      if (v.department) set.add(v.department);
    });
    return Array.from(set);
  }, [vacancies]);

  const locations = useMemo(() => {
    const set = new Set();
    vacancies.forEach((v) => {
      if (v.location) set.add(v.location);
    });
    return Array.from(set);
  }, [vacancies]);

  const tabCounts = useMemo(() => {
    const counts = {
      all: vacancies.length,
      Published: 0,
      Draft: 0,
      Closed: 0,
      Archived: 0,
    };
    vacancies.forEach((v) => {
      const s = normalizeVacancyStatus(v);
      if (counts[s] !== undefined) counts[s] += 1;
    });
    return counts;
  }, [vacancies]);

  const filteredVacancies = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return vacancies.filter((vac) => {
      const status = normalizeVacancyStatus(vac);
      if (activeTab !== 'all' && status !== activeTab) return false;
      if (filters.status && status !== filters.status) return false;
      if (filters.department && vac.department !== filters.department) return false;
      if (filters.jobCategory && vac.jobCategory !== filters.jobCategory) return false;
      if (filters.employmentType && vac.employmentType !== filters.employmentType) return false;
      if (filters.experienceLevel && vac.experienceLevel !== filters.experienceLevel) {
        return false;
      }
      if (filters.location && vac.location !== filters.location) return false;
      if (!matchesPublicationDateFilter(vac, filters.publishedRange)) return false;

      if (q) {
        const hay = [
          vac.title,
          vac.vacancyId,
          vac.department,
          vac.employmentType,
          vac.jobCategory,
          vac.location,
          vac.qualifications,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [vacancies, activeTab, filters, debouncedSearch]);

  const hasActiveFilters = Boolean(
    filters.search.trim() ||
      filters.department ||
      filters.jobCategory ||
      filters.employmentType ||
      filters.experienceLevel ||
      filters.location ||
      filters.status ||
      filters.publishedRange
  );

  const detailsVacancy = useMemo(
    () =>
      vacancies.find(
        (v) => v.vacancyId === detailsVacancyId || v.id === detailsVacancyId
      ) || null,
    [vacancies, detailsVacancyId]
  );

  const managedVacancy = useMemo(() => {
    if (!applicantWorkspace.vacancyId) return null;
    return (
      vacancies.find(
        (v) =>
          v.vacancyId === applicantWorkspace.vacancyId ||
          v.id === applicantWorkspace.vacancyId
      ) || null
    );
  }, [vacancies, applicantWorkspace.vacancyId]);

  const handleOpenCreate = () => {
    setEditingVacancy(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (vac) => {
    setEditingVacancy(vac);
    setFormOpen(true);
  };

  const handleSaveVacancy = async (payload, publishNow) => {
    if (editingVacancy) {
      editVacancy(editingVacancy.vacancyId || editingVacancy.id, payload);
    } else {
      await createVacancy(payload, publishNow);
    }
  };

  const handleVacancyStatusAction = (vac, nextStatus, actionVerb) => {
    if (nextStatus === 'Closed' || nextStatus === 'Archived') {
      setConfirmState({
        open: true,
        action: actionVerb || nextStatus.toLowerCase(),
        vacancy: vac,
        nextStatus,
      });
      return;
    }
    setVacancyStatus(vac.vacancyId || vac.id, nextStatus);
  };

  const handleRequestDelete = (vac) => {
    setConfirmState({
      open: true,
      action: 'delete',
      vacancy: vac,
      nextStatus: '',
    });
  };

  const handleOpenApplicantsForVacancy = (vac) => {
    setApplicantWorkspace({
      open: true,
      vacancyId: vac ? vac.vacancyId || vac.id : null,
    });
  };

  if (applicantWorkspace.open) {
    return (
      <div className="hp-vacancies-page">
        <ApplicantManagement
          vacancy={managedVacancy}
          vacancies={vacancies}
          applications={applications}
          interviews={interviews}
          hospitalProfile={hospitalProfile}
          onBackToVacancies={() =>
            setApplicantWorkspace({ open: false, vacancyId: null })
          }
          onSelectVacancyScope={(vac) =>
            setApplicantWorkspace({ open: true, vacancyId: vac.vacancyId || vac.id })
          }
          onSubmitApplicant={submitApplicantForVacancy}
          onTransitionApplicant={transitionApplicant}
          onScheduleInterview={scheduleInterview}
          onRescheduleInterview={rescheduleInterview}
          onCancelInterview={cancelInterview}
        />
      </div>
    );
  }

  return (
    <div className="hp-vacancies-page">
      <VacanciesHeader
        totalVacancies={vacancies.length}
        totalApplications={applications.length}
        isLoading={vacanciesLoading}
        onCreateVacancy={handleOpenCreate}
        onExportApplications={() => exportApplicationsToCsv(applications)}
        onExportVacancies={() => exportVacanciesToCsv(vacancies, applications)}
        onRefreshSync={loadVacancies}
        onOpenAllApplicants={() => handleOpenApplicantsForVacancy(null)}
      />

      <VacancyStats vacancies={vacancies} applications={applications} />

      <VacancyTabs
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        counts={tabCounts}
        viewMode={viewMode}
        onChangeViewMode={handleChangeViewMode}
      />

      <VacancyFilters
        filters={filters}
        onChangeFilter={(key, val) => setFilters((prev) => ({ ...prev, [key]: val }))}
        onClearFilters={() => setFilters(INITIAL_VACANCY_FILTERS)}
        departments={departments}
        locations={locations}
        hasActiveFilters={hasActiveFilters}
      />

      {viewMode === 'grid' ? (
        <VacancyGrid
          vacancies={filteredVacancies}
          allVacanciesCount={vacancies.length}
          activeTab={activeTab}
          applications={applications}
          isLoading={vacanciesLoading}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={() => {
            setFilters(INITIAL_VACANCY_FILTERS);
            setActiveTab('all');
          }}
          onCreateVacancy={handleOpenCreate}
          onViewDetails={(vac) => setDetailsVacancyId(vac.vacancyId || vac.id)}
          onManageApplicants={handleOpenApplicantsForVacancy}
          onEdit={handleOpenEdit}
          onDuplicate={duplicateVacancy}
          onChangeStatus={handleVacancyStatusAction}
          onDelete={handleRequestDelete}
        />
      ) : (
        <VacancyList
          vacancies={filteredVacancies}
          applications={applications}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={() => {
            setFilters(INITIAL_VACANCY_FILTERS);
            setActiveTab('all');
          }}
          onCreateVacancy={handleOpenCreate}
          onViewDetails={(vac) => setDetailsVacancyId(vac.vacancyId || vac.id)}
          onManageApplicants={handleOpenApplicantsForVacancy}
          onEdit={handleOpenEdit}
        />
      )}

      {/* Multi-Section Create / Edit Vacancy Modal */}
      <CreateVacancyModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingVacancy(null);
        }}
        editingVacancy={editingVacancy}
        existingVacancies={vacancies}
        hospitalProfile={hospitalProfile}
        onSaveVacancy={handleSaveVacancy}
      />

      {/* Detailed Vacancy Preview Modal */}
      <VacancyDetails
        vacancy={detailsVacancy}
        applications={applications}
        isOpen={Boolean(detailsVacancy)}
        onClose={() => setDetailsVacancyId(null)}
        onEdit={handleOpenEdit}
        onManageApplicants={handleOpenApplicantsForVacancy}
        onChangeStatus={handleVacancyStatusAction}
      />

      {/* Confirmation Modal for Close / Archive / Delete */}
      <VacancyConfirmationModal
        isOpen={confirmState.open}
        onClose={() =>
          setConfirmState({ open: false, action: '', vacancy: null, nextStatus: '' })
        }
        title={
          confirmState.action === 'delete'
            ? `Delete Vacancy · ${confirmState.vacancy?.vacancyId || ''}`
            : confirmState.action === 'archive'
            ? `Archive Vacancy · ${confirmState.vacancy?.vacancyId || ''}`
            : `Close Vacancy · ${confirmState.vacancy?.vacancyId || ''}`
        }
        icon={
          confirmState.action === 'delete'
            ? 'delete_forever'
            : confirmState.action === 'archive'
            ? 'inventory_2'
            : 'lock'
        }
        confirmVariant={confirmState.action === 'delete' ? 'danger' : 'primary'}
        confirmLabel={
          confirmState.action === 'delete'
            ? 'Delete Vacancy'
            : confirmState.action === 'archive'
            ? 'Archive Vacancy'
            : 'Close Vacancy'
        }
        showRemarks={confirmState.action !== 'delete'}
        remarksLabel="Recruitment Closure Note (optional)"
        message={
          confirmState.action === 'delete'
            ? `Delete "${confirmState.vacancy?.title}"? Existing candidate profiles, uploaded documents, and application audit history will NOT be deleted.`
            : confirmState.action === 'archive'
            ? `Move "${confirmState.vacancy?.title}" to Archived records? It will stop accepting new applications while keeping all hiring records intact.`
            : `Close "${confirmState.vacancy?.title}"? Closed vacancies stop accepting new applications while preserving all submitted candidate dossiers.`
        }
        onConfirm={(remarks) => {
          const vac = confirmState.vacancy;
          if (!vac) return;
          if (confirmState.action === 'delete') {
            deleteVacancy(vac.vacancyId || vac.id);
            if (detailsVacancyId === vac.vacancyId || detailsVacancyId === vac.id) {
              setDetailsVacancyId(null);
            }
          } else {
            setVacancyStatus(vac.vacancyId || vac.id, confirmState.nextStatus, remarks);
          }
        }}
      />
    </div>
  );
};

export default Vacancies;
