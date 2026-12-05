/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react';
import { Badge, Button, GlassCard } from '../../../shared/components/ui-elements';
import { FormInput } from '../../../shared/components/formelements';
import { Modal } from '../../../shared/components/modals';

const ContactSupport = ({ contactConfig = {}, onUpdateConfig }) => {
  const [configOpen, setConfigOpen] = useState(false);
  const [draft, setDraft] = useState(contactConfig);

  useEffect(() => {
    setDraft(contactConfig);
  }, [contactConfig]);

  const hasAnyConfig = Boolean(
    contactConfig.supportEmail?.trim() ||
      contactConfig.supportPhone?.trim() ||
      contactConfig.supportWebsite?.trim() ||
      contactConfig.businessHours?.trim()
  );

  const cards = [
    {
      key: 'email',
      title: 'Email Support',
      icon: 'mail',
      value: contactConfig.supportEmail?.trim() || 'Not Configured',
      configured: Boolean(contactConfig.supportEmail?.trim()),
      actionLabel: 'Send Email',
      href: contactConfig.supportEmail?.trim()
        ? `mailto:${contactConfig.supportEmail.trim()}`
        : null,
    },
    {
      key: 'phone',
      title: 'Phone Support',
      icon: 'call',
      value: contactConfig.supportPhone?.trim() || 'Not Configured',
      configured: Boolean(contactConfig.supportPhone?.trim()),
      actionLabel: 'Call Desk',
      href: contactConfig.supportPhone?.trim()
        ? `tel:${contactConfig.supportPhone.trim().replace(/\s+/g, '')}`
        : null,
    },
    {
      key: 'website',
      title: 'Support Website',
      icon: 'language',
      value: contactConfig.supportWebsite?.trim() || 'Not Configured',
      configured: Boolean(contactConfig.supportWebsite?.trim()),
      actionLabel: 'Open Portal Link',
      href: contactConfig.supportWebsite?.trim() || null,
    },
    {
      key: 'hours',
      title: 'Business Hours',
      icon: 'schedule',
      value: contactConfig.businessHours?.trim() || 'Not Configured',
      configured: Boolean(contactConfig.businessHours?.trim()),
      actionLabel: null,
      href: null,
    },
  ];

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateConfig(draft);
    setConfigOpen(false);
  };

  return (
    <section id="contact-support-section" className="hp-sup-section" aria-label="Contact support">
      <div className="hp-sup-section-head">
        <div>
          <h2>Contact Support Desk</h2>
          <p>Displays only verified administrator-configured hospital support channels.</p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="glass"
          icon="edit"
          onClick={() => setConfigOpen(true)}
        >
          {hasAnyConfig ? 'Update Contact Config' : 'Configure Contact Details'}
        </Button>
      </div>

      <div className="hp-sup-contact-grid">
        {cards.map((c) => (
          <GlassCard key={c.key} className="hp-sup-contact-card">
            <div className="hp-sup-contact-top">
              <span className="hp-sup-cat-icon" aria-hidden="true">
                <span className="material-symbols-outlined">{c.icon}</span>
              </span>
              <Badge tone={c.configured ? 'blue' : 'amber'}>
                {c.configured ? 'Configured' : 'Not Configured'}
              </Badge>
            </div>
            <h4>{c.title}</h4>
            <p className={c.configured ? '' : 'is-unconf'}>{c.value}</p>
            {c.configured && c.href ? (
              <a
                href={c.href}
                target={c.key === 'website' ? '_blank' : undefined}
                rel={c.key === 'website' ? 'noopener noreferrer' : undefined}
                className="hp-btn hp-btn-glass hp-btn-sm"
              >
                {c.actionLabel}
              </a>
            ) : (
              <Button
                type="button"
                size="sm"
                variant="glass"
                onClick={() => setConfigOpen(true)}
              >
                Admin Setup
              </Button>
            )}
          </GlassCard>
        ))}
      </div>

      <Modal
        isOpen={configOpen}
        onClose={() => setConfigOpen(false)}
        title="Configure Hospital Support Channels"
        icon="contact_support"
      >
        <form className="hp-sup-ticket-form" onSubmit={handleSave}>
          <FormInput
            id="supCfgEmail"
            type="email"
            label="Support Email Address"
            icon="mail"
            value={draft.supportEmail || ''}
            onChange={(e) => setDraft((p) => ({ ...p, supportEmail: e.target.value }))}
            placeholder="e.g. helpdesk@yourhospital.org"
          />
          <FormInput
            id="supCfgPhone"
            label="Support Phone Number"
            icon="call"
            value={draft.supportPhone || ''}
            onChange={(e) => setDraft((p) => ({ ...p, supportPhone: e.target.value }))}
            placeholder="e.g. +91 22 4000 1200"
          />
          <FormInput
            id="supCfgWeb"
            label="Help Center URL"
            icon="language"
            value={draft.supportWebsite || ''}
            onChange={(e) => setDraft((p) => ({ ...p, supportWebsite: e.target.value }))}
            placeholder="https://support.yourhospital.org"
          />
          <FormInput
            id="supCfgHours"
            label="Support Working Hours"
            icon="schedule"
            value={draft.businessHours || ''}
            onChange={(e) => setDraft((p) => ({ ...p, businessHours: e.target.value }))}
            placeholder="e.g. Mon – Sat, 08:00 AM – 08:00 PM IST"
          />
          <div className="hp-modal-actions">
            <Button type="button" variant="glass" onClick={() => setConfigOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" icon="save">
              Save Contact Details
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
};

export default ContactSupport;
