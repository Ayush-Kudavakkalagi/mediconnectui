import { useNavigate } from 'react-router-dom';
import { InfoCard } from '../../../../shared/components/cards';

const QUICK_TILES = [
  {
    id: 'consult',
    label: 'Start Consultation',
    hint: 'Open active room',
    icon: 'stethoscope',
    path: '/DoctorDashboard/consultations',
    tone: 'teal',
  },
  {
    id: 'rx',
    label: 'Write Prescription',
    hint: 'Medication orders',
    icon: 'prescriptions',
    path: '/DoctorDashboard/prescriptions',
    tone: 'blue',
  },
  {
    id: 'labs',
    label: 'Review Labs',
    hint: 'Diagnostics sign-off',
    icon: 'biotech',
    path: '/DoctorDashboard/lab-results',
    tone: 'teal',
  },
  {
    id: 'notes',
    label: 'SOAP Notes',
    hint: 'Draft & lock charts',
    icon: 'edit_note',
    path: '/DoctorDashboard/clinical-notes',
    tone: 'blue',
  },
  {
    id: 'assistant',
    label: 'Clinical Assistant',
    hint: 'AI chart companion',
    icon: 'auto_awesome',
    path: '/DoctorDashboard/clinical-assistant',
    tone: 'teal',
  },
  {
    id: 'schedule',
    label: 'My Schedule',
    hint: 'OPD calendar & slots',
    icon: 'schedule',
    path: '/DoctorDashboard/schedule',
    tone: 'blue',
  },
];

const QuickActionsCard = () => {
  const navigate = useNavigate();

  return (
    <InfoCard title="Quick Clinical Actions" icon="bolt">
      <div className="dp-quick-grid">
        {QUICK_TILES.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className="dp-quick-tile"
            onClick={() => navigate(tile.path)}
          >
            <span
              className={`dp-quick-icon ${tile.tone === 'blue' ? 'tone-blue' : ''}`.trim()}
              aria-hidden="true"
            >
              <span className="material-symbols-outlined">{tile.icon}</span>
            </span>
            <div>
              <strong>{tile.label}</strong>
              <small>{tile.hint}</small>
            </div>
          </button>
        ))}
      </div>
    </InfoCard>
  );
};

export default QuickActionsCard;
