/* eslint-disable react/prop-types */
import { Navigate, useLocation } from 'react-router-dom';
import { isDoctorAuthenticated } from '../../../shared/utils/auth';

const DoctorProtectedRoute = ({ children }) => {
  const location = useLocation();

  if (!isDoctorAuthenticated()) {
    return <Navigate to="/DocLogin" replace state={{ from: location }} />;
  }

  return children;
};

export default DoctorProtectedRoute;
