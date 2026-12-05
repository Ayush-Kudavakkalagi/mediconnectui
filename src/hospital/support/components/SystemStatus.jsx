/* eslint-disable react/prop-types */
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import { SYSTEM_SERVICES_LIST } from '../../../shared/services/hospitalSupportTicketService';

const SystemStatus = () => (
  <section className="hp-sup-section" aria-label="System status and service information">
    <div className="hp-sup-section-head">
      <div>
        <h2>System Status &amp; Service Information</h2>
        <p>Live service health telemetry across MediConnect hospital modules.</p>
      </div>
      <Badge tone="amber" icon="cloud_off">
        Monitoring Endpoint Unavailable
      </Badge>
    </div>

    <GlassCard className="hp-sup-status-card">
      <div className="hp-sup-alert is-info">
        <span className="material-symbols-outlined">info</span>
        <span>
          <strong>Telemetry Unavailable:</strong> No backend `/health` monitoring endpoint is
          connected to the frontend session. Service states remain marked <b>Unknown</b> instead
          of displaying simulated uptime indicators.
        </span>
      </div>

      <div className="hp-sup-services-grid">
        {SYSTEM_SERVICES_LIST.map((srv) => (
          <div key={srv.id} className="hp-sup-service-row">
            <div className="hp-sup-service-left">
              <span className="material-symbols-outlined">{srv.icon}</span>
              <strong>{srv.name}</strong>
            </div>
            <Badge tone="gray">Unknown · No Endpoint</Badge>
          </div>
        ))}
      </div>
    </GlassCard>
  </section>
);

export default SystemStatus;
