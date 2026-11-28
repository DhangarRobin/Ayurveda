import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Banknote, CheckCircle2, Search, Smartphone } from 'lucide-react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { inr, kindLabel } from '../../utils/format';
import { ErrorBox, Field, PageHeader, Spinner, Table, useRun } from '../../components/ui';

function Step({ n, title, done, children }) {
  const { t } = useLanguage();
  return (
    <section className="card p-6">
      <div className="flex items-center gap-3">
        <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-extrabold ${done ? 'bg-emerald-500 text-white' : 'bg-gold-400 text-navy-900'}`}>
          {done ? <CheckCircle2 className="h-4 w-4" /> : n}
        </span>
        <h2 className="font-bold text-navy-800">{t(title)}</h2>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function NewSale() {
  const { t } = useLanguage();
  const { data: info, loading, error, reload } = useLoad(async () => {
    const [pub, dash] = await Promise.all([api.publicInfo(), api.franchiseDashboard()]);
    return { products: pub.products, stock: dash.stock, tier: dash.tier };
  });
  const [userId, setUserId] = useState('');
  const [buyer, setBuyer] = useState(null);
  const [productId, setProductId] = useState('');
  const [qty, setQty] = useState(1);
  const [payMode, setPayMode] = useState('');
  const [result, setResult] = useState(null);
  const [run, busy] = useRun();

  if (loading) return <Spinner />;
  if (error) return <ErrorBox text={error} />;

  const product = info.products.find((p) => p.id === productId);
  const amount = product ? product.price * (Number(qty) || 0) : 0;
  const ready = buyer && product && Number(qty) >= 1 && payMode;

  const lookup = async (e) => {
    e.preventDefault();
    setBuyer(null);
    const r = await run(() => api.lookupUser({ userId }));
    if (r) setBuyer(r);
  };
  const approve = async () => {
    const r = await run(() => api.franchiseSale({ userId: buyer.id, productId, qty: Number(qty), payMode }));
    if (r) {
      setResult(r);
      reload();
    }
  };
  const reset = () => {
    setResult(null); setBuyer(null); setUserId(''); setProductId(''); setQty(1); setPayMode('');
  };

  if (result) {
    return (
      <>
        <PageHeader title="Sale approved" subtitle={`${result.sale.id}: ${result.sale.productName} x ${result.sale.qty} for ${inr(result.sale.amount)} (${result.sale.payMode})`}>
          <button onClick={reset} className="btn-gold">{t('Make another sale')}</button>
          <Link to="/franchise/sales" className="btn-ghost">{t('Sales history')}</Link>
        </PageHeader>
        <div className="card">
          <div className="flex items-center gap-2 px-6 pt-5 font-bold text-emerald-700"><CheckCircle2 className="h-5 w-5" /> {t('Commission sent to every wallet')}</div>
          <Table
            rows={result.commissions}
            cols={[
              { label: 'Wallet of', render: (r) => `${r.toName} (${r.toId})` },
              { label: 'Type', render: (r) => t(kindLabel[r.kind]) },
              { label: 'Rate', render: (r) => `${r.rate}%` },
              { label: 'Amount', right: true, render: (r) => <b>{inr(r.amount)}</b> },
            ]}
          />
        </div>
        <p className="mt-4 text-sm text-slate-500">{t(`Stock left: ${result.stock} packs`)}</p>
      </>
    );
  }

  return (
    <>
      <PageHeader title="New sale" subtitle={`Stock available: ${info.stock} packs`} />
      <div className="mx-auto max-w-2xl space-y-4">
        <Step n={1} title="Franchise login" done>
          <p className="text-sm text-slate-600">{t('You are logged in as a franchise partner.')}</p>
        </Step>

        <Step n={2} title="Enter the buyer's User ID" done={!!buyer}>
          <form onSubmit={lookup} className="flex gap-2">
            <input className="input" placeholder="Example U1001" value={userId} onChange={(e) => { setUserId(e.target.value); setBuyer(null); }} required />
            <button className="btn-primary shrink-0" disabled={busy}><Search className="h-4 w-4" /> {t('Find')}</button>
          </form>
          {buyer && (
            <p className="mt-3 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
              <b>{buyer.name}</b> ({buyer.id}), {buyer.level} at {buyer.percent}%
            </p>
          )}
        </Step>

        <Step n={3} title="Select the combo pack" done={!!product}>
          <div className="grid gap-3 sm:grid-cols-3">
            {info.products.map((p) => (
              <button key={p.id} onClick={() => setProductId(p.id)} className={`rounded-xl border p-4 text-left transition ${productId === p.id ? 'border-navy-800 bg-navy-50 ring-2 ring-navy-800/20' : 'border-slate-200 hover:border-slate-300'}`}>
                <p className="text-sm font-bold text-navy-800">{t(p.name)}</p>
                <p className="mt-1 text-lg font-extrabold text-navy-900">{inr(p.price)}</p>
              </button>
            ))}
          </div>
          <div className="mt-4 max-w-[10rem]">
            <Field label="Quantity">
              <input className="input" type="number" min={1} max={info.stock} value={qty} onChange={(e) => setQty(e.target.value)} />
            </Field>
          </div>
        </Step>

        <Step n={4} title="Payment" done={!!payMode}>
          <div className="grid grid-cols-2 gap-3">
            {[['Cash', Banknote], ['UPI', Smartphone]].map(([m, Icon]) => (
              <button key={m} onClick={() => setPayMode(m)} className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-bold transition ${payMode === m ? 'border-navy-800 bg-navy-50 ring-2 ring-navy-800/20' : 'border-slate-200 hover:border-slate-300'}`}>
                <Icon className="h-5 w-5" /> {m}
              </button>
            ))}
          </div>
        </Step>

        <Step n={5} title="Approve">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between"><dt className="text-slate-600">Sale amount</dt><dd className="font-bold text-navy-800">{inr(amount)}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-600">Your commission ({info.tier.percent}%)</dt><dd className="font-bold text-emerald-700">{inr((amount * info.tier.percent) / 100)}</dd></div>
          </dl>
          <button className="btn-gold mt-4 w-full" disabled={!ready || busy} onClick={approve}>{busy ? t('Approving...') : t('Approve sale')}</button>
          <p className="mt-2 text-xs text-slate-500">{t('After approval commission is shared automatically and cannot be undone here.')}</p>
        </Step>
      </div>
    </>
  );
}
