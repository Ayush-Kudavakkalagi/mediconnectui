import './App.css';
import Home from './components/Home';
import Navbar from './components/Navbar';
import About from './components/About';
import ContactUs from './components/ContactUs';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import HospRegForm from './hospital/pages/auth/HospRegForm';
import HospLogin from './hospital/pages/auth/HospLogin';
import Hospital from './hospital/pages/landing/Hospital';
import DocRegForm from './doctor/pages/auth/DocRegForm';
import DocLogin from './doctor/pages/auth/DocLogin';
import Doctor from './doctor/pages/landing/Doctor';
import Footer from './components/footer';
import { hospitalRoutes } from './hospital/hospital-routes';
import { doctorRoutes } from './doctor/doctor-routes';

function AppRoutes() {
  const location = useLocation();
  const isPortalRoute =
    location.pathname.startsWith('/HospDashboard') ||
    location.pathname.startsWith('/DoctorDashboard');

  return (
    <>
      {!isPortalRoute && <Navbar home="Home" about="About Us" />}

      <Routes>
        <Route
          path="/"
          element={
            <>
              <Home />
              <Footer />
            </>
          }
        />
        <Route
          path="/about"
          element={
            <>
              <About />
              <Footer />
            </>
          }
        />
        <Route
          path="/contact"
          element={
            <>
              <ContactUs />
              <Footer />
            </>
          }
        />
        <Route
          path="/hospital"
          element={
            <>
              <Hospital />
              <Footer />
            </>
          }
        />
        <Route path="/HospRegForm" element={<HospRegForm />} />
        <Route path="/HospLogin" element={<HospLogin />} />
        <Route
          path="/doctor"
          element={
            <>
              <Doctor />
              <Footer />
            </>
          }
        />
        <Route path="/DocRegForm" element={<DocRegForm />} />
        <Route path="/DocLogin" element={<DocLogin />} />

        {hospitalRoutes}
        {doctorRoutes}

        <Route
          path="/DocDashboard"
          element={<Navigate to="/DoctorDashboard" replace />}
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
