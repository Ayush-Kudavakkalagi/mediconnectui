/* eslint-disable react/prop-types */
import { useMemo } from 'react';
import { Badge, GlassCard } from '../../../shared/components/ui-elements';
import { formatCurrency, formatDate } from '../../../shared/utils/formatters';
import { computeFinancialAnalytics } from '../../../shared/services/hospitalReportCalculationService';
import { GlassAreaChart, GlassDoughnutChart } from './ReportCharts';
import ReportTable from './ReportTable';
import ReportEmptyState from './ReportEmptyState';

const FinancialAnalytics = ({ scoped }) => {
  const fin = useMemo(
    () => computeFinancialAnalytics(scoped.transactions),
    [scoped.transactions]
  );

  if (!fin.available) {
    return (
      <section className="hp-rep-domain-section" aria-label="Financial analytics">
        <div className="hp-rep-section-banner">
          <div>
            <h2>
              <span className="material-symbols-outlined">account_balance_wallet</span>
              Financial Analytics
            </h2>
            <p>Verified billing ledger, payment statuses, and transaction audit.</p>
          </div>
          <Badge tone="amber" icon="link_off">
            Ledger Integration Pending
          </Badge>
        </div>

        <GlassCard className="hp-rep-fin-unavailable">
          <ReportEmptyState variant="no-financial" compact />

          <div className="hp-rep-fin-schema-note">
            <strong>Prepared Metrics Ready Upon Payment API Connection:</strong>
            <div className="hp-rep-fin-chips">
              <span>Total Revenue</span>
              <span>Payments Received</span>
              <span>Pending Payments</span>
              <span>Refunded Amount</span>
              <span>Average Transaction Value</span>
              <span>Monthly Revenue Comparison</span>
              <span>Payment Method Breakdown</span>
              <span>Transaction ID Ledger</span>
            </div>
          </div>
        </GlassCard>
      </section>
    );
  }

  const txColumns = [
    { key: 'id', label: 'Transaction ID' },
    { key: 'patientName', label: 'Patient Reference' },
    {
      key: 'paymentDate',
      label: 'Payment Date',
      render: (r) => formatDate(r.paymentDate || r.date),
    },
    { key: 'method', label: 'Payment Method' },
    {
      key: 'amount',
      label: 'Amount',
      render: (r) => formatCurrency(r.amount),
    },
    {
      key: 'status',
      label: 'Payment Status',
      render: (r) => (
        <Badge tone={r.status === 'Paid' ? 'green' : r.status === 'Pending' ? 'amber' : 'red'}>
          {r.status}
        </Badge>
      ),
    },
  ];

  return (
    <section className="hp-rep-domain-section" aria-label="Financial analytics">
      <div className="hp-rep-section-banner">
        <div>
          <h2>
            <span className="material-symbols-outlined">account_balance_wallet</span>
            Financial Analytics
          </h2>
          <p>Computed exclusively from verified hospital payment transactions.</p>
        </div>
      </div>

      <div className="hp-rep-mini-grid is-5">
        <div className="hp-rep-mini-card">
          <span>Total Revenue</span>
          <strong>{formatCurrency(fin.totalRevenue)}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Payments Received</span>
          <strong>{fin.paymentsReceived}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Pending Payments</span>
          <strong>{fin.pendingPayments}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Refunded Amount</span>
          <strong>{formatCurrency(fin.refundedAmount)}</strong>
        </div>
        <div className="hp-rep-mini-card">
          <span>Avg Transaction</span>
          <strong>{formatCurrency(fin.avgTransactionValue)}</strong>
        </div>
      </div>

      <div className="hp-rep-charts-2col">
        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Revenue Trend</h3>
            </div>
          </div>
          <GlassAreaChart data={fin.trendSeries} unitLabel="INR" />
        </GlassCard>

        <GlassCard className="hp-rep-chart-card">
          <div className="hp-rep-chart-head">
            <div>
              <h3>Payment Status Distribution</h3>
            </div>
          </div>
          <GlassDoughnutChart data={fin.statusDistribution} centerLabel="Txns" />
        </GlassCard>
      </div>

      <GlassCard className="hp-rep-chart-card">
        <ReportTable
          columns={txColumns}
          rows={fin.transactions}
          defaultSortKey="paymentDate"
          searchPlaceholder="Search transaction ID, patient reference..."
        />
      </GlassCard>
    </section>
  );
};

export default FinancialAnalytics;
