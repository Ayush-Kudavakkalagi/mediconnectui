import './App.css';
import Home from './components/Home';
import Navbar from './components/Navbar';
import About from './components/About';
import ContactUs from './components/ContactUs';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import HospRegForm from './components/Hospital/HospRegForm';
import HospLogin from './components/Hospital/HospLogin';
import Hospital from './components/Hospital/Hospital';
import DocRegForm from './components/Doctors/DocRegForm';
import DocLogin from './components/Doctors/DocLogin';
import Doctor from './components/Doctors/Doctor';
import DocDashboard from './components/Doctors/DocDashboard';
import Logout from './components/Logout';
import DisplayVacancies from './components/Doctors/DisplayVacancies';
import Footer from './components/footer';
import { hospitalRoutes } from './hospital/hospital-routes';

function AppRoutes() {
  const location = useLocation();
  const isHospitalPortal = location.pathname.startsWith('/HospDashboard');

  return (
    <>
      {!isHospitalPortal && <Navbar home="Home" about="About Us" />}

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

        <Route
          path="/DocDashboard"
          element={
            <>
              <DocDashboard />
              <DisplayVacancies />
              <Logout />
            </>
          }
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
