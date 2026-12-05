import { Route } from 'react-router-dom';
import { HospitalProvider } from './context/HospitalContext';
import HospitalProtectedRoute from './components/HospitalProtectedRoute';
import HospitalLayout from './components/HospitalLayout';
import HospitalDashboard from './dashboard/dashboard';
import HospitalProfile from './profile/profile';
import Appointments from './appointments/appointments';
import Patients from './patients/patients';
import Doctors from './doctors/doctors';
import Vacancies from './vacancies/vacancies';
import Reports from './reports/reports';
import Settings from './settings/settings';
import Support from './support/support';

export const hospitalRoutes = (
  <Route
    path="/HospDashboard"
    element={
      <HospitalProtectedRoute>
        <HospitalProvider>
          <HospitalLayout />
        </HospitalProvider>
      </HospitalProtectedRoute>
    }
  >
    <Route index element={<HospitalDashboard />} />
    <Route path="profile" element={<HospitalProfile />} />
    <Route path="appointments" element={<Appointments />} />
    <Route path="patients" element={<Patients />} />
    <Route path="doctors" element={<Doctors />} />
    <Route path="vacancies" element={<Vacancies />} />
    <Route path="reports" element={<Reports />} />
    <Route path="settings" element={<Settings />} />
    <Route path="support" element={<Support />} />
  </Route>
);
