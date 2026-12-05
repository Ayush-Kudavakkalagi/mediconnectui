/* eslint-disable react/prop-types */
const AiClinicalDisclaimer = ({
  label = 'AI-Assisted Summary · Physician Review Required',
  message = 'AI-compiled highlights are sourced strictly from recorded patient charts and linked diagnostics. Always verify clinically before diagnosis or prescribing.',
}) => (
  <div className="dp-ai-disclaimer" role="note">
    <span className="material-symbols-outlined" aria-hidden="true">
      verified_user
    </span>
    <div>
      <strong>{label}:</strong> {message}
    </div>
  </div>
);

export default AiClinicalDisclaimer;
