/* eslint-disable react/prop-types */
import { useState } from 'react';
import { Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormTextarea } from '../../../shared/components/formelements';

const ASPECTS = [
  'Ease of use',
  'Page design',
  'Features',
  'Performance',
  'Support experience',
];

const SupportFeedback = ({ onSubmitFeedback }) => {
  const [rating, setRating] = useState(0);
  const [aspect, setAspect] = useState('Ease of use');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submittedNote, setSubmittedNote] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rating) {
      setError('Please pick a star rating from 1 to 5.');
      return;
    }
    if (!message.trim()) {
      setError('Please enter your suggestion or feedback.');
      return;
    }
    setError('');
    onSubmitFeedback({ rating, aspect, message });
    setRating(0);
    setMessage('');
    setSubmittedNote(
      'Feedback recorded locally in your MediConnect workspace and queued for future backend sync.'
    );
  };

  return (
    <section className="hp-sup-section" aria-label="Portal experience feedback">
      <GlassCard className="hp-sup-feedback-card">
        <div className="hp-sup-section-head">
          <div>
            <h2>Help Us Improve MediConnect</h2>
            <p>Share usability notes, visual design suggestions, or feature requests.</p>
          </div>
        </div>

        <form className="hp-sup-feedback-form" onSubmit={handleSubmit}>
          {error && (
            <div className="hp-sup-alert is-error" role="alert">
              <span className="material-symbols-outlined">error</span>
              <span>{error}</span>
            </div>
          )}
          {submittedNote && (
            <div className="hp-sup-alert is-success" role="status">
              <span className="material-symbols-outlined">check_circle</span>
              <span>{submittedNote}</span>
            </div>
          )}

          <div className="hp-sup-fb-row">
            <div>
              <span className="hp-sup-fb-lbl">Overall Experience Rating *</span>
              <div className="hp-sup-stars" role="group" aria-label="Rating out of 5 stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                    className={`hp-sup-star-btn ${rating >= star ? 'is-lit' : ''}`}
                    onClick={() => {
                      setRating(star);
                      if (error) setError('');
                    }}
                  >
                    <span className="material-symbols-outlined">star</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="hp-sup-fb-lbl">Feedback Category</span>
              <div className="hp-sup-pill-tabs">
                {ASPECTS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`hp-sup-pill-tab ${aspect === item ? 'is-active' : ''}`}
                    onClick={() => setAspect(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <FormTextarea
            id="supFeedbackMsg"
            label="Your Feedback *"
            rows={3}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              if (error) setError('');
            }}
            placeholder="Share what works great or what could make MediConnect faster for your hospital team..."
          />

          <div className="hp-sup-fb-submit">
            <Button type="submit" variant="primary" icon="rate_review">
              Submit Feedback
            </Button>
          </div>
        </form>
      </GlassCard>
    </section>
  );
};

export default SupportFeedback;
