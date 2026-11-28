import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowDownToLine, Clock, Wallet as WalletIcon } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoad } from '../hooks';
import { fmtDate, fmtDateTime, inr, kindLabel, payout } from '../utils/format';
import { Badge, ErrorBox, Field, PageHeader, Spinner, StatCard, StatusBadge, Table, useRun } from '../components/ui';

export default function Wallet() {
  const { session } = useAuth();
  const { t } = useLanguage();
  const isFranchise = session.role === 'franchise';
  const { data: w, loading, error, reload } = useLoad(() => api.wallet());
  const [amount, setAmount] = useState('');
  const [tab, setTab] = useState('commission');
  const [run, busy] = useRun();

  if (loading) return <Spinner />;
  if (error) return <ErrorBox text={error} />;

  const rules = { minWithdrawal: w.rules.min, tdsPercent: w.rules.tds, gatewayCharge: w.rules.charge };
  const p = payout(rules, amount);
  const kycOk = w.kycStatus === 'approved';
  const valid = kycOk && Number(amount) >= w.rules.min && Number(amount) <= w.balance && p.net > 0;

  const withdraw = async (e) => {
    e.preventDefault();
    const r = await run(() => api.withdraw({ amount: Number(amount) }), w.rules.auto ? 'Withdrawal sent to your account' : 'Withdrawal request sent. Admin will approve it soon.');
    if (r) {
      setAmount('');
      reload();
    }
  };

  return (
    <>
      <PageHeader title="My Wallet" subtitle="Total earning, direct, difference, bonus, balance and full history." />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={WalletIcon} tone="green" label="Balance" value={inr(w.balance)} sub={w.pending ? `${inr(w.pending)} waiting for approval` : 'Ready to withdraw'} />
        <StatCard label="Total earning" value={inr(w.total)} sub={`Withdrawn ${inr(w.withdrawn)}`} />
        {isFranchise ? (
          <StatCard tone="gold" label="Franchise commission" value={inr(w.franchise)} sub="From your own sales" />
        ) : (
          <>
            <StatCard tone="gold" label="Direct" value={inr(w.direct)} sub="Own purchases" />
            <StatCard tone="violet" label="Difference + bonus" value={inr(w.difference + w.bonus)} sub={`Difference ${inr(w.difference)}, bonus ${inr(w.bonus)}`} />
          </>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <form onSubmit={withdraw} className="card h-fit p-6">
          <h2 className="flex items-center gap-2 font-bold text-navy-800"><ArrowDownToLine className="h-4 w-4" /> {t('Withdraw')}</h2>
          {!kycOk && (
            <div className="mt-4 flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{t('Complete KYC before you withdraw.')} <Link className="font-bold underline" to={`/${session.role}/kyc`}>{t('Open KYC')}</Link> ({t(w.kycStatus === 'pending' ? 'waiting for admin approval' : 'not approved yet')})</span>
            </div>
          )}
          <div className="mt-4">
            <Field label="Amount" hint={`Minimum ${inr(w.rules.min)}. Withdrawing reduces your balance right away.`}>
              <input className="input" type="number" min={w.rules.min} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="2000" />
            </Field>
          </div>
          <dl className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
            <div className="flex justify-between"><dt className="text-slate-600">Withdrawal amount</dt><dd>{inr(amount)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-600">{t('TDS')} ({w.rules.tds}%)</dt><dd className="text-red-600">- {inr(p.tds)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-600">Gateway charge</dt><dd className="text-red-600">- {inr(p.charge)}</dd></div>
            <div className="flex justify-between border-t border-slate-200 pt-2 font-extrabold text-navy-800"><dt>You will receive</dt><dd>{inr(Math.max(p.net, 0))}</dd></div>
          </dl>
          <button className="btn-primary mt-4 w-full" disabled={!valid || busy}>{busy ? t('Sending...') : t('Withdraw now')}</button>
          <p className="mt-3 flex gap-2 text-xs text-slate-500"><Clock className="h-3.5 w-3.5 shrink-0" /> {t('If a payment fails, the money comes back to your wallet within 1 hour.')}</p>
        </form>

        <section className="card">
          <div className="flex gap-1 border-b border-slate-200 px-4 pt-3">
            {[['commission', 'Commission history'], ['withdrawals', 'Withdrawals']].map(([k, l]) => (
              <button key={k} onClick={() => setTab(k)} className={`rounded-t-lg px-4 py-2 text-sm font-semibold ${tab === k ? 'border-b-2 border-navy-800 text-navy-800' : 'text-slate-500'}`}>{t(l)}</button>
            ))}
          </div>
          {tab === 'commission' ? (
            <Table
              empty="No commission yet"
              rows={w.commissions}
              cols={[
                { label: 'Date', render: (r) => fmtDate(r.at) },
                { label: 'Type', render: (r) => <Badge tone={r.kind === 'direct' ? 'green' : r.kind === 'difference' ? 'blue' : 'amber'}>{kindLabel[r.kind]}</Badge> },
                { label: 'From', key: 'fromName' },
                { label: 'Rate', render: (r) => `${r.rate}%` },
                { label: 'Amount', right: true, render: (r) => <b>{inr(r.amount)}</b> },
              ]}
            />
          ) : (
            <Table
              empty="No withdrawals yet"
              rows={w.withdrawals}
              cols={[
                { label: 'Date', render: (r) => fmtDateTime(r.at) },
                { label: 'Amount', render: (r) => inr(r.amount) },
                { label: 'TDS + charge', render: (r) => inr(r.tds + r.charge) },
                { label: 'Received', render: (r) => <b>{inr(r.net)}</b> },
                { label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
              ]}
            />
          )}
        </section>
      </div>
    </>
  );
}
