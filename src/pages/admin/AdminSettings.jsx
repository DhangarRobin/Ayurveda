import { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { ErrorBox, Field, PageHeader, Spinner, Toggle, useRun } from '../../components/ui';

const num = 'input w-full py-1.5 text-right';

export default function AdminSettings() {
  const { t } = useLanguage();
  const { data, loading, error, reload } = useLoad(() => api.settings());
  const [s, setS] = useState(null);
  const [products, setProducts] = useState([]);
  const [run, busy] = useRun();

  useEffect(() => {
    if (data) {
      setS(structuredClone(data.settings));
      setProducts(structuredClone(data.products));
    }
  }, [data]);

  if (loading || !s) return error ? <ErrorBox text={error} /> : <Spinner />;

  const upd = (fn) => setS((p) => {
    const c = structuredClone(p);
    fn(c);
    return c;
  });
  const save = async () => {
    if (await run(() => api.saveSettings({ settings: s, products }), 'Settings saved. New % applies to new sales only.')) reload();
  };

  return (
    <>
      <PageHeader title="Commission settings" subtitle="Change anything in one place. Old sales keep the old %, new sales use the new %.">
        <button className="btn-gold" onClick={save} disabled={busy}><Save className="h-4 w-4" /> {busy ? t('Saving...') : t('Save all')}</button>
      </PageHeader>

      <div className="space-y-6">
        <section className="card p-6">
          <h2 className="font-bold text-navy-800">{t('Team levels (13)')}</h2>
          <p className="mt-1 text-sm text-slate-500">{t('A user upgrades as soon as team size OR business is reached, whichever comes first. Set the target for each level separately.')}</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold text-slate-500">
                  <th className="pb-2">#</th><th className="pb-2">{t('Level')}</th><th className="pb-2 text-right">{t('Commission %')}</th><th className="pb-2 text-right">{t('Team size')}</th><th className="pb-2 text-right">{t('OR business (₹)')}</th>
                </tr>
              </thead>
              <tbody>
                {s.levels.map((l, i) => (
                  <tr key={l.name} className="border-t border-slate-100">
                    <td className="py-2 pr-3 text-slate-400">{i + 1}</td>
                    <td className="py-2 pr-3 font-semibold text-navy-800">{t(l.name)}</td>
                    <td className="py-2 pl-2"><input className={num} type="number" step="0.01" value={l.percent} onChange={(e) => upd((c) => { c.levels[i].percent = e.target.value; })} /></td>
                    <td className="py-2 pl-2"><input className={num} type="number" disabled={i === 0} value={l.minTeam} onChange={(e) => upd((c) => { c.levels[i].minTeam = e.target.value; })} /></td>
                    <td className="py-2 pl-2"><input className={num} type="number" disabled={i === 0} value={l.minBusiness} onChange={(e) => upd((c) => { c.levels[i].minBusiness = e.target.value; })} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-bold text-navy-800">{t('Franchise levels')}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {s.tiers.map((tier, i) => (
              <div key={tier.type} className="rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-bold text-navy-800">{t(tier.label)}</p>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <Field label="Stock (packs)"><input className={num} type="number" value={tier.stock} onChange={(e) => upd((c) => { c.tiers[i].stock = e.target.value; })} /></Field>
                  <Field label="Commission %"><input className={num} type="number" step="0.01" value={tier.percent} onChange={(e) => upd((c) => { c.tiers[i].percent = e.target.value; })} /></Field>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="card space-y-4 p-6">
            <h2 className="font-bold text-navy-800">{t('Withdrawal')}</h2>
            <Toggle checked={s.autoWithdrawal} onChange={(v) => upd((c) => { c.autoWithdrawal = v; })} label={s.autoWithdrawal ? 'Auto withdrawal is ON (paid instantly)' : 'Manual withdrawal (admin approves each request)'} />
            <div className="grid grid-cols-3 gap-3">
              <Field label="Minimum (₹)"><input className={num} type="number" value={s.minWithdrawal} onChange={(e) => upd((c) => { c.minWithdrawal = e.target.value; })} /></Field>
              <Field label="TDS %"><input className={num} type="number" step="0.01" value={s.tdsPercent} onChange={(e) => upd((c) => { c.tdsPercent = e.target.value; })} /></Field>
              <Field label="Gateway fee (₹)"><input className={num} type="number" value={s.gatewayCharge} onChange={(e) => upd((c) => { c.gatewayCharge = e.target.value; })} /></Field>
            </div>
          </section>

          <section className="card space-y-4 p-6">
            <h2 className="font-bold text-navy-800">{t('Monthly bonus')}</h2>
            <Toggle checked={s.bonusOn} onChange={(v) => upd((c) => { c.bonusOn = v; })} label={s.bonusOn ? 'Bonus is ON' : 'Bonus is OFF'} />
            <div className="grid grid-cols-2 gap-3">
              <Field label="Extra bonus %"><input className={num} type="number" step="0.01" value={s.bonusPercent} onChange={(e) => upd((c) => { c.bonusPercent = e.target.value; })} /></Field>
              <Field label="Monthly target (₹)"><input className={num} type="number" value={s.monthlyTarget} onChange={(e) => upd((c) => { c.monthlyTarget = e.target.value; })} /></Field>
            </div>
          </section>
        </div>

        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-navy-800">{t('Combo packs')}</h2>
            <button className="btn-ghost btn-sm" onClick={() => setProducts([...products, { id: '', name: 'New combo pack', price: 1000 }])}><Plus className="h-4 w-4" /> {t('Add pack')}</button>
          </div>
          <div className="mt-4 space-y-3">
            {products.map((p, i) => (
              <div key={p.id || i} className="flex items-center gap-3">
                <input className="input" value={t(p.name)} onChange={(e) => setProducts(products.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                <input className="input w-36 text-right" type="number" value={p.price} onChange={(e) => setProducts(products.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))} />
                <button className="rounded-lg p-2 text-red-500 hover:bg-red-50" aria-label={t('Remove')} onClick={() => setProducts(products.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-6">
          <h2 className="font-bold text-navy-800">{t('Documents checklist')}</h2>
          <div className="mt-3 grid gap-4 text-sm text-slate-600 md:grid-cols-3">
            <div><p className="font-semibold text-navy-800">{t('Company')}</p><p>{t('PAN, GST, Registration, Current bank account, Director Aadhaar and PAN')}</p></div>
            <div><p className="font-semibold text-navy-800">{t('Franchise')}</p><p>{t('Aadhaar, PAN, Photo, Bank or UPI, Franchise agreement')}</p></div>
            <div><p className="font-semibold text-navy-800">{t('User')}</p><p>{t('Mobile OTP, Aadhaar, PAN, UPI or Bank (for withdrawal)')}</p></div>
          </div>
        </section>
      </div>
    </>
  );
}
