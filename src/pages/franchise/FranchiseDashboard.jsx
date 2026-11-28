import { Link } from 'react-router-dom';
import { Boxes, IndianRupee, Receipt, ShoppingCart, Wallet } from 'lucide-react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { fmtDate, inr } from '../../utils/format';
import { Badge, ErrorBox, PageHeader, Spinner, StatCard, Table } from '../../components/ui';

export default function FranchiseDashboard() {
  const { t } = useLanguage();
  const { data: d, loading, error } = useLoad(() => api.franchiseDashboard());
  if (loading) return <Spinner />;
  if (error) return <ErrorBox text={error} />;
  const low = d.stock <= Math.max(5, Math.round(d.tier.stock * 0.1));

  return (
    <>
      <PageHeader title={d.franchise.name} subtitle={`${d.tier.label}, ${d.franchise.area}. ID ${d.franchise.id}`}>
        <Link to="/franchise/sale" className="btn-gold"><ShoppingCart className="h-4 w-4" /> {t('New sale')}</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Boxes} tone={low ? 'rose' : 'navy'} label="Stock left" value={`${d.stock} packs`} sub={low ? 'Stock is low. Ask the company for more.' : `Starting stock ${d.tier.stock}`} />
        <StatCard icon={IndianRupee} tone="violet" label="Total sales" value={inr(d.salesAmount)} sub={`${d.salesCount} sales`} />
        <StatCard icon={Receipt} tone="gold" label="Your commission rate" value={`${d.tier.percent}%`} sub="Only on sales you make" />
        <StatCard icon={Wallet} tone="green" label="Wallet balance" value={inr(d.wallet.balance)} sub={`Total earned ${inr(d.wallet.total)}`} />
      </div>

      <div className="card mt-6 p-5 text-sm leading-relaxed text-slate-600">
      {t('Stock comes directly from the company. Franchise to franchise supply is not allowed. Only you can enter a sale for your stock, and commission is shared automatically.')}
      </div>

      <section className="card mt-6">
        <h2 className="px-6 pt-5 font-bold text-navy-800">{t('Recent sales')}</h2>
        <Table
          empty="No sales yet"
          rows={d.recent}
          cols={[
            { label: 'Date', render: (r) => fmtDate(r.at) },
            { label: 'Buyer', render: (r) => `${r.userName} (${r.userId})` },
            { label: 'Pack', render: (r) => `${r.productName} x ${r.qty}` },
            { label: 'Payment', render: (r) => <Badge>{r.payMode}</Badge> },
            { label: 'Amount', right: true, render: (r) => <b>{inr(r.amount)}</b> },
          ]}
        />
      </section>
    </>
  );
}
