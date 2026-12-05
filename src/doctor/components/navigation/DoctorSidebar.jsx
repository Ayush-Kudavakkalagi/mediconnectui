/* eslint-disable react/prop-types */
import { NavLink, useNavigate } from 'react-router-dom';
import { useDoctor } from '../../hooks/useDoctor';
import { DOCTOR_SIDEBAR_GROUPS } from '../../utils/doctorNavigation';

const DoctorSidebar = ({ isCollapsed, isMobileOpen, onCloseMobile }) => {
  const navigate = useNavigate();
  const { logout } = useDoctor();

  const handleLogout = () => {
    logout();
    onCloseMobile();
    navigate('/DocLogin', { replace: true });
  };

  return (
    <>
      {isMobileOpen && (
        <div
          className="dp-sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`dp-sidebar ${isCollapsed ? 'is-collapsed' : ''} ${
          isMobileOpen ? 'is-mobile-open' : ''
        }`.trim()}
        aria-label="Doctor portal navigation"
      >
        <div className="dp-sidebar-brand-wrap">
          <NavLink
            to="/DoctorDashboard"
            className="dp-sidebar-brand"
            onClick={onCloseMobile}
          >
            <span className="dp-brand-icon-badge" aria-hidden="true">
              <span className="material-symbols-outlined">stethoscope</span>
            </span>
            {!isCollapsed && <span className="dp-brand-name">MediConnect</span>}
          </NavLink>

          <button
            type="button"
            className="dp-sidebar-mobile-close"
            aria-label="Close sidebar"
            onClick={onCloseMobile}
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <nav className="dp-sidebar-nav">
          {DOCTOR_SIDEBAR_GROUPS.map((group) => (
            <div className="dp-sidebar-group" key={group.id}>
              {!isCollapsed && (
                <div className="dp-sidebar-group-label">{group.label}</div>
              )}
              <ul>
                {group.items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onCloseMobile}
                      className={({ isActive }) =>
                        `dp-sidebar-link ${isActive ? 'is-active' : ''}`
                      }
                      title={isCollapsed ? item.label : undefined}
                    >
                      <span className="material-symbols-outlined">
                        {item.icon}
                      </span>
                      {!isCollapsed && <span>{item.label}</span>}
                    </NavLink>
                  </li>
                ))}

                {group.id === 'account' && (
                  <li>
                    <button
                      type="button"
                      className="dp-sidebar-link dp-sidebar-logout"
                      onClick={handleLogout}
                      title={isCollapsed ? 'Logout' : undefined}
                    >
                      <span className="material-symbols-outlined">logout</span>
                      {!isCollapsed && <span>Logout</span>}
                    </button>
                  </li>
                )}
              </ul>
            </div>
          ))}
        </nav>

        <div className="dp-sidebar-watermark" aria-hidden="true">
          <span className="material-symbols-outlined">add</span>
        </div>
      </aside>
    </>
  );
};

export default DoctorSidebar;
