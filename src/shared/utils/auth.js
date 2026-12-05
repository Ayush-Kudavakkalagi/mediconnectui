export const getAuthToken = () => {
  const token = localStorage.getItem('userToken');
  if (!token || token === 'undefined' || token === 'null') {
    return null;
  }
  return token;
};

export const getAuthRole = () => {
  const role = localStorage.getItem('userRole');
  if (role === 'hospital' || role === 'doctor') {
    return role;
  }
  if (localStorage.getItem('hospDetails')) return 'hospital';
  if (localStorage.getItem('doctorDetails')) return 'doctor';
  return null;
};

export const getStoredHospital = () => {
  try {
    const raw = localStorage.getItem('hospDetails');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

export const saveHospitalSession = (hospital, token) => {
  const safeToken = token || `hosp_${hospital.id || hospital._id || Date.now()}`;
  localStorage.setItem('userToken', safeToken);
  localStorage.setItem('userRole', 'hospital');
  localStorage.removeItem('doctorDetails');
  localStorage.setItem('hospDetails', JSON.stringify(hospital));
};

export const clearHospitalSession = () => {
  localStorage.removeItem('userToken');
  localStorage.removeItem('userRole');
  localStorage.removeItem('hospDetails');
  sessionStorage.clear();
};

export const isHospitalAuthenticated = () => {
  return Boolean(
    getAuthToken() &&
      getStoredHospital() &&
      getAuthRole() === 'hospital'
  );
};

export const getStoredDoctor = () => {
  try {
    const raw = localStorage.getItem('doctorDetails');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

export const saveDoctorSession = (doctor, token) => {
  const safeToken = token || `doc_${doctor.id || doctor.doctorId || Date.now()}`;
  localStorage.setItem('userToken', safeToken);
  localStorage.setItem('userRole', 'doctor');
  localStorage.removeItem('hospDetails');
  localStorage.setItem('doctorDetails', JSON.stringify(doctor));
};

export const clearDoctorSession = () => {
  localStorage.removeItem('userToken');
  localStorage.removeItem('userRole');
  localStorage.removeItem('doctorDetails');
  sessionStorage.clear();
};

export const isDoctorAuthenticated = () => {
  return Boolean(
    getAuthToken() &&
      getStoredDoctor() &&
      getAuthRole() === 'doctor'
  );
};
