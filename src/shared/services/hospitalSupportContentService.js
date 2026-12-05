export const SUPPORT_CATEGORIES = [
  {
    id: 'Getting Started',
    label: 'Getting Started',
    icon: 'rocket_launch',
    description: 'First-time portal setup, authentication basics, and navigation overview.',
  },
  {
    id: 'Dashboard & Navigation',
    label: 'Dashboard & Navigation',
    icon: 'grid_view',
    description: 'Using KPI metrics, bed ward availability updates, and activity streams.',
  },
  {
    id: 'Appointments Management',
    label: 'Appointments Management',
    icon: 'calendar_month',
    description: 'Scheduling OPD/online slots, rescheduling visits, and workflow statuses.',
  },
  {
    id: 'Patient Management',
    label: 'Patient Management',
    icon: 'groups',
    description: 'Registering patients, medical history tracking, and protected document uploads.',
  },
  {
    id: 'Doctor Management',
    label: 'Doctor Management',
    icon: 'stethoscope',
    description: 'Adding physicians, weekly OPD schedules, availability, and leave management.',
  },
  {
    id: 'Vacancies & Recruitment',
    label: 'Vacancies & Recruitment',
    icon: 'work',
    description: 'Publishing medical job openings, applicant pipelines, and panel interviews.',
  },
  {
    id: 'Reports & Analytics',
    label: 'Reports & Analytics',
    icon: 'analytics',
    description: 'Filtering metrics, drilling down into charts, and exporting PDF/CSV/Excel.',
  },
  {
    id: 'Settings & Security',
    label: 'Settings & Security',
    icon: 'settings',
    description: 'Hospital localization, RBAC permissions, notifications, and password policy.',
  },
  {
    id: 'Account & Login',
    label: 'Account & Login',
    icon: 'manage_accounts',
    description: 'Administrator login troubleshooting, session expiry, and profile edits.',
  },
  {
    id: 'Technical Issues',
    label: 'Technical Issues',
    icon: 'build',
    description: 'Troubleshooting file upload limits, browser cache, and API sync notes.',
  },
];

export const POPULAR_SEARCHES = [
  'Managing Appointments',
  'Registering Patients',
  'Adding Doctors',
  'Creating Vacancies',
  'Generating Reports',
  'Managing Hospital Settings',
];

export const HELP_ARTICLES = [
  {
    id: 'art-portal-guide',
    title: 'Complete Guide to MediConnect Hospital Portal',
    category: 'Getting Started',
    readingTime: '4 min read',
    updatedDate: '2026-12-01',
    summary:
      'Tour the hospital workspace, sidebar navigation, notification bell, and module layout.',
    steps: [
      'Sign in via Hospital Login using your institutional email and password.',
      'Use the fixed left Glassmorphism sidebar to jump between Dashboard, Profile, Appointments, Patients, Doctors, Vacancies, Reports, Settings, and Support.',
      'Monitor unread notifications and recent operational alerts from the top header bell icon.',
      'Verify your Hospital Profile details (registration ID, logo, departments) before opening public vacancies.',
    ],
  },
  {
    id: 'art-dashboard-guide',
    title: 'Understanding the Hospital Dashboard',
    category: 'Dashboard & Navigation',
    readingTime: '3 min read',
    updatedDate: '2026-12-01',
    summary:
      'Track live patient counts, daily appointments, active doctors, ward beds, and recent operational events.',
    steps: [
      'Review the four top glass KPI cards for real-time hospital volume.',
      'Click "Manage Beds" under Quick Actions to update available beds across Ward A, Ward B, ICU, and Maternity.',
      'Inspect the Recent Activities feed and expand "View All" to trace new bookings, registrations, and vacancy actions.',
    ],
  },
  {
    id: 'art-account-guide',
    title: 'Managing Your Account & Login Session',
    category: 'Account & Login',
    readingTime: '3 min read',
    updatedDate: '2026-12-02',
    summary:
      'Update administrator name, contact phone, profile photo, and enforce password hygiene.',
    steps: [
      'Open Settings & Configuration from the sidebar and select Account & Profile.',
      'Update your administrator full name, email, phone, or profile avatar and click Save Changes.',
      'To rotate your password, use the Password Management form enforcing at least 8 characters with uppercase and numeric digits.',
    ],
  },
  {
    id: 'art-appointments-complete',
    title: 'Complete Appointment Management Guide',
    category: 'Appointments Management',
    readingTime: '5 min read',
    updatedDate: '2026-12-03',
    summary:
      'Master OPD & online consultations, slot conflict prevention, list/calendar views, and horizontal table controls.',
    steps: [
      'Navigate to Appointments to view Scheduled, Confirmed, Checked In, In Consultation, Completed, Cancelled, and No Show counts.',
      'Use the search bar and filters (Date, Department, Doctor, Type, Status) to scope daily visits.',
      'Slide wide table columns horizontally using the compact "<" and ">" arrows in the table toolbar.',
    ],
  },
  {
    id: 'art-appointments-book',
    title: 'Creating and Rescheduling Appointments',
    category: 'Appointments Management',
    readingTime: '4 min read',
    updatedDate: '2026-12-03',
    summary:
      'Book conflict-free slots tied directly to doctor working schedules and reschedule smoothly when needed.',
    steps: [
      'Click "+ Book Appointment" in the Appointments header.',
      'Choose a registered Patient, Department, and Doctor—MediConnect automatically verifies slot availability.',
      'Pick an open time slot, visit type (In-Person or Online), priority level, and submit.',
      'To change timing later, open the row Actions menu and select Reschedule Appointment.',
    ],
  },
  {
    id: 'art-appointments-statuses',
    title: 'Understanding Appointment Statuses',
    category: 'Appointments Management',
    readingTime: '3 min read',
    updatedDate: '2026-12-02',
    summary:
      'How visits move cleanly through Scheduled, Confirmed, Checked In, In Consultation, and Completed.',
    steps: [
      'New bookings begin as Scheduled (or Confirmed when immediately verified).',
      'At OPD reception, transition Confirmed visits to Checked In.',
      'Once the physician begins the consultation, move to In Consultation and finally mark Completed.',
      'Cancelled or No Show slots release the doctor time block automatically.',
    ],
  },
  {
    id: 'art-patient-reg',
    title: 'Patient Registration Guide',
    category: 'Patient Management',
    readingTime: '4 min read',
    updatedDate: '2026-12-03',
    summary:
      'Register new patients with auto-generated PAT IDs, emergency contacts, and demographic validation.',
    steps: [
      'Open Patients and click "+ Add New Patient" in the header.',
      'Fill in Personal Details (Full Name, DOB/Age, Gender, Blood Group) and Contact Information.',
      'Optionally include Emergency Contact, Insurance details, and initial medical history notes.',
      'Save to assign a unique sequential Patient ID immediately.',
    ],
  },
  {
    id: 'art-patient-medical',
    title: 'Managing Patient Medical Information & Follow-ups',
    category: 'Patient Management',
    readingTime: '4 min read',
    updatedDate: '2026-12-03',
    summary:
      'Track chronic conditions, allergies, follow-up requirements, and view full visit timelines.',
    steps: [
      'Locate a patient record using Name, Patient ID, Phone, Email, or Blood Group search.',
      'Open Actions → View Patient to inspect Medical History, Appointments, and Follow-up Flags.',
      'Use Edit Patient to record follow-up dates and care instructions that feed into Dashboard & Patient KPIs.',
    ],
  },
  {
    id: 'art-patient-docs',
    title: 'Uploading and Managing Patient Documents',
    category: 'Patient Management',
    readingTime: '3 min read',
    updatedDate: '2026-12-03',
    summary:
      'Upload lab reports, discharge summaries, and ID proofs securely up to configured file size limits.',
    steps: [
      'Open a patient dossier or choose Actions → Upload Documents.',
      'Select the document category (Lab Reports, Prescriptions, Discharge Summaries, Insurance, or ID Proof).',
      'Choose a PDF, PNG, JPG, or WEBP file within the 5 MB limit and upload.',
    ],
  },
  {
    id: 'art-doctor-reg',
    title: 'Doctor Registration Guide',
    category: 'Doctor Management',
    readingTime: '4 min read',
    updatedDate: '2026-12-04',
    summary:
      'Onboard specialists with MC-DOC IDs, qualifications, consultation fees, and verified license uploads.',
    steps: [
      'Go to Doctors and click "Add New Doctor".',
      'Complete Identity, Qualifications, Department, Consultation Fee, and Weekly Schedule.',
      'Upload Medical Degree and Registration Certificates for verification.',
      'Toggle Grid View (6 cards per page, 3×2) or List View as preferred.',
    ],
  },
  {
    id: 'art-doctor-avail',
    title: 'Managing Doctor Availability & Weekly Schedules',
    category: 'Doctor Management',
    readingTime: '3 min read',
    updatedDate: '2026-12-04',
    summary:
      'Configure clinic working days, shift start/end times, lunch breaks, and max daily slots.',
    steps: [
      'Click "Edit Doctor" or open a doctor profile → Manage Schedule.',
      'Toggle working days (Mon–Sun), adjust consultation hours, break intervals, and slot durations.',
      'Save updates—Appointments immediately reflects the physician’s updated next available slot.',
    ],
  },
  {
    id: 'art-doctor-leave',
    title: 'Managing Doctor Leave Periods',
    category: 'Doctor Management',
    readingTime: '3 min read',
    updatedDate: '2026-12-04',
    summary:
      'Record planned or sick leaves cleanly and automatically reflect On Leave status on the roster.',
    steps: [
      'Open a Doctor Profile and switch to the Leave & Time Off section.',
      'Add a Leave entry with start/end date, type (Casual, Sick, Personal), and approval status.',
      'Approved active leaves mark the physician as On Leave across KPIs and slot pickers.',
    ],
  },
  {
    id: 'art-vacancy-create',
    title: 'Creating and Publishing Vacancies',
    category: 'Vacancies & Recruitment',
    readingTime: '4 min read',
    updatedDate: '2026-12-05',
    summary:
      'Draft or publish hospital openings with MC-VAC codes, salary ranges, and validated closing dates.',
    steps: [
      'Navigate to Vacancies & Recruitment and click "+ Create Vacancy".',
      'Complete Sections A–D covering Job Description, Requirements, Compensation, and Closing Date.',
      'Click "Save as Draft" for internal review or "Publish Vacancy" to open candidate intake immediately.',
    ],
  },
  {
    id: 'art-vacancy-apps',
    title: 'Managing Applications & Recruitment Funnel',
    category: 'Vacancies & Recruitment',
    readingTime: '4 min read',
    updatedDate: '2026-12-05',
    summary:
      'Track candidates across New, Under Review, Shortlisted, Interview Scheduled, Selected, and Rejected stages.',
    steps: [
      'Click "Manage Applicants" on any Vacancy card.',
      'Filter candidates via the interactive 6-stage Visual Recruitment Pipeline or status tabs.',
      'Inspect candidate credentials, preview protected Resumes/CVs, and update status with permanent audit remarks.',
    ],
  },
  {
    id: 'art-vacancy-interview',
    title: 'Scheduling Candidate Interviews',
    category: 'Vacancies & Recruitment',
    readingTime: '3 min read',
    updatedDate: '2026-12-05',
    summary:
      'Schedule Online, In-person, Technical, HR, or Final interviews with automated candidate timeline logging.',
    steps: [
      'Inside Applicant Management, click "Schedule Interview" on an eligible candidate.',
      'Select format (Online with meeting link or In-person with room), date, start/end time, and panelist details.',
      'You can reschedule or cancel panels anytime with an audit reason recorded in Application History.',
    ],
  },
  {
    id: 'art-reports-understanding',
    title: 'Understanding Hospital Analytics & Unavailable Financial Metrics',
    category: 'Reports & Analytics',
    readingTime: '4 min read',
    updatedDate: '2026-12-05',
    summary:
      'Interpret Patient, Appointment, Doctor, Department, Recruitment charts and why Revenue remains protected until billing is connected.',
    steps: [
      'Open Reports & Analytics and choose a Date Range, Department, Doctor, or Category.',
      'Click any KPI card, Doughnut slice, or Department Bar to drill down into underlying rows.',
      'Total Revenue and Financial Reports intentionally display "Unavailable" until live payment ledger APIs exist—MediConnect never fabricates revenue from appointment counts.',
    ],
  },
  {
    id: 'art-reports-export',
    title: 'Generating and Exporting Reports (PDF, CSV, Excel)',
    category: 'Reports & Analytics',
    readingTime: '3 min read',
    updatedDate: '2026-12-05',
    summary:
      'Build formatted MediConnect PDF packages, raw CSV files, and multi-sheet Excel workbooks.',
    steps: [
      'Click "Generate Report" in Reports & Analytics.',
      'Step through Select Report → Date Range → Filters → Output Format (PDF, CSV, or Excel .xls).',
      'Once generated, download directly or open "Inspect Full Table" for drill-down review.',
    ],
  },
  {
    id: 'art-settings-prefs',
    title: 'Managing Hospital Preferences & Module Defaults',
    category: 'Settings & Security',
    readingTime: '4 min read',
    updatedDate: '2026-12-05',
    summary:
      'Configure timezone, date formats, hospital branding synced with Profile, and module ID/upload rules.',
    steps: [
      'Open Settings & Configuration and pick any of the 15 categories from the sticky left navigation.',
      'Edit Localization, Hospital Information (logo & address), or Appointment/Patient/Doctor/Vacancy defaults.',
      'Click "Save Changes" in the header or floating bottom bar; unsaved changes highlight with amber dots.',
    ],
  },
  {
    id: 'art-settings-rbac',
    title: 'Managing Users and Role Permissions (RBAC)',
    category: 'Settings & Security',
    readingTime: '4 min read',
    updatedDate: '2026-12-05',
    summary:
      'Configure role matrices across Dashboard, Patients, Doctors, Appointments, Vacancies, Reports, and Settings.',
    steps: [
      'Go to Settings → Roles & Permissions to review default roles (Super Admin, Hospital Admin, Doctor, Receptionist, HR, Finance).',
      'Customize View/Create/Edit/Delete/Export checkboxes or create custom roles without weakening protected modules.',
      'Manage staff records under Settings → User Management.',
    ],
  },
  {
    id: 'art-troubleshoot-uploads',
    title: 'Troubleshooting Document & Attachment Limits',
    category: 'Technical Issues',
    readingTime: '2 min read',
    updatedDate: '2026-12-05',
    summary:
      'Resolve rejected uploads by checking supported MIME types and configured max megabyte limits.',
    steps: [
      'Verify your document uses PDF, PNG, JPG, or WEBP (or DOCX for resumes where configured).',
      'Confirm file size stays below the 5 MB portal default (adjustable up to 25 MB under Settings → Patient/Vacancy Settings).',
      'If a ticket or patient modal fails due to offline backend APIs, check toast messages for local persistence confirmation.',
    ],
  },
];

export const FAQ_ITEMS = [
  {
    id: 'faq-1',
    category: 'Getting Started',
    question: 'How do I log in to MediConnect Hospital Portal?',
    answer:
      'Navigate to Hospital Login (/HospLogin), enter your registered institutional email and password, and sign in. Authenticated sessions redirect directly into /HospDashboard with the fixed sidebar and top header.',
    relatedArticleId: 'art-portal-guide',
  },
  {
    id: 'faq-2',
    category: 'Getting Started',
    question: 'How do I navigate between different modules?',
    answer:
      'Use the persistent left blue glass sidebar to open Dashboard, Profile, Appointments, Patients, Doctors, Vacancies, Reports, Settings, or Help & Support without losing portal context.',
    relatedArticleId: 'art-portal-guide',
  },
  {
    id: 'faq-3',
    category: 'Getting Started',
    question: 'How do I update hospital information?',
    answer:
      'Open either the Profile page or Settings → Hospital Information. Update your hospital name, official logo, registration number, or campus address and click Save Changes to sync both modules.',
    relatedArticleId: 'art-settings-prefs',
  },
  {
    id: 'faq-4',
    category: 'Appointments',
    question: 'How do I create a new appointment?',
    answer:
      'Open Appointments and click "+ Book Appointment". Select a registered patient, department, doctor, date, and open time slot. MediConnect checks for doctor slot conflicts before saving.',
    relatedArticleId: 'art-appointments-book',
  },
  {
    id: 'faq-5',
    category: 'Appointments',
    question: 'How do I reschedule an appointment?',
    answer:
      'Find the appointment row in the Appointments table, open Actions, and select Reschedule Appointment. Choose a new valid slot and save; the status history records the change automatically.',
    relatedArticleId: 'art-appointments-book',
  },
  {
    id: 'faq-6',
    category: 'Appointments',
    question: 'How do I cancel an appointment?',
    answer:
      'Open the Actions menu on a Scheduled, Confirmed, or Checked In appointment, click Cancel Appointment, enter an optional reason, and confirm. Cancelled slots free up immediately.',
    relatedArticleId: 'art-appointments-statuses',
  },
  {
    id: 'faq-7',
    category: 'Appointments',
    question: 'How do I check appointment history?',
    answer:
      'Click "View Details" on any appointment row to inspect the complete timestamped status history timeline (Scheduled → Confirmed → Checked In → In Consultation → Completed), or view a patient’s full appointment list from their Patient Profile.',
    relatedArticleId: 'art-appointments-statuses',
  },
  {
    id: 'faq-8',
    category: 'Patients',
    question: 'How do I register a new patient?',
    answer:
      'Open Patients from the sidebar and click "+ Add New Patient". Complete the required personal and contact sections and submit to generate a unique sequential PAT ID.',
    relatedArticleId: 'art-patient-reg',
  },
  {
    id: 'faq-9',
    category: 'Patients',
    question: 'How do I update patient information?',
    answer:
      'Click Actions → Edit Patient on any patient record in the directory table to modify contact details, demographic info, insurance, emergency contacts, or follow-up requirements.',
    relatedArticleId: 'art-patient-medical',
  },
  {
    id: 'faq-10',
    category: 'Patients',
    question: 'How do I upload patient documents?',
    answer:
      'Select Actions → Upload Documents (or open View Patient → Documents tab), choose a category (Lab Reports, Prescriptions, ID Proof, etc.), and attach a valid PDF or image file up to 5 MB.',
    relatedArticleId: 'art-patient-docs',
  },
  {
    id: 'faq-11',
    category: 'Patients',
    question: 'How do I find a patient record?',
    answer:
      'Use the Patients search toolbar to search by Full Name, Patient ID, Phone Number, Email, or Blood Group, combined with Gender, Age Group, Registration Date, and Status filters.',
    relatedArticleId: 'art-patient-medical',
  },
  {
    id: 'faq-12',
    category: 'Doctors',
    question: 'How do I register a new doctor?',
    answer:
      'Open Doctors and click "Add New Doctor". Fill out professional credentials, specialty, consultation fee, working days, and upload degree/license files.',
    relatedArticleId: 'art-doctor-reg',
  },
  {
    id: 'faq-13',
    category: 'Doctors',
    question: 'How do I update doctor availability?',
    answer:
      'Click "Edit Doctor" or open a doctor profile → Schedule tab to toggle active clinic days, working hours, breaks, and consultation durations.',
    relatedArticleId: 'art-doctor-avail',
  },
  {
    id: 'faq-14',
    category: 'Doctors',
    question: 'How do I manage doctor leave?',
    answer:
      'Inside a Doctor Profile, open the Leave section to add or approve leave periods. Physicians with active approved leaves automatically reflect "On Leave" across KPIs and appointment pickers.',
    relatedArticleId: 'art-doctor-leave',
  },
  {
    id: 'faq-15',
    category: 'Vacancies',
    question: 'How do I publish a new vacancy?',
    answer:
      'Open Vacancies & Recruitment, click "Create Vacancy", complete Sections A–D (including required skills and closing date), and click "Publish Vacancy" (or "Save as Draft").',
    relatedArticleId: 'art-vacancy-create',
  },
  {
    id: 'faq-16',
    category: 'Vacancies',
    question: 'How do I manage job applications?',
    answer:
      'Click "Manage Applicants" on a vacancy card to view candidate profiles, preview protected resumes, filter via the 6-stage Visual Pipeline, and shortlist, select, or reject applicants.',
    relatedArticleId: 'art-vacancy-apps',
  },
  {
    id: 'faq-17',
    category: 'Vacancies',
    question: 'How do I schedule candidate interviews?',
    answer:
      'In Applicant Management, click "Schedule Interview" for a candidate, select Online or In-person, set validated date/time slots and interviewer details, and save to record the interview on their timeline.',
    relatedArticleId: 'art-vacancy-interview',
  },
  {
    id: 'faq-18',
    category: 'Reports',
    question: 'How do I generate a report?',
    answer:
      'Open Reports & Analytics and click "Generate Report". Follow the 5-step wizard: Select Report Type → Date Range → Filters → Format (PDF, CSV, or Excel) → Generate.',
    relatedArticleId: 'art-reports-export',
  },
  {
    id: 'faq-19',
    category: 'Reports',
    question: 'How do I export reports?',
    answer:
      'Use the "Export Data" dropdown in the Reports header, any Report Library card’s Export button, or the Export View control inside a Drill-Down view to download PDF, CSV, or Excel (.xls) files.',
    relatedArticleId: 'art-reports-export',
  },
  {
    id: 'faq-20',
    category: 'Reports',
    question: 'Why is some report data unavailable?',
    answer:
      'Financial & Revenue reports display "Unavailable" until a live billing/payment transaction ledger is integrated. MediConnect strictly avoids estimating or fabricating revenue from appointment counts.',
    relatedArticleId: 'art-reports-understanding',
  },
  {
    id: 'faq-21',
    category: 'Settings & Security',
    question: 'How do I change my password?',
    answer:
      'Navigate to Settings → Account & Profile and scroll to Password Management. Enter your current password and a strong new password (8+ characters with uppercase and numbers) to submit.',
    relatedArticleId: 'art-account-guide',
  },
  {
    id: 'faq-22',
    category: 'Settings & Security',
    question: 'How do I manage user permissions?',
    answer:
      'Open Settings → Roles & Permissions to customize module-level View, Create, Edit, Delete, and Export access for roles, and manage staff assignments under Settings → User Management.',
    relatedArticleId: 'art-settings-rbac',
  },
  {
    id: 'faq-23',
    category: 'Settings & Security',
    question: 'How do I update notification preferences?',
    answer:
      'Open Settings → Notifications to toggle alerts across Appointments, Patients, Doctors, Recruitment, and System events, then click Save Changes. Note that Email/SMS delivery requires configured gateways under Integrations.',
    relatedArticleId: 'art-settings-prefs',
  },
];

export const GUIDED_WALKTHROUGHS = [
  {
    id: 'guide-patient',
    title: 'How to Register a Patient',
    icon: 'personal_injury',
    route: '/HospDashboard/patients',
    routeLabel: 'Go to Patients',
    steps: [
      'Open Patients from the left navigation sidebar.',
      'Click "+ Add New Patient" in the page header.',
      'Enter patient personal information, age/gender, and contact details.',
      'Complete required registration fields and optional emergency/insurance data.',
      'Save the patient record to generate a unique PAT ID.',
    ],
  },
  {
    id: 'guide-appointment',
    title: 'How to Create an Appointment',
    icon: 'calendar_month',
    route: '/HospDashboard/appointments',
    routeLabel: 'Go to Appointments',
    steps: [
      'Open Appointments from the left sidebar.',
      'Select "+ Book Appointment" at the top right.',
      'Choose an existing registered patient.',
      'Select the Department and consulting Doctor.',
      'Pick an available open time slot.',
      'Confirm and save the appointment booking.',
    ],
  },
  {
    id: 'guide-doctor',
    title: 'How to Add a Doctor',
    icon: 'stethoscope',
    route: '/HospDashboard/doctors',
    routeLabel: 'Go to Doctors',
    steps: [
      'Open Doctors from the sidebar.',
      'Click "Add New Doctor" in the header.',
      'Enter professional credentials, qualifications, and consultation fee.',
      'Configure weekly working days, shift timings, and breaks.',
      'Save the doctor record to assign an MC-DOC ID.',
    ],
  },
  {
    id: 'guide-vacancy',
    title: 'How to Publish a Vacancy',
    icon: 'work',
    route: '/HospDashboard/vacancies',
    routeLabel: 'Go to Vacancies',
    steps: [
      'Open Vacancies from the left sidebar.',
      'Click "Create Vacancy" to launch the 5-section modal.',
      'Enter job title, department, responsibilities, and required skills.',
      'Configure candidate requirements and application closing date.',
      'Click "Publish Vacancy" to open candidate applications.',
    ],
  },
];

export const SEARCH_SUGGESTION_ROUTE_MAP = {
  'Managing Appointments': { category: 'Appointments Management', articleId: 'art-appointments-complete' },
  'Registering Patients': { category: 'Patient Management', articleId: 'art-patient-reg' },
  'Adding Doctors': { category: 'Doctor Management', articleId: 'art-doctor-reg' },
  'Creating Vacancies': { category: 'Vacancies & Recruitment', articleId: 'art-vacancy-create' },
  'Generating Reports': { category: 'Reports & Analytics', articleId: 'art-reports-export' },
  'Managing Hospital Settings': { category: 'Settings & Security', articleId: 'art-settings-prefs' },
};

export const searchHelpKnowledge = (query = '') => {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return { articles: [], faqs: [], guides: [] };

  const articles = HELP_ARTICLES.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.steps.some((s) => s.toLowerCase().includes(q))
  );

  const faqs = FAQ_ITEMS.filter(
    (f) =>
      f.question.toLowerCase().includes(q) ||
      f.answer.toLowerCase().includes(q) ||
      f.category.toLowerCase().includes(q)
  );

  const guides = GUIDED_WALKTHROUGHS.filter(
    (g) =>
      g.title.toLowerCase().includes(q) ||
      g.steps.some((s) => s.toLowerCase().includes(q))
  );

  return { articles, faqs, guides };
};
