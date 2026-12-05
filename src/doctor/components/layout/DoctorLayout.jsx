import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import DoctorSidebar from '../navigation/DoctorSidebar';
import DoctorHeader from '../navigation/DoctorHeader';
import { ToastContainer } from '../../../shared/components/feedback';
import { useDoctor } from '../../hooks/useDoctor';
import '../../styles/doctor-portal.css';

const DoctorLayout = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { toasts, removeToast } = useDoctor();

  const handleToggleSidebar = () => {
    if (window.innerWidth <= 991) {
      setIsMobileOpen((prev) => !prev);
    } else {
      setIsCollapsed((prev) => !prev);
    }
  };

  return (
    <div className="dp-portal-root">
      <div className="dp-ambient-orb dp-orb-1" aria-hidden="true" />
      <div className="dp-ambient-orb dp-orb-2" aria-hidden="true" />
      <div className="dp-ambient-orb dp-orb-3" aria-hidden="true" />

      <div className="dp-portal-frame">
        <div className="dp-frame-glow dp-frame-glow-1" aria-hidden="true" />
        <div className="dp-frame-glow dp-frame-glow-2" aria-hidden="true" />

        <DoctorSidebar
          isCollapsed={isCollapsed}
          isMobileOpen={isMobileOpen}
          onCloseMobile={() => setIsMobileOpen(false)}
        />

        <div className="dp-main-shell">
          <DoctorHeader onToggleSidebar={handleToggleSidebar} />
          <main className="dp-main-content">
            <Outlet />
          </main>
        </div>
      </div>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
};

export default DoctorLayout;
