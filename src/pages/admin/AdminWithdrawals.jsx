import { useState } from 'react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { fmtDateTime, inr } from '../../utils/format';
import { ErrorBox, PageHeader, Spinner, StatusBadge, Table, Toggle, useRun } from '../../components/ui';

export default function AdminWithdrawals() {
  const { t } = useLanguage();
  const { data, loading, error, reload } = useLoad(() => api.adminWithdrawals());
  const cfg = useLoad(() => api.settings());
  const [filter, setFilter] = useState('all');
  const [run] = useRun();

  if (loading || cfg.loading) return <Spinner />;
  if (error || cfg.error) return <ErrorBox text={error || cfg.error} />;
  const auto = cfg.data.settings.autoWithdrawal;
  const rows = data.filter((w) => filter === 'all' || w.status === filter);

  const act = async (w, action) => {
    const msg = action === 'approve' ? 'Withdrawal approved and paid' : 'Marked as failed. Amount returned to the wallet.';
    if (await run(() => api.adminWithdrawalAction({ id: w.id, action }), msg)) reload();
  };
  const toggle = async (v) => {
    if (await run(() => api.setWithdrawalMode({ auto: v }), v ? 'Auto withdrawal ON' : 'Manual approval ON')) cfg.reload();
  };

  return (
    <>
      <PageHeader title="Withdrawals" subtitle="Auto mode pays instantly through the gateway. Manual mode waits for your approval.">
        <select className="input w-40" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {['all', 'pending', 'paid', 'failed'].map((s) => <option key={s} value={s}>{t(s === 'all' ? 'All statuses' : s[0].toUpperCase() + s.slice(1))}</option>)}
        </select>
      </PageHeader>
      <div className="card mb-6 p-5"><Toggle checked={auto} onChange={toggle} label={auto ? 'Auto withdrawal is ON' : 'Manual withdrawal: approve each request'} /></div>
      <div className="card">
        <Table
          empty="No withdrawals"
          rows={rows}
          cols={[
            { label: 'Request', key: 'id' },
            { label: 'Date', render: (w) => fmtDateTime(w.at) },
            { label: 'Account', render: (w) => `${w.ownerName} (${w.ownerId})` },
            { label: 'Amount', render: (w) => inr(w.amount) },
            { label: 'TDS', render: (w) => inr(w.tds) },
            { label: 'Fee', render: (w) => inr(w.charge) },
            { label: 'Net pay', render: (w) => <b>{inr(w.net)}</b> },
            { label: 'Mode', key: 'mode' },
            { label: 'Status', render: (w) => <StatusBadge status={w.status} /> },
            { label: 'Actions', render: (w) => (
              <div className="flex gap-2">
                {w.status === 'pending' && <button className="btn-primary btn-sm" onClick={() => act(w, 'approve')}>{t('Approve')}</button>}
                {w.status !== 'failed' && <button className="btn-ghost btn-sm text-red-600" onClick={() => act(w, 'fail')}>{t('Mark failed')}</button>}
              </div>
            ) },
          ]}
        />
      </div>
    </>
  );
}
