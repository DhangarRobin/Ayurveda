import { Link } from 'react-router-dom';
import { ArrowDownToLine, Building2, IndianRupee, ShieldCheck, Users, Wallet } from 'lucide-react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { fmtDateTime, inr } from '../../utils/format';
import { Badge, ErrorBox, PageHeader, Spinner, StatCard, Table } from '../../components/ui';

export default function AdminDashboard() {
  const { t } = useLanguage();
  const { data: d, loading, error } = useLoad(() => api.adminDashboard());
  if (loading) return <Spinner />;
  if (error) return <ErrorBox text={error} />;
  return (
    <>
      <PageHeader title="Admin dashboard" subtitle="Everything at a glance">
        <Link to="/admin/reports" className="btn-gold">{t('Monthly report')}</Link>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Users" value={d.users} sub="Registered IDs" />
        <StatCard icon={Building2} tone="violet" label="Franchises" value={d.franchises} />
        <StatCard icon={IndianRupee} tone="gold" label="Total sales" value={inr(d.salesAmount)} sub={`${d.salesCount} sales`} />
        <StatCard icon={Wallet} tone="green" label="Commission given" value={inr(d.commission)} sub="Across all wallets" />
        <StatCard icon={ArrowDownToLine} tone="rose" label="Pending withdrawals" value={d.pendingWithdrawals} sub={d.autoWithdrawal ? 'Auto withdrawal is ON' : 'Manual approval is ON'} />
        <StatCard icon={ShieldCheck} tone="gold" label="KYC to review" value={d.pendingKyc} />
        <StatCard label="Paid out (after TDS)" value={inr(d.paidOut)} />
        <StatCard label="TDS deducted" value={inr(d.tds)} />
      </div>
      <section className="card mt-6">
        <h2 className="px-6 pt-5 font-bold text-navy-800">{t('Latest sales')}</h2>
        <Table
          empty="No sales yet"
          rows={d.recent}
          cols={[
            { label: 'Date', render: (r) => fmtDateTime(r.at) },
            { label: 'Franchise', render: (r) => r.franchiseName },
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
