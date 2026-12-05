/* eslint-disable react/prop-types */
import { NavLink, useNavigate } from 'react-router-dom';
import { useHospital } from '../../shared/hooks/useHospital';

const menuItems = [
  { label: 'Dashboard', icon: 'grid_view', to: '/HospDashboard', end: true },
  { label: 'Profile', icon: 'person', to: '/HospDashboard/profile' },
  { label: 'Appointments', icon: 'calendar_month', to: '/HospDashboard/appointments' },
  { label: 'Patients', icon: 'groups', to: '/HospDashboard/patients' },
  { label: 'Doctors', icon: 'stethoscope', to: '/HospDashboard/doctors' },
  { label: 'Vacancies', icon: 'work', to: '/HospDashboard/vacancies' },
  { label: 'Reports', icon: 'bar_chart', to: '/HospDashboard/reports' },
  { label: 'Settings', icon: 'settings', to: '/HospDashboard/settings' },
  { label: 'Help & Support', icon: 'support_agent', to: '/HospDashboard/support' },
];

const HospitalSidebar = ({ isCollapsed, isMobileOpen, onCloseMobile }) => {
  const navigate = useNavigate();
  const { logout } = useHospital();

  const handleLogout = () => {
    logout();
    onCloseMobile();
    navigate('/HospLogin', { replace: true });
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="hp-sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`hp-sidebar ${isCollapsed ? 'is-collapsed' : ''} ${
          isMobileOpen ? 'is-mobile-open' : ''
        }`.trim()}
        aria-label="Hospital portal navigation"
      >
        {/* Brand Logo Card reusing exact MediConnect homepage/navbar logo */}
        <div className="hp-sidebar-brand-wrap">
          <NavLink
            to="/HospDashboard"
            className="hp-sidebar-brand"
            onClick={onCloseMobile}
          >
            <span className="hp-brand-icon-badge" aria-hidden="true">
              <span className="material-symbols-outlined">stethoscope</span>
            </span>
            {!isCollapsed && <span className="hp-brand-name">MediConnect</span>}
          </NavLink>

          <button
            type="button"
            className="hp-sidebar-mobile-close"
            aria-label="Close sidebar"
            onClick={onCloseMobile}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="hp-sidebar-nav">
          <ul>
            {menuItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `hp-sidebar-link ${isActive ? 'is-active' : ''}`
                  }
                  title={isCollapsed ? item.label : undefined}
                >
                  <span className="material-symbols-outlined">{item.icon}</span>
                  {!isCollapsed && <span>{item.label}</span>}
                </NavLink>
              </li>
            ))}

            <li>
              <button
                type="button"
                className="hp-sidebar-link hp-sidebar-logout"
                onClick={handleLogout}
                title={isCollapsed ? 'Logout' : undefined}
              >
                <span className="material-symbols-outlined">logout</span>
                {!isCollapsed && <span>Logout</span>}
              </button>
            </li>
          </ul>
        </nav>

        {/* Subtle Decorative Cross Watermark */}
        <div className="hp-sidebar-watermark" aria-hidden="true">
          <span className="material-symbols-outlined">add</span>
        </div>
      </aside>
    </>
  );
};

export default HospitalSidebar;
