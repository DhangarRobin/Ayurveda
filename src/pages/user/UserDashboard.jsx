import { Link } from 'react-router-dom';
import { Crown, Network, TrendingUp, Users, Wallet } from 'lucide-react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { fmtDate, inr, kindLabel } from '../../utils/format';
import { Badge, ErrorBox, PageHeader, Spinner, StatCard, Table } from '../../components/ui';

const pctOf = (v, t) => (t > 0 ? Math.min(100, Math.round((v * 100) / t)) : 100);

function Bar({ label, value, target, text }) {
  const { t } = useLanguage();
  const p = pctOf(value, target);
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs font-semibold text-slate-600">
        <span>{t(label)}</span>
        <span>{text}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-gold-500" style={{ width: `${p}%` }} />
      </div>
    </div>
  );
}

export default function UserDashboard() {
  const { t } = useLanguage();
  const { data: d, loading, error } = useLoad(() => api.userDashboard());
  if (loading) return <Spinner />;
  if (error) return <ErrorBox text={error} />;

  return (
    <>
      <PageHeader title={`Hello, ${d.user.name.split(' ')[0]}`} subtitle={`Your ID ${d.user.id}. Member since ${fmtDate(d.user.joinedAt)}`}>
        <Link to="/user/wallet" className="btn-gold">{t('Withdraw money')}</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Crown} tone="gold" label="Your level" value={d.level.name} sub={`${d.level.percent}% commission`} />
        <StatCard icon={Wallet} tone="green" label="Wallet balance" value={inr(d.wallet.balance)} sub={`Total earned ${inr(d.wallet.total)}`} />
        <StatCard icon={Users} label="Team size" value={d.team} sub={`${d.direct} direct`} />
        <StatCard icon={TrendingUp} tone="violet" label="Team business" value={inr(d.business)} sub="Own and team purchases" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-bold text-navy-800">{t(d.next ? `Next level: ${d.next.name} (${d.next.percent}%)` : 'You are at the top level')}</h2>
          {d.next ? (
            <>
              <p className="mt-1 text-sm text-slate-500">{t('Team size or business, whichever completes first, upgrades your level right away.')}</p>
              <div className="mt-5 space-y-4">
                <Bar label="Team size" value={d.team} target={d.next.minTeam} text={`${d.team} / ${d.next.minTeam}`} />
                <Bar label="Business" value={d.business} target={d.next.minBusiness} text={`${inr(d.business)} / ${inr(d.next.minBusiness)}`} />
              </div>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-500">{t('Crown Diamond House is the highest level.')}</p>
          )}
        </section>

        <section className="card p-6">
          <h2 className="font-bold text-navy-800">{t('Earnings breakdown')}</h2>
          <dl className="mt-4 space-y-3 text-sm">
            {[['Direct commission', d.wallet.direct], ['Team difference', d.wallet.difference], ['Monthly bonus', d.wallet.bonus]].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-slate-100 pb-2">
                <dt className="text-slate-600">{t(k)}</dt>
                <dd className="font-bold text-navy-800">{inr(v)}</dd>
              </div>
            ))}
          </dl>
          <Link to="/user/team" className="btn-ghost btn-sm mt-4"><Network className="h-4 w-4" /> {t('View my team')}</Link>
        </section>
      </div>

      <section className="card mt-6">
        <h2 className="px-6 pt-5 font-bold text-navy-800">{t('Recent commissions')}</h2>
        <Table
          empty="No commission yet. It appears here after a franchise approves a sale."
          rows={d.recent}
          cols={[
            { label: 'Date', render: (r) => fmtDate(r.at) },
            { label: 'Type', render: (r) => <Badge tone={r.kind === 'direct' ? 'green' : r.kind === 'difference' ? 'blue' : 'amber'}>{kindLabel[r.kind]}</Badge> },
            { label: 'From', key: 'fromName' },
            { label: 'Rate', render: (r) => `${r.rate}%` },
            { label: 'Amount', right: true, render: (r) => <b>{inr(r.amount)}</b> },
          ]}
        />
      </section>
    </>
  );
}
