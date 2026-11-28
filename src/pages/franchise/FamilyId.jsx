import { useState } from 'react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { inr } from '../../utils/format';
import { ErrorBox, Field, PageHeader, Spinner, Table, useRun } from '../../components/ui';

const EMPTY = { name: '', relation: 'Wife', mobile: '', aadhaar: '', sponsorId: '', password: '' };

export default function FamilyId() {
  const { t } = useLanguage();
  const { data, loading, error, reload } = useLoad(() => api.familyList());
  const [f, setF] = useState(EMPTY);
  const [run, busy] = useRun();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  if (loading) return <Spinner />;
  if (error) return <ErrorBox text={error} />;

  const submit = async (e) => {
    e.preventDefault();
    const r = await run(() => api.familyCreate(f));
    if (r?.id) {
      setF(EMPTY);
      reload();
      alert(t(`New User ID created: ${r.id}`));
    }
  };

  return (
    <>
      <PageHeader title="Family / second ID" subtitle="Want to build a team too? Take a separate User ID in a family member's name. Earnings of both IDs go to separate wallets." />
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-6">
          <h2 className="font-bold text-navy-800">{t('Create a user ID')}</h2>
          <Field label="Family member's full name"><input className="input" value={f.name} onChange={set('name')} required /></Field>
          <Field label="Relation">
            <select className="input" value={f.relation} onChange={set('relation')}>
              {['Wife', 'Husband', 'Son', 'Daughter', 'Brother', 'Sister', 'Father', 'Mother', 'Other family'].map((r) => <option key={r} value={r}>{t(r)}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Their mobile number"><input className="input" inputMode="numeric" maxLength={10} value={f.mobile} onChange={set('mobile')} required /></Field>
            <Field label="Their Aadhaar number"><input className="input" inputMode="numeric" maxLength={12} value={f.aadhaar} onChange={set('aadhaar')} required /></Field>
          </div>
          <Field label="Sponsor ID (optional)"><input className="input" value={f.sponsorId} onChange={set('sponsorId')} /></Field>
          <Field label="Password for this ID"><input className="input" type="password" value={f.password} onChange={set('password')} required /></Field>
          <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">{t('Mobile number and Aadhaar must be different from yours. One mobile and one Aadhaar can only have one ID.')}</p>
          <button className="btn-primary w-full" disabled={busy}>{busy ? t('Creating...') : t('Create ID')}</button>
        </form>

        <section className="card h-fit">
          <h2 className="px-6 pt-5 font-bold text-navy-800">{t('Your family IDs')}</h2>
          <Table
            empty="No family IDs yet"
            rows={data}
            cols={[
              { label: 'ID', render: (r) => <b>{r.id}</b> },
              { label: 'Name', key: 'name' },
              { label: 'Relation', render: (r) => t(r.relation) },
              { label: 'Wallet', right: true, render: (r) => inr(r.balance) },
            ]}
          />
        </section>
      </div>
    </>
  );
}
