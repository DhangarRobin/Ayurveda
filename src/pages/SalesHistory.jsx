import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoad } from '../hooks';
import { downloadCsv, fmtDateTime, inr } from '../utils/format';
import { Badge, ErrorBox, PageHeader, Spinner, Table } from '../components/ui';

export default function SalesHistory() {
  const { session } = useAuth();
  const { t } = useLanguage();
  const admin = session.role === 'admin';
  const { data, loading, error } = useLoad(() => api.sales());
  const [q, setQ] = useState('');

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (data || []).filter((r) => !s || [r.id, r.userId, r.userName, r.franchiseId, r.franchiseName].join(' ').toLowerCase().includes(s));
  }, [data, q]);

  if (loading) return <Spinner />;
  if (error) return <ErrorBox text={error} />;

  const cols = [
    { label: 'Sale', key: 'id' },
    { label: 'Date', render: (r) => fmtDateTime(r.at) },
    ...(admin ? [{ label: 'Franchise', render: (r) => `${r.franchiseName} (${r.franchiseId})` }] : []),
    { label: 'Buyer', render: (r) => `${r.userName} (${r.userId})` },
    { label: 'Pack', render: (r) => `${r.productName} x ${r.qty}` },
    { label: 'Payment', render: (r) => <Badge>{r.payMode}</Badge> },
    { label: 'Amount', right: true, render: (r) => <b>{inr(r.amount)}</b> },
  ];

  return (
    <>
      <PageHeader title={admin ? 'All sales' : 'Sales history'} subtitle={t(`${rows.length} sales, total ${inr(rows.reduce((a, r) => a + r.amount, 0))}`)}>
        <input className="input w-56" placeholder={t('Search sale, ID or name')} value={q} onChange={(e) => setQ(e.target.value)} />
        <button className="btn-ghost" onClick={() => downloadCsv('sales.csv', [['Sale', 'Date', 'Franchise', 'User', 'Pack', 'Qty', 'Payment', 'Amount'], ...rows.map((r) => [r.id, new Date(r.at).toLocaleString(), r.franchiseId, r.userId, r.productName, r.qty, r.payMode, r.amount])])}>
          <Download className="h-4 w-4" /> {t('CSV')}
        </button>
      </PageHeader>
      <div className="card"><Table cols={cols} rows={rows} empty="No sales found" /></div>
    </>
  );
}
