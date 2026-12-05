import { useState } from 'react';
import { useHospital } from '../../shared/hooks/useHospital';
import { InfoCard } from '../../shared/components/cards';
import { Badge, Button, GlassCard } from '../../shared/components/ui-elements';
import {
  FormInput,
  FormSelect,
  FormTextarea,
} from '../../shared/components/formelements';
import { DataTable } from '../../shared/components/tables';
import { formatDate } from '../../shared/utils/formatters';
import './support.css';

const faqs = [
  {
    q: 'How do I post an urgent doctor shift vacancy?',
    a: 'Open Vacancies from the left sidebar, click "Post New Vacancy", enter specialization, shift timing, and compensation, then click Publish.',
  },
  {
    q: 'How can I review or shortlist doctor applications?',
    a: 'On any published vacancy card, click the "Applicants" button to inspect doctor credentials and shortlist or reject candidates.',
  },
  {
    q: 'How do I update available ward beds on the dashboard?',
    a: 'Click "Manage Beds" in the Dashboard Quick Actions panel to adjust ward availability in real time.',
  },
  {
    q: 'Can I export hospital operational reports?',
    a: 'Yes. Visit the Reports page to filter summaries by date and download any report directly in CSV format.',
  },
];

const Support = () => {
  const { tickets, addSupportTicket } = useHospital();

  const [openFaq, setOpenFaq] = useState(0);
  const [formValues, setFormValues] = useState({
    subject: '',
    category: 'Technical Support',
    message: '',
  });
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!formValues.subject.trim()) errs.subject = 'Subject is required';
    if (!formValues.message.trim()) errs.message = 'Description is required';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    addSupportTicket(formValues);
    setFormValues({ subject: '', category: 'Technical Support', message: '' });
    setErrors({});
  };

  const columns = [
    { key: 'id', label: 'Ticket ID', sortable: true },
    { key: 'subject', label: 'Subject', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    {
      key: 'date',
      label: 'Submitted',
      sortable: true,
      render: (row) => formatDate(row.date),
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => (
        <Badge
          tone={
            row.status === 'Resolved'
              ? 'green'
              : row.status === 'In Progress'
              ? 'amber'
              : 'blue'
          }
        >
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <>
      <div className="hp-page-header">
        <div>
          <h1 className="hp-page-title">Help &amp; Support</h1>
          <p className="hp-page-subtitle">
            Browse quick answers, contact MediConnect support, and track support tickets.
          </p>
        </div>
      </div>

      <div className="hp-support-grid">
        {/* FAQ Section */}
        <InfoCard title="Frequently Asked Questions" icon="quiz">
          <div className="hp-faq-list">
            {faqs.map((item, idx) => (
              <div className="hp-faq-item" key={item.q}>
                <button
                  type="button"
                  className="hp-faq-trigger"
                  onClick={() => setOpenFaq((prev) => (prev === idx ? -1 : idx))}
                >
                  <span>{item.q}</span>
                  <span className="material-symbols-outlined">
                    {openFaq === idx ? 'expand_less' : 'expand_more'}
                  </span>
                </button>
                {openFaq === idx && (
                  <div className="hp-faq-answer">{item.a}</div>
                )}
              </div>
            ))}
          </div>
        </InfoCard>

        {/* Submit Support Request */}
        <InfoCard title="Contact Support" icon="support_agent">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <FormInput
              id="supSubject"
              label="Subject *"
              icon="title"
              placeholder="Briefly describe your issue or request"
              value={formValues.subject}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, subject: e.target.value }))
              }
              error={errors.subject}
            />
            <FormSelect
              id="supCategory"
              label="Category"
              options={[
                'Technical Support',
                'Vacancy & Staffing',
                'Doctor Credentials',
                'Notifications',
                'Account & Billing',
              ]}
              value={formValues.category}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, category: e.target.value }))
              }
            />
            <FormTextarea
              id="supMessage"
              label="Message *"
              placeholder="Share details so our support team can assist quickly..."
              value={formValues.message}
              onChange={(e) =>
                setFormValues((p) => ({ ...p, message: e.target.value }))
              }
              error={errors.message}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
              <span style={{ fontSize: '0.8rem', color: '#5b78a0' }}>
                Direct Desk: +91 98765 43210 · info@mediconnect.com
              </span>
              <Button type="submit" icon="send">
                Submit Request
              </Button>
            </div>
          </form>
        </InfoCard>
      </div>

      <GlassCard style={{ padding: '1.25rem' }}>
        <h2 className="hp-info-card-title" style={{ marginBottom: '0.9rem' }}>
          <span className="material-symbols-outlined">history</span>
          <span>Support Ticket History</span>
        </h2>
        <DataTable columns={columns} data={tickets} />
      </GlassCard>
    </>
  );
};

export default Support;
