/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';

const Navbar = ({ home = 'Home', about = 'About Us' }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const logoRef = useRef(null);
  const { pathname } = useLocation();

  const isHospitalActive =
    pathname === '/hospital' ||
    pathname === '/HospLogin' ||
    pathname === '/HospRegForm' ||
    pathname === '/HospDashboard';

  const isDoctorActive =
    pathname === '/doctor' ||
    pathname === '/DocLogin' ||
    pathname === '/DocRegForm' ||
    pathname === '/DocDashboard';

  useEffect(() => {
    let rafId = null;
    let targetX = 0;
    let targetY = 0;
    let targetRot = 0;
    let targetScale = 1;
    let targetRing = 0;
    let targetRingScale = 0.9;

    const updateTransform = () => {
      const el = logoRef.current;
      if (el) {
        el.style.setProperty('--steth-x', `${targetX.toFixed(2)}px`);
        el.style.setProperty('--steth-y', `${targetY.toFixed(2)}px`);
        el.style.setProperty('--steth-rot', `${targetRot.toFixed(2)}deg`);
        el.style.setProperty('--steth-scale', targetScale.toFixed(3));
        el.style.setProperty('--steth-ring', targetRing.toFixed(2));
        el.style.setProperty('--steth-ring-scale', targetRingScale.toFixed(2));
      }
      rafId = null;
    };

    const handleMouseMove = (e) => {
      const el = logoRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      const distance = Math.hypot(dx, dy);

      const maxOffset = 7;
      const normX = Math.max(-1, Math.min(1, dx / 260));
      const normY = Math.max(-1, Math.min(1, dy / 260));
      const proximity = Math.max(0, 1 - distance / 320);

      targetX = normX * maxOffset;
      targetY = normY * maxOffset;
      targetRot = normX * 18 - normY * 6;
      targetScale = 1 + proximity * 0.14;
      targetRing = proximity * 0.9;
      targetRingScale = 0.95 + proximity * 0.28;

      if (!rafId) {
        rafId = requestAnimationFrame(updateTransform);
      }
    };

    const handleMouseLeave = () => {
      targetX = 0;
      targetY = 0;
      targetRot = 0;
      targetScale = 1;
      targetRing = 0;
      targetRingScale = 0.9;

      if (!rafId) {
        rafId = requestAnimationFrame(updateTransform);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const closeMenu = () => setMobileOpen(false);

  return (
    <header className="mc-navbar">
      <nav className="mc-navbar-inner" aria-label="Main navigation">
        <NavLink className="mc-brand" to="/" onClick={closeMenu}>
          <span className="mc-stethoscope-wrap" ref={logoRef} aria-hidden="true">
            <span className="material-symbols-outlined mc-stethoscope-icon">
              stethoscope
            </span>
          </span>
          <span className="mc-brand-text">MediConnect</span>
        </NavLink>

        <button
          type="button"
          className="mc-mobile-toggle"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <span className="material-symbols-outlined">
            {mobileOpen ? 'close' : 'menu'}
          </span>
        </button>

        <div className={`mc-nav-collapse ${mobileOpen ? 'is-open' : ''}`}>
          <ul className="mc-nav-links">
            <li className="mc-nav-item">
              <NavLink
                className={({ isActive }) => (isActive ? 'mc-nav-link active' : 'mc-nav-link')}
                to="/"
                onClick={closeMenu}
              >
                {home}
              </NavLink>
            </li>

            <li className="mc-nav-item">
              <NavLink
                className={({ isActive }) => (isActive ? 'mc-nav-link active' : 'mc-nav-link')}
                to="/about"
                onClick={closeMenu}
              >
                {about}
              </NavLink>
            </li>

            <li className="mc-nav-item">
              <NavLink
                className={({ isActive }) => (isActive ? 'mc-nav-link active' : 'mc-nav-link')}
                to="/contact"
                onClick={closeMenu}
              >
                Contact Us
              </NavLink>
            </li>

            <li className="mc-nav-item">
              <NavLink
                className={() => (isHospitalActive ? 'mc-nav-link active' : 'mc-nav-link')}
                to="/hospital"
                onClick={closeMenu}
              >
                Hospital
              </NavLink>
            </li>

            <li className="mc-nav-item">
              <NavLink
                className={() => (isDoctorActive ? 'mc-nav-link active' : 'mc-nav-link')}
                to="/doctor"
                onClick={closeMenu}
              >
                Doctor
              </NavLink>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
