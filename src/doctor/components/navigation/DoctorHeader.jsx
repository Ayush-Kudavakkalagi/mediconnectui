/* eslint-disable react/prop-types */
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDoctor } from '../../hooks/useDoctor';
import { getInitials } from '../../../shared/utils/formatters';
import { getDoctorDisplayName } from '../../utils/doctorFormatters';
import { DOCTOR_ALL_NAV_ITEMS } from '../../utils/doctorNavigation';

const DoctorHeader = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const {
    activeDoctor,
    doctorPatients,
    doctorAppointments,
    notifications,
    markAllNotificationsRead,
    logout,
  } = useDoctor();

  const [searchQuery, setSearchQuery] = useState('');
  const [openMenu, setOpenMenu] = useState(null);

  const unreadCount = notifications.filter((n) => n.unread).length;
  const displayName = getDoctorDisplayName(activeDoctor);
  const availability = activeDoctor?.availability || 'Available';

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];

    doctorPatients.forEach((p) => {
      if (p.name.toLowerCase().includes(q) || String(p.patientId || '').toLowerCase().includes(q)) {
        results.push({
          label: p.name,
          sub: `Patient · ${p.ward || 'Outpatient'}`,
          icon: 'groups',
          to: '/DoctorDashboard/patients',
        });
      }
    });

    doctorAppointments.forEach((a) => {
      if (
        a.patientName.toLowerCase().includes(q) ||
        a.reasonForVisit.toLowerCase().includes(q)
      ) {
        results.push({
          label: `${a.patientName} (${a.startTime})`,
          sub: `Appointment · ${a.status}`,
          icon: 'calendar_month',
          to: '/DoctorDashboard/appointments',
        });
      }
    });

    DOCTOR_ALL_NAV_ITEMS.forEach((nav) => {
      if (nav.label.toLowerCase().includes(q)) {
        results.push({
          label: nav.label,
          sub: `Doctor Portal · ${nav.group}`,
          icon: nav.icon,
          to: nav.to,
        });
      }
    });

    return results.slice(0, 7);
  }, [searchQuery, doctorPatients, doctorAppointments]);

  const handleLogout = () => {
    setOpenMenu(null);
    logout();
    navigate('/DocLogin', { replace: true });
  };

  return (
    <header className="dp-header">
      <div className="dp-header-left">
        <button
          type="button"
          className="dp-header-icon-btn"
          aria-label="Toggle sidebar"
          onClick={onToggleSidebar}
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
      </div>

      <div className="dp-header-search-wrap">
        <div className="dp-header-search">
          <span className="material-symbols-outlined" aria-hidden="true">
            search
          </span>
          <input
            type="search"
            placeholder="Search patients, appointments, or clinical tools..."
            aria-label="Search doctor portal"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="dp-search-clear"
              aria-label="Clear search"
              onClick={() => setSearchQuery('')}
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          )}
        </div>

        {searchResults.length > 0 && (
          <div className="dp-search-results">
            {searchResults.map((item, idx) => (
              <button
                key={`${item.label}-${idx}`}
                type="button"
                className="dp-search-result-item"
                onClick={() => {
                  setSearchQuery('');
                  navigate(item.to);
                }}
              >
                <span className="material-symbols-outlined">{item.icon}</span>
                <div>
                  <div className="dp-search-res-title">{item.label}</div>
                  <div className="dp-search-res-sub">{item.sub}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="dp-header-actions">
        <span className="dp-status-chip" title="Current shift duty status">
          <span
            className={`dp-status-dot ${
              availability === 'Busy'
                ? 'is-busy'
                : availability === 'On Leave' || availability === 'Inactive'
                ? 'is-off'
                : ''
            }`.trim()}
            aria-hidden="true"
          />
          {availability}
        </span>

        <div className="dp-dropdown-anchor">
          <button
            type="button"
            className="dp-header-icon-btn"
            aria-label="Clinical notifications"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'notif' ? null : 'notif'))
            }
          >
            <span className="material-symbols-outlined">notifications</span>
            {unreadCount > 0 && (
              <span className="dp-dot-badge">{unreadCount}</span>
            )}
          </button>

          {openMenu === 'notif' && (
            <div className="dp-header-popover">
              <div className="dp-popover-head">
                <strong>Clinical Alerts</strong>
                {notifications.length > 0 && (
                  <button type="button" onClick={markAllNotificationsRead}>
                    Mark read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div className="dp-popover-item">
                  <p>No active alerts for your current shift.</p>
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`dp-popover-item ${n.unread ? 'is-unread' : ''}`}
                  >
                    <p>{n.text}</p>
                    <span>{n.time}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="dp-dropdown-anchor">
          <button
            type="button"
            className="dp-profile-pill"
            onClick={() =>
              setOpenMenu((prev) => (prev === 'profile' ? null : 'profile'))
            }
          >
            <span className="dp-profile-avatar">
              {activeDoctor?.avatar ? (
                <img src={activeDoctor.avatar} alt={displayName} />
              ) : (
                getInitials(displayName.replace(/^Dr\.?\s*/i, ''))
              )}
            </span>
            <span className="dp-profile-meta">
              <strong>{displayName}</strong>
              <small>{activeDoctor?.specialization || 'Attending Physician'}</small>
            </span>
            <span className="material-symbols-outlined dp-profile-caret">
              expand_more
            </span>
          </button>

          {openMenu === 'profile' && (
            <div className="dp-header-popover dp-profile-menu">
              <Link
                to="/DoctorDashboard/profile"
                className="dp-popover-link"
                onClick={() => setOpenMenu(null)}
              >
                <span className="material-symbols-outlined">person</span>
                My Profile
              </Link>
              <Link
                to="/DoctorDashboard/availability"
                className="dp-popover-link"
                onClick={() => setOpenMenu(null)}
              >
                <span className="material-symbols-outlined">event_available</span>
                Availability &amp; Shifts
              </Link>
              <Link
                to="/DoctorDashboard/settings"
                className="dp-popover-link"
                onClick={() => setOpenMenu(null)}
              >
                <span className="material-symbols-outlined">settings</span>
                Settings
              </Link>
              <button
                type="button"
                className="dp-popover-link is-danger"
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

export default DoctorHeader;
