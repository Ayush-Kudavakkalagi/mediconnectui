export const getAuthToken = () => {
  const token = localStorage.getItem('userToken');
  if (!token || token === 'undefined' || token === 'null') {
    return null;
  }
  return token;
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
  localStorage.setItem('hospDetails', JSON.stringify(hospital));
};

export const clearHospitalSession = () => {
  localStorage.removeItem('userToken');
  localStorage.removeItem('hospDetails');
  sessionStorage.clear();
};

export const isHospitalAuthenticated = () => {
  return Boolean(getAuthToken() && getStoredHospital());
};
