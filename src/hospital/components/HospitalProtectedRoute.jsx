/* eslint-disable react/prop-types */
import { Navigate, useLocation } from 'react-router-dom';
import { isHospitalAuthenticated } from '../../shared/utils/auth';

const HospitalProtectedRoute = ({ children }) => {
  const location = useLocation();

  if (!isHospitalAuthenticated()) {
    return <Navigate to="/HospLogin" replace state={{ from: location }} />;
  }

  return children;
};

export default HospitalProtectedRoute;
