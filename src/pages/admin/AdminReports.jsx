import { useState } from 'react';
import { Download, Gift } from 'lucide-react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { currentMonth, downloadCsv, inr } from '../../utils/format';
import { Badge, ErrorBox, PageHeader, Spinner, StatCard, Table, useRun } from '../../components/ui';

export default function AdminReports() {
  const { t } = useLanguage();
  const [month, setMonth] = useState(currentMonth());
  const { data: r, loading, error, reload } = useLoad(() => api.adminReport({ month }), [month]);
  const [run, busy] = useRun();

  const bonus = async () => {
    const out = await run(() => api.adminRunBonus({ month }));
    if (out && out !== true) {
      alert(t(`Bonus given to ${out.count} users, total ${inr(out.total)}`));
      reload();
    }
  };
  const csv = () =>
    downloadCsv(`report-${month}.csv`, [
      ['ID', 'Name', 'Type', 'Direct', 'Difference', 'Bonus', 'Franchise', 'Total'],
      ...r.rows.map((x) => [x.id, x.name, x.type, x.direct, x.difference, x.bonus, x.franchise, x.total]),
    ]);

  return (
    <>
      <PageHeader title="Monthly report" subtitle="Sales, commission and withdrawals for the month in one view">
        <input type="month" className="input w-44" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
        <button className="btn-primary" onClick={csv} disabled={!r}><Download className="h-4 w-4" /> {t('Download report')}</button>
      </PageHeader>

      {loading && <Spinner />}
      {error && <ErrorBox text={error} />}
      {r && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Sales" value={inr(r.totals.salesAmount)} sub={`${r.totals.sales} sales`} />
            <StatCard tone="green" label="Commission" value={inr(r.totals.commission)} />
            <StatCard tone="gold" label="Paid to bank / UPI" value={inr(r.totals.paidNet)} sub={`${r.totals.withdrawals} withdrawals`} />
            <StatCard tone="rose" label="TDS deducted" value={inr(r.totals.tds)} />
          </div>

          <div className="card mt-6 flex flex-wrap items-center gap-4 p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600"><Gift className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-bold text-navy-800">{t('Monthly target bonus')}</p>
              <p className="text-sm text-slate-500">{t('Users whose team business reaches the target get the extra bonus %. Set the target in Commission Settings.')}</p>
            </div>
            {!r.bonusOn ? <Badge tone="red">{t('Bonus is OFF')}</Badge> : r.bonusRun ? <Badge tone="green">{t(`Already given for ${month}`)}</Badge> : (
              <button className="btn-gold" disabled={busy} onClick={bonus}>{t('Give bonus for')} {month}</button>
            )}
          </div>

          <section className="card mt-6">
            <h2 className="px-6 pt-5 font-bold text-navy-800">{t('Earnings by wallet')}</h2>
            <Table
              empty="No commission in this month"
              rows={r.rows}
              cols={[
                { label: 'ID', render: (x) => <b>{x.id}</b> },
                { label: 'Name', key: 'name' },
                { label: 'Type', render: (x) => <Badge tone={x.type === 'Franchise' ? 'blue' : 'slate'}>{x.type}</Badge> },
                { label: 'Direct', render: (x) => inr(x.direct) },
                { label: 'Difference', render: (x) => inr(x.difference) },
                { label: 'Bonus', render: (x) => inr(x.bonus) },
                { label: 'Franchise', render: (x) => inr(x.franchise) },
                { label: 'Total', right: true, render: (x) => <b>{inr(x.total)}</b> },
              ]}
            />
          </section>
        </>
      )}
    </>
  );
}
