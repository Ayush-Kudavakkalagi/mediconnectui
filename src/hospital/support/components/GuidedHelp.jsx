/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import { GUIDED_WALKTHROUGHS } from '../../../shared/services/hospitalSupportContentService';

const GuidedHelp = ({ activeGuideId = null }) => {
  const navigate = useNavigate();
  const [selectedGuideId, setSelectedGuideId] = useState(
    activeGuideId || GUIDED_WALKTHROUGHS[0]?.id
  );
  const [activeStepsMap, setActiveStepsMap] = useState({});

  useEffect(() => {
    if (activeGuideId) setSelectedGuideId(activeGuideId);
  }, [activeGuideId]);

  const guide =
    GUIDED_WALKTHROUGHS.find((g) => g.id === selectedGuideId) ||
    GUIDED_WALKTHROUGHS[0];

  const currentStepIdx = activeStepsMap[guide.id] ?? 0;

  return (
    <section id="guided-help-section" className="hp-sup-section" aria-label="Guided troubleshooting walkthroughs">
      <div className="hp-sup-section-head">
        <div>
          <h2>Guided Step-by-Step Walkthroughs</h2>
          <p>Interactive instructional checklists matching the exact screens in MediConnect.</p>
        </div>
      </div>

      <div className="hp-sup-guides-layout">
        <div className="hp-sup-guides-menu">
          {GUIDED_WALKTHROUGHS.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`hp-sup-guide-tab ${guide.id === g.id ? 'is-active' : ''}`}
              onClick={() => setSelectedGuideId(g.id)}
            >
              <span className="material-symbols-outlined">{g.icon}</span>
              <span>{g.title}</span>
              <span className="material-symbols-outlined hp-sup-g-arrow">chevron_right</span>
            </button>
          ))}
        </div>

        <GlassCard className="hp-sup-guide-detail">
          <div className="hp-sup-guide-head">
            <div>
              <h3>{guide.title}</h3>
              <p>
                Step {currentStepIdx + 1} of {guide.steps.length}
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="primary"
              trailingIcon="arrow_forward"
              onClick={() => navigate(guide.route)}
            >
              {guide.routeLabel}
            </Button>
          </div>

          <div className="hp-sup-guide-progress">
            <div
              style={{
                width: `${Math.round(((currentStepIdx + 1) / guide.steps.length) * 100)}%`,
              }}
            />
          </div>

          <ol className="hp-sup-guide-steps">
            {guide.steps.map((text, idx) => {
              const isDone = idx < currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              return (
                <li
                  key={idx}
                  className={`hp-sup-guide-step ${isCurrent ? 'is-current' : ''} ${
                    isDone ? 'is-done' : ''
                  }`}
                  onClick={() => setActiveStepsMap((p) => ({ ...p, [guide.id]: idx }))}
                >
                  <span className="hp-sup-step-circle">
                    {isDone ? (
                      <span className="material-symbols-outlined">check</span>
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <span>{text}</span>
                </li>
              );
            })}
          </ol>

          <div className="hp-sup-guide-nav">
            <Button
              type="button"
              size="sm"
              variant="glass"
              disabled={currentStepIdx === 0}
              onClick={() =>
                setActiveStepsMap((p) => ({
                  ...p,
                  [guide.id]: Math.max(0, currentStepIdx - 1),
                }))
              }
            >
              Previous Step
            </Button>
            <Button
              type="button"
              size="sm"
              variant="glass"
              disabled={currentStepIdx >= guide.steps.length - 1}
              onClick={() =>
                setActiveStepsMap((p) => ({
                  ...p,
                  [guide.id]: Math.min(guide.steps.length - 1, currentStepIdx + 1),
                }))
              }
            >
              Next Step
            </Button>
          </div>
        </GlassCard>
      </div>
    </section>
  );
};

export default GuidedHelp;
