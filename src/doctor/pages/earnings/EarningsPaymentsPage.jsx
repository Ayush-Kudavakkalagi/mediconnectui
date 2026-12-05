import { useDoctor } from '../../hooks/useDoctor';
import { formatCurrency } from '../../../shared/utils/formatters';
import DoctorModulePlaceholder from '../../components/ui/DoctorModulePlaceholder';

const EarningsPaymentsPage = () => {
  const { activeDoctor } = useDoctor();
  const fee = activeDoctor?.consultationInfo?.consultationFee || activeDoctor?.employmentInfo?.consultationFee || 0;

  return (
    <DoctorModulePlaceholder
      title="Earnings & Payments"
      sectionGroup="PERSONAL & PROFESSIONAL"
      subtitle="Review consultation fee structure, payout ledger status, and settlement statements."
      icon="payments"
      summary="Financial transparency workspace connected to configured consultation fees; payout history activates once hospital billing APIs are integrated."
      liveContextLabel={`Configured consultation fee: ${formatCurrency(fee)} · Follow-up fee: ${formatCurrency(activeDoctor?.consultationInfo?.followUpFee || 0)}.`}
      plannedCapabilities={[
        { icon: 'receipt_long', title: 'Settlement Statements', description: 'Inspect monthly itemized consultation payouts once billing endpoints are connected.' },
        { icon: 'account_balance', title: 'Fee Schedule Reference', description: 'Displays standard OPD, follow-up, and tele-consultation fee rates accurately.' },
        { icon: 'download', title: 'Tax & Statement Export', description: 'Download formatted payout summaries for accounting and tax reconciliation.' },
      ]}
    />
  );
};

export default EarningsPaymentsPage;
