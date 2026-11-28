import { useState } from 'react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { ErrorBox, Field, PageHeader, Spinner, useRun } from '../../components/ui';
import TeamTree from '../../components/TeamTree';

export default function AdminTeamAdjust() {
  const { t } = useLanguage();
  const { data, loading, error, reload } = useLoad(() => api.team());
  const [userId, setUserId] = useState('');
  const [leaderId, setLeaderId] = useState('');
  const [run, busy] = useRun();

  if (loading) return <Spinner />;
  if (error) return <ErrorBox text={error} />;

  const submit = async (e) => {
    e.preventDefault();
    const r = await run(() => api.adminShiftUser({ userId, newSponsorId: leaderId }), `${userId.toUpperCase()} moved with the whole team`);
    if (r) {
      setUserId('');
      setLeaderId('');
      reload();
    }
  };

  return (
    <>
      <PageHeader title="Team adjustment" subtitle="Only admin can move a user. Their whole team moves with them." />
      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <form onSubmit={submit} className="card h-fit space-y-4 p-6">
          <h2 className="font-bold text-navy-800">{t('Shift a user')}</h2>
          <Field label="User ID to move"><input className="input" placeholder="U1004" value={userId} onChange={(e) => setUserId(e.target.value)} required /></Field>
          <Field label="New leader ID" hint="Leave empty to place directly under Admin. Useful when a big leader joins.">
            <input className="input" placeholder={t('U1001 or empty')} value={leaderId} onChange={(e) => setLeaderId(e.target.value)} />
          </Field>
          <button className="btn-primary w-full" disabled={busy}>{busy ? t('Moving...') : t('Move user and team')}</button>
          <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-800">{t('New sales use the new team structure. Commission already paid is not changed.')}</p>
        </form>
        <section>
          <h2 className="mb-3 font-bold text-navy-800">{t('Whole company tree')}</h2>
          <TeamTree root={data} />
        </section>
      </div>
    </>
  );
}
