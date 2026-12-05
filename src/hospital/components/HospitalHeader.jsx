/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useHospital } from '../../shared/hooks/useHospital';
import { getInitials } from '../../shared/utils/formatters';

const HospitalHeader = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const {
    hospitalProfile,
    patients,
    doctors,
    appointments,
    notifications,
    markAllNotificationsRead,
    messages,
    logout,
  } = useHospital();

  const [searchQuery, setSearchQuery] = useState('');
  const [openMenu, setOpenMenu] = useState(null);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    patients.forEach((p) => {
      if (p.name.toLowerCase().includes(q)) {
        results.push({
          label: p.name,
          sub: `Patient · ${p.ward}`,
          icon: 'groups',
          to: '/HospDashboard/patients',
        });
      }
    });
    doctors.forEach((d) => {
      if (d.name.toLowerCase().includes(q) || d.specialization.toLowerCase().includes(q)) {
        results.push({
          label: d.name,
          sub: `Doctor · ${d.specialization}`,
          icon: 'stethoscope',
          to: '/HospDashboard/doctors',
        });
      }
    });
    appointments.forEach((a) => {
      if (a.patientName.toLowerCase().includes(q) || a.department.toLowerCase().includes(q)) {
        results.push({
          label: `${a.patientName} (${a.time})`,
          sub: `Appointment · ${a.department}`,
          icon: 'calendar_month',
          to: '/HospDashboard/appointments',
        });
      }
    });

    const pages = [
      { label: 'Dashboard', to: '/HospDashboard', icon: 'grid_view' },
      { label: 'Hospital Profile', to: '/HospDashboard/profile', icon: 'person' },
      { label: 'Vacancies', to: '/HospDashboard/vacancies', icon: 'work' },
      { label: 'Reports', to: '/HospDashboard/reports', icon: 'bar_chart' },
      { label: 'Settings', to: '/HospDashboard/settings', icon: 'settings' },
      { label: 'Help & Support', to: '/HospDashboard/support', icon: 'support_agent' },
    ];
    pages.forEach((pg) => {
      if (pg.label.toLowerCase().includes(q)) {
        results.push({
          label: pg.label,
          sub: 'Hospital Portal Page',
          icon: pg.icon,
          to: pg.to,
        });
      }
    });

    return results.slice(0, 6);
  }, [searchQuery, patients, doctors, appointments]);

  const displayName =
    hospitalProfile.adminName || hospitalProfile.name || 'Hospital Admin';

  const handleLogout = () => {
    setOpenMenu(null);
    logout();
    navigate('/HospLogin', { replace: true });
  };

  return (
    <header className="hp-header">
      <div className="hp-header-left">
        <button
          type="button"
          className="hp-header-icon-btn"
          aria-label="Toggle sidebar"
          onClick={onToggleSidebar}
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
      </div>

      {/* Global Search */}
      <div className="hp-header-search-wrap">
        <div className="hp-header-search">
          <span className="material-symbols-outlined" aria-hidden="true">
            search
          </span>
          <input
            type="search"
            placeholder="Search for patients, doctors, or features..."
            aria-label="Search hospital portal"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="hp-search-clear"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          )}
        </div>

        {searchResults.length > 0 && (
          <div className="hp-search-results">
            {searchResults.map((item, idx) => (
              <button
                key={`${item.label}-${idx}`}
                type="button"
                className="hp-search-result-item"
                onClick={() => {
                  setSearchQuery('');
                  navigate(item.to);
                }}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <div>
                  <div className="hp-search-res-title">{item.label}</div>
                  <div className="hp-search-res-sub">{item.sub}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Right Action Icons & Profile */}
      <div className="hp-header-actions">
        {/* Notifications */}
        <div className="hp-dropdown-anchor">
          <button
            type="button"
            className="hp-header-icon-btn"
            aria-label="Notifications"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'notif' ? null : 'notif'))
            }
          >
            <span className="material-symbols-outlined">notifications</span>
            {unreadCount > 0 && <span className="hp-dot-badge">{unreadCount}</span>}
          </button>

          {openMenu === 'notif' && (
            <div className="hp-header-popover">
              <div className="hp-popover-head">
                <strong>Notifications</strong>
                <button type="button" onClick={markAllNotificationsRead}>
                  Mark read
                </button>
              </div>
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`hp-popover-item ${n.unread ? 'is-unread' : ''}`}
                >
                  <p>{n.text}</p>
                  <span>{n.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="hp-dropdown-anchor">
          <button
            type="button"
            className="hp-header-icon-btn"
            aria-label="Messages"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'msg' ? null : 'msg'))
            }
          >
            <span className="material-symbols-outlined">mail</span>
            <span className="hp-dot-badge">{messages.length}</span>
          </button>

          {openMenu === 'msg' && (
            <div className="hp-header-popover">
              <div className="hp-popover-head">
                <strong>Messages</strong>
              </div>
              {messages.map((m) => (
                <div key={m.id} className="hp-popover-item">
                  <strong>{m.sender}</strong>
                  <p>{m.text}</p>
                  <span>{m.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Profile Pill + Dropdown */}
        <div className="hp-dropdown-anchor">
          <button
            type="button"
            className="hp-profile-pill"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))
            }
          >
            <span className="hp-profile-avatar">
              {hospitalProfile.logo ? (
                <img src={hospitalProfile.logo} alt={displayName} />
              ) : (
                getInitials(displayName)
              )}
            </span>
            <span className="hp-profile-meta">
              <strong>{displayName}</strong>
              <small>Hospital Admin</small>
            </span>
            <span className="material-symbols-outlined hp-profile-caret">
              expand_more
            </span>
          </button>

          {openMenu === 'profile' && (
            <div className="hp-header-popover hp-profile-menu">
              <Link
                to="/HospDashboard/profile"
                className="hp-popover-link"
                onClick={() => setOpenMenu(null)}
              >
                <span className="material-symbols-outlined">person</span>
                Hospital Profile
              </Link>
              <Link
                to="/HospDashboard/settings"
                className="hp-popover-link"
                onClick={() => setOpenMenu(null)}
              >
                <span className="material-symbols-outlined">settings</span>
                Account Settings
              </Link>
              <button
                type="button"
                className="hp-popover-link is-danger"
                onClick={handleLogout}
              >
                <span className="material-symbols-outlined">logout</span>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default HospitalHeader;
