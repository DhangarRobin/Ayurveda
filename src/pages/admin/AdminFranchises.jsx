import { useState } from 'react';
import { Plus } from 'lucide-react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { inr } from '../../utils/format';
import { Badge, ErrorBox, Field, Modal, PageHeader, Spinner, StatusBadge, Table, useRun } from '../../components/ui';
import KycReview from '../../components/KycReview';

const EMPTY = { name: '', type: 'area', area: '', mobile: '', aadhaar: '', password: '' };

export default function AdminFranchises() {
  const { t } = useLanguage();
  const { data, loading, error, reload } = useLoad(() => api.adminFranchises());
  const cfg = useLoad(() => api.settings());
  const [add, setAdd] = useState(false);
  const [f, setF] = useState(EMPTY);
  const [stock, setStock] = useState(null);
  const [qty, setQty] = useState(50);
  const [review, setReview] = useState(null);
  const [run, busy] = useRun();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (loading || cfg.loading) return <Spinner />;
  if (error || cfg.error) return <ErrorBox text={error || cfg.error} />;
  const tiers = cfg.data.settings.tiers;

  const create = async (e) => {
    e.preventDefault();
    const r = await run(() => api.adminAddFranchise(f));
    if (r?.id) {
      setAdd(false);
      setF(EMPTY);
      reload();
      alert(t(`Franchise created. Login ID: ${r.id}`));
    }
  };
  const supply = async (e) => {
    e.preventDefault();
    if (await run(() => api.adminSupplyStock({ id: stock.id, qty: Number(qty) }), `${qty} packs supplied to ${stock.name}`)) {
      setStock(null);
      reload();
    }
  };
  const block = async (x) => {
    if (await run(() => api.adminBlockFranchise({ id: x.id, blocked: !x.blocked }), x.blocked ? 'Franchise unblocked' : 'Franchise blocked')) reload();
  };

  return (
    <>
      <PageHeader title="Franchises" subtitle="State, District and Area partners. Stock always goes from company to franchise.">
        <button className="btn-gold" onClick={() => setAdd(true)}><Plus className="h-4 w-4" /> {t('Add franchise')}</button>
      </PageHeader>
      <div className="card">
        <Table
          empty="No franchises yet"
          rows={data}
          cols={[
            { label: 'ID', render: (x) => <b>{x.id}</b> },
            { label: 'Name', render: (x) => <span>{x.name}<span className="block text-xs text-slate-400">{x.area}</span></span> },
            { label: 'Type', render: (x) => <Badge tone="blue">{x.tier?.label.split(' ')[0]} ({x.tier?.percent}%)</Badge> },
            { label: 'Stock', render: (x) => <b>{x.stock}</b> },
            { label: 'Sales', render: (x) => inr(x.salesAmount) },
            { label: 'Wallet', render: (x) => inr(x.balance) },
            { label: 'KYC', render: (x) => <button onClick={() => setReview(x)}><StatusBadge status={x.kyc?.status || 'none'} /></button> },
            { label: 'Actions', render: (x) => (
              <div className="flex gap-2">
                <button className="btn-ghost btn-sm" onClick={() => setStock(x)}>{t('Supply stock')}</button>
                <button onClick={() => block(x)} className={`btn btn-sm ${x.blocked ? 'bg-emerald-600 text-white' : 'border border-red-200 text-red-600 hover:bg-red-50'}`}>{t(x.blocked ? 'Unblock' : 'Block')}</button>
              </div>
            ) },
          ]}
        />
      </div>

      <Modal open={add} onClose={() => setAdd(false)} title="Add franchise partner">
        <form onSubmit={create} className="space-y-4">
          <Field label="Franchise name"><input className="input" value={f.name} onChange={set('name')} required /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Type" hint="Starting stock is given automatically">
              <select className="input" value={f.type} onChange={set('type')}>
                {tiers.map((tier) => <option key={tier.type} value={tier.type}>{t(tier.label)} ({tier.stock} {t('packs')})</option>)}
              </select>
            </Field>
            <Field label="State / district / area"><input className="input" value={f.area} onChange={set('area')} /></Field>
            <Field label="Mobile"><input className="input" inputMode="numeric" maxLength={10} value={f.mobile} onChange={set('mobile')} required /></Field>
            <Field label="Aadhaar"><input className="input" inputMode="numeric" maxLength={12} value={f.aadhaar} onChange={set('aadhaar')} required /></Field>
          </div>
          <Field label="Login password"><input className="input" type="password" value={f.password} onChange={set('password')} required /></Field>
          <button className="btn-primary w-full" disabled={busy}>{t('Create franchise')}</button>
        </form>
      </Modal>

      <Modal open={!!stock} onClose={() => setStock(null)} title={`Supply stock to ${stock?.name}`}>
        <form onSubmit={supply} className="space-y-4">
          <p className="text-sm text-slate-600">{t('Current stock:')} <b>{stock?.stock}</b> {t('packs')}. {t('Stock comes from the company only.')}</p>
          <Field label="Combo packs to add"><input className="input" type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} /></Field>
          <button className="btn-primary w-full" disabled={busy}>{t('Add stock')}</button>
        </form>
      </Modal>

      <KycReview item={review} onClose={() => setReview(null)} onDone={reload} />
    </>
  );
}
