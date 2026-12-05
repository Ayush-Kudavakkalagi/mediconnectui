const USERS_STORAGE_KEY = 'mediconnect_portal_users_dev_v1';
const ROLES_STORAGE_KEY = 'mediconnect_portal_roles_dev_v1';

export const RBAC_MODULES = [
  'Dashboard',
  'Profile',
  'Appointments',
  'Patients',
  'Doctors',
  'Vacancies',
  'Reports',
  'Settings',
];

export const PERMISSION_ACTIONS = ['view', 'create', 'edit', 'delete', 'export'];

const buildPermRow = (view = false, create = false, edit = false, del = false, exp = false) => ({
  view,
  create,
  edit,
  delete: del,
  export: exp,
});

export const INITIAL_ROLES = [
  {
    id: 'role-super-admin',
    name: 'Super Administrator',
    description: 'Full governance over hospital portal modules, roles, security, and settings.',
    isSystemProtected: true,
    permissions: {
      Dashboard: buildPermRow(true, true, true, true, true),
      Profile: buildPermRow(true, true, true, true, true),
      Appointments: buildPermRow(true, true, true, true, true),
      Patients: buildPermRow(true, true, true, true, true),
      Doctors: buildPermRow(true, true, true, true, true),
      Vacancies: buildPermRow(true, true, true, true, true),
      Reports: buildPermRow(true, true, true, true, true),
      Settings: buildPermRow(true, true, true, true, true),
    },
  },
  {
    id: 'role-hosp-admin',
    name: 'Hospital Administrator',
    description: 'Day-to-day operational control across appointments, patients, doctors, and vacancies.',
    isSystemProtected: true,
    permissions: {
      Dashboard: buildPermRow(true, true, true, false, true),
      Profile: buildPermRow(true, false, true, false, false),
      Appointments: buildPermRow(true, true, true, true, true),
      Patients: buildPermRow(true, true, true, false, true),
      Doctors: buildPermRow(true, true, true, false, true),
      Vacancies: buildPermRow(true, true, true, true, true),
      Reports: buildPermRow(true, true, false, false, true),
      Settings: buildPermRow(true, false, true, false, false),
    },
  },
  {
    id: 'role-doctor',
    name: 'Doctor',
    description: 'Clinical view of assigned appointments, patient medical records, and own availability.',
    isSystemProtected: false,
    permissions: {
      Dashboard: buildPermRow(true, false, false, false, false),
      Profile: buildPermRow(true, false, false, false, false),
      Appointments: buildPermRow(true, false, true, false, false),
      Patients: buildPermRow(true, false, true, false, false),
      Doctors: buildPermRow(true, false, false, false, false),
      Vacancies: buildPermRow(true, false, false, false, false),
      Reports: buildPermRow(false, false, false, false, false),
      Settings: buildPermRow(false, false, false, false, false),
    },
  },
  {
    id: 'role-receptionist',
    name: 'Receptionist',
    description: 'Front-desk appointment scheduling, patient intake, and OPD check-in workflow.',
    isSystemProtected: false,
    permissions: {
      Dashboard: buildPermRow(true, false, false, false, false),
      Profile: buildPermRow(true, false, false, false, false),
      Appointments: buildPermRow(true, true, true, false, false),
      Patients: buildPermRow(true, true, true, false, false),
      Doctors: buildPermRow(true, false, false, false, false),
      Vacancies: buildPermRow(false, false, false, false, false),
      Reports: buildPermRow(false, false, false, false, false),
      Settings: buildPermRow(false, false, false, false, false),
    },
  },
  {
    id: 'role-hr',
    name: 'HR Manager',
    description: 'Manages vacancies, doctor credentialing, onboarding, and recruitment reporting.',
    isSystemProtected: false,
    permissions: {
      Dashboard: buildPermRow(true, false, false, false, false),
      Profile: buildPermRow(true, false, false, false, false),
      Appointments: buildPermRow(false, false, false, false, false),
      Patients: buildPermRow(false, false, false, false, false),
      Doctors: buildPermRow(true, true, true, false, true),
      Vacancies: buildPermRow(true, true, true, true, true),
      Reports: buildPermRow(true, true, false, false, true),
      Settings: buildPermRow(false, false, false, false, false),
    },
  },
  {
    id: 'role-finance',
    name: 'Finance Manager',
    description: 'Authorized access to hospital financial summaries, billing audits, and exports.',
    isSystemProtected: false,
    permissions: {
      Dashboard: buildPermRow(true, false, false, false, false),
      Profile: buildPermRow(true, false, false, false, false),
      Appointments: buildPermRow(true, false, false, false, false),
      Patients: buildPermRow(false, false, false, false, false),
      Doctors: buildPermRow(true, false, false, false, false),
      Vacancies: buildPermRow(false, false, false, false, false),
      Reports: buildPermRow(true, true, false, false, true),
      Settings: buildPermRow(false, false, false, false, false),
    },
  },
  {
    id: 'role-staff',
    name: 'Staff Member',
    description: 'Limited read-only portal view for operational support staff.',
    isSystemProtected: false,
    permissions: {
      Dashboard: buildPermRow(true, false, false, false, false),
      Profile: buildPermRow(true, false, false, false, false),
      Appointments: buildPermRow(true, false, false, false, false),
      Patients: buildPermRow(false, false, false, false, false),
      Doctors: buildPermRow(true, false, false, false, false),
      Vacancies: buildPermRow(false, false, false, false, false),
      Reports: buildPermRow(false, false, false, false, false),
      Settings: buildPermRow(false, false, false, false, false),
    },
  },
];

export const INITIAL_PORTAL_USERS = [
  {
    id: 'USR-101',
    fullName: 'Dr. Kavita Kulkarni',
    email: 'kavita.kulkarni@mediconnect.health',
    phone: '+91 98200 11400',
    role: 'Super Administrator',
    department: 'Hospital Administration',
    lastLogin: '2026-12-05 09:15 AM',
    status: 'Active',
    invitationNote: 'Verified portal administrator',
  },
  {
    id: 'USR-102',
    fullName: 'Priya Deshmukh',
    email: 'priya.deshmukh@mediconnect.health',
    phone: '+91 98450 66778',
    role: 'HR Manager',
    department: 'Human Resources',
    lastLogin: '2026-12-04 04:40 PM',
    status: 'Active',
    invitationNote: 'Verified HR coordinator',
  },
  {
    id: 'USR-103',
    fullName: 'Suresh Nair',
    email: 'suresh.nair@mediconnect.health',
    phone: '+91 98112 77301',
    role: 'Hospital Administrator',
    department: 'Operations',
    lastLogin: '2026-12-03 11:20 AM',
    status: 'Active',
    invitationNote: 'Verified operations lead',
  },
  {
    id: 'USR-104',
    fullName: 'Meera Joshi',
    email: 'meera.joshi@mediconnect.health',
    phone: '+91 97654 22109',
    role: 'Receptionist',
    department: 'Front Desk & OPD',
    lastLogin: 'Never logged in',
    status: 'Pending',
    invitationNote: 'Local dev record — requires backend email invite service',
  },
];

export const loadPersistedRoles = () => {
  try {
    const raw = localStorage.getItem(ROLES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn('Unable to load roles:', err);
  }
  return INITIAL_ROLES;
};

export const savePersistedRoles = (roles = []) => {
  try {
    localStorage.setItem(ROLES_STORAGE_KEY, JSON.stringify(roles));
  } catch {
    // ignore storage errors
  }
};

export const loadPersistedPortalUsers = () => {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn('Unable to load portal users:', err);
  }
  return INITIAL_PORTAL_USERS;
};

export const savePersistedPortalUsers = (users = []) => {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // ignore storage errors
  }
};

export const createPortalUserRecord = (input, existingUsers = []) => {
  const nextNum = 101 + existingUsers.length + Math.floor(Math.random() * 10);
  const id = `USR-${nextNum}`;
  return {
    id,
    fullName: input.fullName.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    department: input.department || 'General Medicine',
    role: input.role || 'Staff Member',
    status: input.status || 'Pending',
    lastLogin: 'Never logged in',
    invitationNote:
      'Saved in frontend dev queue — real account creation & email invites require backend user API.',
  };
};
