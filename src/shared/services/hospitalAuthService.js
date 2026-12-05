import { saveHospitalSession } from '../utils/auth';

export const isHospitalDemoMode = () =>
  Boolean(import.meta.env.DEV && import.meta.env.VITE_HOSPITAL_DEMO_MODE === 'true');

const toTitleCase = (text = '') =>
  text
    .split(/[\s._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');

const buildDemoHospitalProfile = (identifier) => {
  const trimmed = String(identifier || '').trim();
  const isEmail = trimmed.includes('@');
  const localPart = isEmail ? trimmed.split('@')[0] : trimmed;
  const domainPart = isEmail ? trimmed.split('@')[1]?.split('.')[0] : '';

  const readableUser = toTitleCase(localPart) || 'Rajesh Kumar';
  const adminName =
    localPart.toLowerCase() === 'demo'
      ? 'Dr. Demo Admin'
      : `Dr. ${readableUser}`;

  const hospitalBase =
    domainPart && domainPart.toLowerCase() !== 'hospital' && domainPart.toLowerCase() !== 'gmail'
      ? toTitleCase(domainPart)
      : 'MediConnect Care';

  return {
    id: `HOSP-DEMO-${Math.floor(100 + Math.random() * 900)}`,
    name: `${hospitalBase} Hospital`,
    adminName,
    email: isEmail ? trimmed : `${localPart.toLowerCase()}@hospital.com`,
    city: 'Bengaluru',
    address: '123 Healthcare Park, Bengaluru, KA - 560001',
    number: '+91 98765 43210',
    registrationId: 'DEMO-MC-2026',
    isDemoSession: true,
  };
};

export const authenticateHospitalDemo = async (emailOrId, password) => {
  if (!String(emailOrId || '').trim() || !String(password || '').trim()) {
    throw new Error('Please enter both Hospital Email/ID and Password.');
  }

  // Simulate async verification so the button loading state is visible
  await new Promise((resolve) => setTimeout(resolve, 450));

  const hospDetails = buildDemoHospitalProfile(emailOrId);
  const demoToken = `dev-demo-session-${Date.now()}`;
  saveHospitalSession(hospDetails, demoToken);

  return { hospital: hospDetails, isDemo: true };
};

export const authenticateHospitalBackend = async (email, password) => {
  const response = await fetch('http://localhost:5555/HospRegForm', {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch hospitals data');
  }

  const result = await response.json();
  const hospital = result.data.find(
    (item) => item.email === email && item.password === password
  );

  if (!hospital) {
    return null;
  }

  const hospDetails = {
    name: hospital.name,
    adminName: hospital.adminName || hospital.name,
    email: hospital.email,
    id: hospital._id,
    city: hospital.city || '',
    address: hospital.address,
    number: hospital.number,
  };

  saveHospitalSession(hospDetails, result.token);
  return { hospital: hospDetails, isDemo: false };
};

export const authenticateHospital = async (emailOrId, password) => {
  if (isHospitalDemoMode()) {
    return authenticateHospitalDemo(emailOrId, password);
  }
  return authenticateHospitalBackend(emailOrId, password);
};
