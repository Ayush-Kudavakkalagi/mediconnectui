import { useMemo } from 'react';
import '../../styles/doctor-dashboard.css';
import { useDoctor } from '../../hooks/useDoctor';
import { getTodayIsoDate } from '../../../shared/services/hospitalDoctorService';
import {
  buildPatientCareTimeline,
  buildPatientPreparationBrief,
  computeClinicalDayIntelligence,
} from '../../services/doctorIntelligenceService';
import WelcomeHero from './components/WelcomeHero';
import DashboardStatsGrid from './components/DashboardStatsGrid';
import ClinicalDayIntelligence from './components/ClinicalDayIntelligence';
import AppointmentTimelineCard from './components/AppointmentTimelineCard';
import PatientPreparationBrief from './components/PatientPreparationBrief';
import WaitingRoomCard from './components/WaitingRoomCard';
import ClinicalAttentionCenter from './components/ClinicalAttentionCenter';
import FollowUpRadarCard from './components/FollowUpRadarCard';
import HealthTimelinePreviewCard from './components/HealthTimelinePreviewCard';
import QuickActionsCard from './components/QuickActionsCard';
import AvailabilityPanelCard from './components/AvailabilityPanelCard';
import CareCoordinationPreviewCard from './components/CareCoordinationPreviewCard';

const DoctorDashboard = () => {
  const {
    hospitalProfile,
    activeDoctor,
    doctorAppointments,
    todayAppointments,
    doctorPatients,
    doctorLabs,
    doctorNotes,
    doctorHandoffs,
    reviewedBriefs,
    contactedFollowUps,
    selectedPatientId,
    setSelectedPatientId,
    scheduleMeta,
    updateAppointmentStatus,
    reviewLabResult,
    signClinicalNote,
    acknowledgeHandoff,
    updateAvailability,
    markBriefReviewed,
    markFollowUpContacted,
  } = useDoctor();

  const todayIso = getTodayIsoDate();

  const pendingNotesCount = useMemo(
    () => doctorNotes.filter((n) => n.status !== 'Signed').length,
    [doctorNotes]
  );

  const unreviewedLabsCount = useMemo(
    () => doctorLabs.filter((l) => !l.reviewed).length,
    [doctorLabs]
  );

  const followUpsCount = useMemo(
    () =>
      doctorPatients.filter(
        (p) => p.followUpRequired || p.followUpNote || p.followUpDate
      ).length,
    [doctorPatients]
  );

  const intelligence = useMemo(
    () =>
      computeClinicalDayIntelligence({
        todayAppointments,
        pendingNotesCount,
        unreviewedLabsCount,
        scheduleMeta,
      }),
    [todayAppointments, pendingNotesCount, unreviewedLabsCount, scheduleMeta]
  );

  const selectedPatient = useMemo(
    () =>
      doctorPatients.find((p) => p.id === selectedPatientId) ||
      doctorPatients[0] ||
      null,
    [doctorPatients, selectedPatientId]
  );

  const selectedAppointment = useMemo(() => {
    if (!selectedPatient) return todayAppointments[0] || null;
    return (
      todayAppointments.find((a) => a.patientId === selectedPatient.id) ||
      doctorAppointments.find((a) => a.patientId === selectedPatient.id) ||
      null
    );
  }, [selectedPatient, todayAppointments, doctorAppointments]);

  const preparationBrief = useMemo(() => {
    const pid = selectedPatient?.id;
    return buildPatientPreparationBrief({
      patient: selectedPatient,
      appointment: selectedAppointment,
      patientAppointments: pid
        ? doctorAppointments.filter((a) => a.patientId === pid)
        : [],
      patientLabs: pid
        ? doctorLabs.filter((l) => l.patientId === pid)
        : [],
    });
  }, [selectedPatient, selectedAppointment, doctorAppointments, doctorLabs]);

  const timelineEvents = useMemo(
    () =>
      buildPatientCareTimeline({
        patient: selectedPatient,
        appointments: doctorAppointments,
        labs: doctorLabs,
      }),
    [selectedPatient, doctorAppointments, doctorLabs]
  );

  const waitingCount = intelligence.waitingCount + intelligence.inConsultCount;

  return (
    <div className="dp-dashboard">
      <WelcomeHero
        activeDoctor={activeDoctor}
        hospitalProfile={hospitalProfile}
        scheduleMeta={scheduleMeta}
        todayIso={todayIso}
      />

      <DashboardStatsGrid
        todayTotal={intelligence.totalScheduled}
        waitingCount={waitingCount}
        completedCount={intelligence.completedCount}
        followUpsCount={followUpsCount}
        pendingNotesCount={pendingNotesCount}
        unreviewedLabsCount={unreviewedLabsCount}
      />

      <ClinicalDayIntelligence intelligence={intelligence} />

      <div className="dp-dash-main-split">
        <AppointmentTimelineCard
          appointments={todayAppointments}
          selectedPatientId={selectedPatient?.id || ''}
          onSelectPatient={setSelectedPatientId}
          onTransitionStatus={updateAppointmentStatus}
        />

        <PatientPreparationBrief
          brief={preparationBrief}
          isReviewed={Boolean(
            preparationBrief?.patientId && reviewedBriefs[preparationBrief.patientId]
          )}
          onMarkReviewed={markBriefReviewed}
          patients={doctorPatients}
          selectedPatientId={selectedPatient?.id || ''}
          onSelectPatient={setSelectedPatientId}
        />
      </div>

      <div className="dp-dash-two-col">
        <WaitingRoomCard
          appointments={todayAppointments}
          onSelectPatient={setSelectedPatientId}
          onTransitionStatus={updateAppointmentStatus}
        />

        <ClinicalAttentionCenter
          labs={doctorLabs}
          notes={doctorNotes}
          onReviewLab={reviewLabResult}
          onSignNote={signClinicalNote}
          onSelectPatient={setSelectedPatientId}
        />
      </div>

      <div className="dp-dash-two-col">
        <FollowUpRadarCard
          patients={doctorPatients}
          contactedFollowUps={contactedFollowUps}
          onMarkContacted={markFollowUpContacted}
          onSelectPatient={setSelectedPatientId}
        />

        <HealthTimelinePreviewCard
          patient={selectedPatient}
          events={timelineEvents}
        />
      </div>

      <div className="dp-dash-lower-grid">
        <CareCoordinationPreviewCard
          handoffs={doctorHandoffs}
          onAcknowledgeHandoff={acknowledgeHandoff}
          onSelectPatient={setSelectedPatientId}
        />

        <AvailabilityPanelCard
          activeDoctor={activeDoctor}
          scheduleMeta={scheduleMeta}
          onUpdateAvailability={updateAvailability}
        />

        <QuickActionsCard />
      </div>
    </div>
  );
};

export default DoctorDashboard;
