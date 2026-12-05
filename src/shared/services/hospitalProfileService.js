import hospitalHeroImg from '../../assets/hospital-hero.jpg';
import { getStoredHospital } from '../utils/auth';

export const HOSPITAL_TYPES = [
  'General Hospital',
  'Multi-Specialty Hospital',
  'Super-Specialty Hospital',
  'Specialty Hospital',
  'Teaching Hospital',
  'Government Hospital',
  'Other',
];

export const OWNERSHIP_TYPES = [
  'Government',
  'Private',
  'Trust',
  'Corporate',
  'Non-Profit',
  'Other',
];

export const DEFAULT_DEPARTMENTS = [
  { id: 'dept-1', name: 'Cardiology', head: 'Dr. Ananya Rao', beds: 28, active: true },
  { id: 'dept-2', name: 'Neurology', head: 'Dr. Siddharth Nair', beds: 20, active: true },
  { id: 'dept-3', name: 'Orthopedics', head: 'Dr. Meera Iyer', beds: 24, active: true },
  { id: 'dept-4', name: 'Pediatrics', head: 'Dr. Kabir Verma', beds: 22, active: true },
  { id: 'dept-5', name: 'Dermatology', head: 'Dr. Priya Menon', beds: 10, active: true },
  { id: 'dept-6', name: 'Oncology', head: 'Dr. Arvind Patel', beds: 18, active: true },
  { id: 'dept-7', name: 'Gynecology', head: 'Dr. Kavita Sharma', beds: 20, active: true },
  { id: 'dept-8', name: 'General Medicine', head: 'Dr. Vikram Sethi', beds: 34, active: true },
  { id: 'dept-9', name: 'General Surgery', head: 'Dr. Rohan Kapoor', beds: 24, active: true },
  { id: 'dept-10', name: 'Emergency Medicine', head: 'Dr. Aditi Desai', beds: 16, active: true },
  { id: 'dept-11', name: 'Radiology', head: 'Dr. Nikhil Joshi', beds: 8, active: true },
  { id: 'dept-12', name: 'Dentistry', head: 'Dr. Sneha Kulkarni', beds: 6, active: true },
];

export const DEFAULT_FACILITIES = [
  { id: 'fac-icu', name: 'ICU', icon: 'monitor_heart', enabled: true },
  { id: 'fac-er', name: 'Emergency Department', icon: 'emergency', enabled: true },
  { id: 'fac-ot', name: 'Operation Theatre', icon: 'medical_services', enabled: true },
  { id: 'fac-lab', name: 'Laboratory', icon: 'biotech', enabled: true },
  { id: 'fac-pharm', name: 'Pharmacy', icon: 'local_pharmacy', enabled: true },
  { id: 'fac-blood', name: 'Blood Bank', icon: 'bloodtype', enabled: false },
  { id: 'fac-amb', name: 'Ambulance', icon: 'ambulance', enabled: true },
  { id: 'fac-intensive', name: 'Intensive Care Unit', icon: 'ecg_heart', enabled: true },
  { id: 'fac-rad', name: 'Radiology', icon: 'radiology', enabled: true },
  { id: 'fac-diag', name: 'Diagnostic Centre', icon: 'labs', enabled: true },
  { id: 'fac-inp', name: 'Inpatient Services', icon: 'bed', enabled: true },
  { id: 'fac-outp', name: 'Outpatient Services', icon: 'stethoscope', enabled: true },
  { id: 'fac-247', name: '24/7 Emergency Services', icon: 'support', enabled: true },
  { id: 'fac-park', name: 'Parking', icon: 'local_parking', enabled: true },
  { id: 'fac-cafe', name: 'Cafeteria', icon: 'restaurant', enabled: false },
  { id: 'fac-access', name: 'Accessibility Facilities', icon: 'accessible', enabled: true },
];

export const DOCUMENT_TYPES = [
  'Hospital Registration Certificate',
  'NABH Accreditation Certificate',
  'NABL Accreditation Certificate',
  'Fire Safety Certificate',
  'Biomedical Waste Authorization',
  'Other Government Licenses',
  'Additional Certifications',
];

export const createInitialHospitalProfile = (stored = {}) => ({
  id: stored.id || 'HOSP-MC-101',
  name: stored.name || 'MediConnect Partner Hospital',
  registrationId: stored.registrationId || 'MC-REG-2026-842',
  hospitalType: stored.hospitalType || 'Multi-Specialty Hospital',
  yearEstablished: stored.yearEstablished || '2014',
  ownershipType: stored.ownershipType || 'Private',
  totalBeds: stored.totalBeds || '220',
  totalDoctors: stored.totalDoctors || '85',
  totalEmployees: stored.totalEmployees || '420',
  about:
    stored.about ||
    'A patient-first multi-specialty healthcare institution delivering tertiary clinical care, emergency trauma support, and rapid specialist coordination through MediConnect.',
  description:
    stored.description ||
    'Equipped with modern modular operation theatres, 24/7 cardiac and trauma ICU units, digital diagnostics, and accredited specialist teams.',
  website: stored.website || 'https://mediconnect.com',

  // Branding
  coverImage: stored.coverImage !== undefined ? stored.coverImage : hospitalHeroImg,
  coverPosition: stored.coverPosition || { x: 50, y: 50, zoom: 1 },
  logo: stored.logo || '',

  // Public Contact
  email: stored.email || 'contact@hospital.com',
  number: stored.number || '+91 98765 43210',
  alternateNumber: stored.alternateNumber || '+91 80 4123 7890',
  emergencyNumber: stored.emergencyNumber || '+91 80 4123 9999',
  receptionNumber: stored.receptionNumber || '+91 80 4123 7000',
  contactPerson: stored.contactPerson || 'Suresh Nair',
  contactPersonDesignation: stored.contactPersonDesignation || 'Hospital Operations Lead',

  // Location & Branches
  country: stored.country || 'India',
  state: stored.state || 'Karnataka',
  city: stored.city || 'Bengaluru',
  area: stored.area || 'Indiranagar',
  address: stored.address || '123 Healthcare Park, 100 Feet Road, Indiranagar',
  pinCode: stored.pinCode || '560038',
  landmark: stored.landmark || 'Near Metro Station Pillar 42',
  branches: Array.isArray(stored.branches)
    ? stored.branches
    : [
        {
          id: 'br-1',
          name: 'Main Campus — Indiranagar',
          address: '123 Healthcare Park, 100 Feet Road, Bengaluru',
          phone: '+91 80 4123 7000',
          email: 'indiranagar@hospital.com',
          status: 'Active',
        },
        {
          id: 'br-2',
          name: 'Whitefield Specialty Wing',
          address: '45 ITPL Main Road, Whitefield, Bengaluru',
          phone: '+91 80 4990 2100',
          email: 'whitefield@hospital.com',
          status: 'Active',
        },
      ],

  // Departments & Facilities
  departments: Array.isArray(stored.departments)
    ? stored.departments
    : DEFAULT_DEPARTMENTS,
  facilities: Array.isArray(stored.facilities)
    ? stored.facilities
    : DEFAULT_FACILITIES,

  // Private Hospital Administration
  adminName: stored.adminName || stored.name || 'Hospital Administrator',
  adminEmail: stored.adminEmail || stored.email || 'admin@hospital.com',
  adminNumber: stored.adminNumber || stored.number || '+91 98765 43210',
  medicalDirector: stored.medicalDirector || 'Dr. Arvind Kulkarni',
  medicalSuperintendent: stored.medicalSuperintendent || 'Dr. Meenakshi Rao',
  hrManagerName: stored.hrManagerName || 'Priya Deshmukh',
  hrEmail: stored.hrEmail || 'hr@hospital.com',
  hrNumber: stored.hrNumber || '+91 98450 66778',

  // Documents & Certifications
  documents: Array.isArray(stored.documents)
    ? stored.documents
    : [
        {
          id: 'doc-1',
          type: 'Hospital Registration Certificate',
          title: 'Karnataka Clinical Establishment Registration',
          fileName: 'clinical-registration-2026.pdf',
          fileType: 'application/pdf',
          fileSize: '1.2 MB',
          fileDataUrl: '',
          status: 'Pending Verification',
          expiryDate: '2028-03-31',
          uploadedAt: '2026-11-15',
        },
      ],

  isDemoSession: Boolean(stored.isDemoSession),
});

const getProfileStorageKey = (emailOrId) =>
  `mc_hospital_profile_${String(emailOrId || 'default').toLowerCase()}`;

export const loadPersistedHospitalProfile = () => {
  const storedSession = getStoredHospital() || {};
  const key = getProfileStorageKey(storedSession.email || storedSession.id);
  try {
    const rawExtended = localStorage.getItem(key);
    if (rawExtended) {
      const parsed = JSON.parse(rawExtended);
      return createInitialHospitalProfile({
        ...storedSession,
        ...parsed,
      });
    }
  } catch {
    // ignore storage parse failure and fall back to session data
  }
  return createInitialHospitalProfile(storedSession);
};

export const saveHospitalProfileData = async (profileData) => {
  // Ready for future backend PUT/PATCH integration
  await new Promise((resolve) => setTimeout(resolve, 250));
  const key = getProfileStorageKey(profileData.email || profileData.id);
  localStorage.setItem(key, JSON.stringify(profileData));
  localStorage.setItem('hospDetails', JSON.stringify(profileData));
  return profileData;
};

export const calculateProfileCompletion = (profile) => {
  if (!profile) return { percentage: 0, completedCount: 0, totalCount: 0 };
  const checks = [
    Boolean(profile.name?.trim()),
    Boolean(profile.registrationId?.trim()),
    Boolean(profile.hospitalType?.trim()),
    Boolean(profile.yearEstablished?.trim()),
    Boolean(profile.ownershipType?.trim()),
    Boolean(profile.totalBeds),
    Boolean(profile.totalDoctors),
    Boolean(profile.about?.trim()),
    Boolean(profile.coverImage),
    Boolean(profile.logo),
    Boolean(profile.email?.trim()),
    Boolean(profile.number?.trim()),
    Boolean(profile.emergencyNumber?.trim()),
    Boolean(profile.city?.trim()),
    Boolean(profile.state?.trim()),
    Boolean(profile.address?.trim()),
    Boolean(profile.pinCode?.trim()),
    Array.isArray(profile.departments) && profile.departments.some((d) => d.active),
    Array.isArray(profile.facilities) && profile.facilities.some((f) => f.enabled),
    Boolean(profile.adminName?.trim()),
    Boolean(profile.adminEmail?.trim()),
    Boolean(profile.medicalDirector?.trim()),
    Array.isArray(profile.documents) && profile.documents.length > 0,
  ];
  const completedCount = checks.filter(Boolean).length;
  const totalCount = checks.length;
  const percentage = Math.round((completedCount / totalCount) * 100);
  return { percentage, completedCount, totalCount };
};

export const deriveVerificationStatus = (profile) => {
  const { percentage } = calculateProfileCompletion(profile);
  const docs = Array.isArray(profile?.documents) ? profile.documents : [];
  const hasVerifiedDoc = docs.some((d) => d.status === 'Verified');
  const hasPendingDoc = docs.some((d) => d.status === 'Pending Verification');

  if (hasVerifiedDoc && percentage >= 80) {
    return { label: 'Profile Verified', tone: 'green', icon: 'verified' };
  }
  if ((hasPendingDoc || docs.length > 0) && percentage >= 60) {
    return { label: 'Verification Pending', tone: 'amber', icon: 'pending' };
  }
  return { label: 'Incomplete Profile', tone: 'gray', icon: 'info' };
};
