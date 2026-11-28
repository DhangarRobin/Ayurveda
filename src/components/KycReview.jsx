import { api } from '../api';
import { useLanguage } from '../context/LanguageContext';
import { Modal, StatusBadge, useRun } from './ui';

// Admin reviews KYC of a user or franchise. `item` needs id, name, aadhaar, mobile, kyc.
export default function KycReview({ item, onClose, onDone }) {
  const { t } = useLanguage();
  const [run, busy] = useRun();
  if (!item) return null;
  const k = item.kyc || { status: 'none' };
  const act = async (action) => {
    const r = await run(() => api.adminKycAction({ id: item.id, action }), action === 'approve' ? 'KYC approved' : 'KYC rejected');
    if (r) {
      onDone();
      onClose();
    }
  };
  const files = Object.entries(k.files || {}).filter(([, v]) => v);
  return (
    <Modal open onClose={onClose} title={`KYC: ${item.name} (${item.id})`}>
      <div className="mb-4"><StatusBadge status={k.status} /></div>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between"><dt className="text-slate-500">{t('Mobile')}</dt><dd className="font-semibold">{item.mobile}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">{t('Aadhaar')}</dt><dd className="font-semibold">{item.aadhaar}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">{t('PAN')}</dt><dd className="font-semibold">{k.pan || '-'}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">{t('Bank account')}</dt><dd className="font-semibold">{k.account ? `${k.account} (${k.ifsc})` : '-'}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">{t('UPI')}</dt><dd className="font-semibold">{k.upi || '-'}</dd></div>
        <div className="flex justify-between"><dt className="text-slate-500">{t('Documents')}</dt><dd className="text-right font-semibold">{files.length ? files.map(([a, b]) => `${t(a)}: ${b}`).join(', ') : '-'}</dd></div>
      </dl>
      {k.status === 'pending' && (
        <div className="mt-6 flex gap-2">
          <button className="btn-primary flex-1" disabled={busy} onClick={() => act('approve')}>{t('Approve')}</button>
          <button className="btn-danger flex-1" disabled={busy} onClick={() => act('reject')}>{t('Reject')}</button>
        </div>
      )}
    </Modal>
  );
}
