import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import HospitalSidebar from './HospitalSidebar';
import HospitalHeader from './HospitalHeader';
import { ToastContainer } from '../../shared/components/feedback';
import { useHospital } from '../../shared/hooks/useHospital';
import './hospital-components.css';

const HospitalLayout = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { toasts, removeToast } = useHospital();

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 991) {
      setIsMobileOpen((prev) => !prev);
    } else {
      setIsCollapsed((prev) => !prev);
    }
  };

  return (
    <div className="hp-portal-root">
      {/* Ambient Glass Backdrop Orbs */}
      <div className="hp-ambient-orb hp-orb-1" aria-hidden="true" />
      <div className="hp-ambient-orb hp-orb-2" aria-hidden="true" />
      <div className="hp-ambient-orb hp-orb-3" aria-hidden="true" />

      <div className="hp-portal-frame">
        <div className="hp-frame-glow hp-frame-glow-1" aria-hidden="true" />
        <div className="hp-frame-glow hp-frame-glow-2" aria-hidden="true" />

        <HospitalSidebar
          isCollapsed={isCollapsed}
          isMobileOpen={isMobileOpen}
          onCloseMobile={() => setIsMobileOpen(false)}
        />

        <div className="hp-main-shell">
          <HospitalHeader onToggleSidebar={handleToggleSidebar} />
          <main className="hp-main-content">
            <Outlet />
          </main>
        </div>
      </div>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
};

export default HospitalLayout;
