import { Route } from 'react-router-dom';
import DoctorProtectedRoute from './components/layout/DoctorProtectedRoute';
import DoctorLayout from './components/layout/DoctorLayout';
import { DoctorProvider } from './context/DoctorContext';
import DoctorDashboard from './pages/dashboard/DoctorDashboard';
import MyAppointmentsPage from './pages/appointments/MyAppointmentsPage';
import MyPatientsPage from './pages/patients/MyPatientsPage';
import MySchedulePage from './pages/schedule/MySchedulePage';
import AvailabilityShiftsPage from './pages/availability/AvailabilityShiftsPage';
import ConsultationsPage from './pages/consultations/ConsultationsPage';
import MedicalRecordsPage from './pages/medical-records/MedicalRecordsPage';
import PrescriptionsPage from './pages/prescriptions/PrescriptionsPage';
import LabResultsPage from './pages/lab-results/LabResultsPage';
import ImagingReportsPage from './pages/imaging/ImagingReportsPage';
import ReferralsCarePlansPage from './pages/referrals/ReferralsCarePlansPage';
import ClinicalAssistantPage from './pages/clinical-assistant/ClinicalAssistantPage';
import ClinicalNotesPage from './pages/clinical-notes/ClinicalNotesPage';
import FollowUpTrackerPage from './pages/follow-ups/FollowUpTrackerPage';
import PatientHealthTimelinePage from './pages/health-timeline/PatientHealthTimelinePage';
import CareCoordinationPage from './pages/care-coordination/CareCoordinationPage';
import LeaveManagementPage from './pages/leave/LeaveManagementPage';
import EarningsPaymentsPage from './pages/earnings/EarningsPaymentsPage';
import PerformanceInsightsPage from './pages/performance/PerformanceInsightsPage';
import LearningCertificationsPage from './pages/learning/LearningCertificationsPage';
import DoctorProfilePage from './pages/profile/DoctorProfilePage';
import DoctorSettingsPage from './pages/settings/DoctorSettingsPage';
import DoctorHelpSupportPage from './pages/support/DoctorHelpSupportPage';

export const doctorRoutes = (
  <Route
    path="/DoctorDashboard"
    element={
      <DoctorProtectedRoute>
        <DoctorProvider>
          <DoctorLayout />
        </DoctorProvider>
      </DoctorProtectedRoute>
    }
  >
    <Route index element={<DoctorDashboard />} />
    <Route path="appointments" element={<MyAppointmentsPage />} />
    <Route path="patients" element={<MyPatientsPage />} />
    <Route path="schedule" element={<MySchedulePage />} />
    <Route path="availability" element={<AvailabilityShiftsPage />} />
    <Route path="consultations" element={<ConsultationsPage />} />
    <Route path="medical-records" element={<MedicalRecordsPage />} />
    <Route path="prescriptions" element={<PrescriptionsPage />} />
    <Route path="lab-results" element={<LabResultsPage />} />
    <Route path="imaging" element={<ImagingReportsPage />} />
    <Route path="referrals" element={<ReferralsCarePlansPage />} />
    <Route path="clinical-assistant" element={<ClinicalAssistantPage />} />
    <Route path="clinical-notes" element={<ClinicalNotesPage />} />
    <Route path="follow-ups" element={<FollowUpTrackerPage />} />
    <Route path="health-timeline" element={<PatientHealthTimelinePage />} />
    <Route path="care-coordination" element={<CareCoordinationPage />} />
    <Route path="leave" element={<LeaveManagementPage />} />
    <Route path="earnings" element={<EarningsPaymentsPage />} />
    <Route path="performance" element={<PerformanceInsightsPage />} />
    <Route path="learning" element={<LearningCertificationsPage />} />
    <Route path="profile" element={<DoctorProfilePage />} />
    <Route path="settings" element={<DoctorSettingsPage />} />
    <Route path="support" element={<DoctorHelpSupportPage />} />
  </Route>
);
